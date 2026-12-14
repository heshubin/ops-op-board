/**
 * 信息栏的合并保存（体验升级第 3 轮，审查 R2-1）：明细和字段一起改时只调用一次服务端，只付一次 Apps Script 固定开销。
 * 在同一把脚本锁里：先做全部检查（权限、明细版本号、字段旧值、新值校验），有一项不通过就什么都不写；
 * 再先存明细（同步 OP List 的人天、Tech Owner、计划开始，以及 D28 的发布日期），后写字段（用户在信息栏里填的值覆盖同步值，和原来先后两次保存的结果一致），
 * 日志一次追加，状态改成 6/7/9 时最后归档或移动，有字段改动时排一次序。
 * 权限、冲突规则和 apiSaveSchedule、apiUpdateFields 完全相同（§9、§11、R22）。
 *
 * @author William.He
 * @date 2026-12-02
 */

/**
 * 保存信息栏：排期明细（可选）+ 改过的字段（可选），至少有一样。
 *
 * @param {string} number 需求编号
 * @param {?{rows: Array<Object>, version: string, release: ?Object}} schedule 明细行、打开时的明细版本号、
 *   打开时的有效发布日期 {expected}（D28），没改明细时为 null
 * @param {Array<{fieldKey: string, oldValue: string, newValue: string}>} changes 改过的字段，可以为空数组
 * @param {string=} reason 原因，可以不填
 * @return {Object} {ok, data: {number, schedule, results, archived, movedToPool, sorted}} 或 {ok: false, error}
 */
function apiSaveDrawer(number, schedule, changes, reason) {
  return runApi_('apiSaveDrawer', function (visitor) {
    const hasSchedule = !!schedule && typeof schedule === 'object';
    const hasFields = Array.isArray(changes) && changes.length > 0;
    if (!hasSchedule && !hasFields) {
      throw invalidError_(WRITE_MESSAGES.CHANGES_REQUIRED);
    }
    if (hasSchedule) {
      requireAction_(visitor, ACTIONS.EDIT_SCHEDULE);
    }
    const list = hasFields ? normalizeFieldChanges_(changes) : [];
    list.forEach(function (change) { requireAction_(visitor, change.spec.action); });
    return withScriptLock_(function () {
      return saveDrawerLocked_(visitor, number, hasSchedule ? schedule : null, { list: list, reason: reason });
    });
  });
}

/**
 * 在脚本锁里保存信息栏：定位行 → 全部检查 → 写明细 → 写字段 → 一次追加日志 → 状态后续和排序。
 *
 * @param {Object} visitor resolveVisitor_ 的结果
 * @param {string} number 编号
 * @param {?{rows: Array<Object>, version: string}} schedule 明细，没有时为 null
 * @param {{list: Array<Object>, reason: *}} fields normalizeFieldChanges_ 的结果和原因
 * @return {Object} 保存结果
 */
function saveDrawerLocked_(visitor, number, schedule, fields) {
  const source = openSource_();
  const aux = openAux_();
  const model = readOpList_(source);
  const record = findRowByNumber_(model, number);
  const lookup = buildPersonLookup_(readConfigPeople_(aux));
  // 检查全部在写之前做：字段冲突按打开信息栏时的旧值和表格现在的值比较，和先后两次保存时一样
  const values = checkFieldChanges_(visitor, record, fields.list, lookup);
  const plan = schedule ? checkScheduleLocked_(aux, record, schedule.rows, schedule.version, lookup) : null;
  let manualRelease = false;
  if (plan) {
    // 发布日期同步（D28）：同时手改了「预计发布」时以用户填的值为准，不自动同步（发布日期的冲突由字段旧值检查）；
    // 否则对照看板上的有效发布日期，别人改过就按冲突拒绝
    manualRelease = fields.list.some(function (change) { return change.spec.kind === WRITE_KIND.RELEASE; });
    plan.release = normalizeReleaseRequest_(manualRelease ? { skip: true } : schedule.release);
    if (!manualRelease) {
      checkReleaseLocked_(record, plan.release);
    }
  }
  const opts = runOpts_(LOG_SOURCES.BOARD, visitor.email);
  let logs = [];
  let scheduleResult = null;
  if (plan) {
    const saved = writeScheduleLocked_(aux, model, record, plan, { opts: opts, operator: visitor.email });
    logs = logs.concat(saved.logs);
    scheduleResult = saved.result;
  }
  const changes = { list: fields.list, values: values };
  let result = { number: record.number, results: [], archived: false, movedToPool: false };
  if (fields.list.length) {
    const written = writeFieldChanges_(model, record, changes, opts, fields.reason);
    logs = logs.concat(written.logs);
    result = written.result;
  }
  if (scheduleResult && manualRelease) {
    // 手填的发布日期写完字段才生效，提示要按写入后的有效日期重算，否则用的是旧 ETA（R2-2）
    scheduleResult.warning = scheduleWarning_(plan.clean, manualReleaseEta_(record, fields.list, changes.values));
  }
  appendChangeLog_(aux, logs);
  if (fields.list.length) {
    finishFieldChanges_(record, changes, opts, result);
  }
  result.schedule = scheduleResult;
  return result;
}

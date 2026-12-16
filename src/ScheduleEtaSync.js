/**
 * 排期明细改动后同步发布日期（D28，主人 2026-12-08 决定；D29 2026-12-17 补充缓冲期规则）：
 * - 时间轴拖动、信息栏保存明细、「撤销」，只要改了排期明细，新发布日期 = 这条需求所有明细里最晚的结束日；
 *   但**已有更晚的有效发布日期（缓冲期）时保留不动**：只有新结束日晚于当前有效发布日期（或当前为空）才写回 OP List；
 *   写哪一列按 Q2（releaseColumnKey_：N 空写 N，否则写 O、N 保留）；
 * - 和明细保存在同一次调用、同一把锁里：先检查（前端带来的有效发布日期和表格里的不同就按冲突拒绝），再写明细、发布日期、日志；
 * - 「撤销」带拖动前的 N、O 原值，原样写回（包括 O 原来为空）；
 * - 信息栏里同时改了「预计发布」字段时，以用户填的值为准，这次不自动同步。
 * 已归档的行不在 OP List 里，findRowByNumber_ 找不到，不会参与同步。
 *
 * @author William.He
 * @date 2026-12-09
 */

/** 同步发布日期写进变更日志的原因 */
const RELEASE_SYNC_REASON = '排期明细结束日变化，同步发布日期';

/** 「撤销」把发布日期写回拖动前的值时的日志原因 */
const RELEASE_RESTORE_REASON = '撤销拖动，发布日期恢复为拖动前的值';

/** 一次性维护同步（编号 801 等）的日志原因 */
const RELEASE_MAINTENANCE_REASON = '上线后一次性同步：排期明细结束日变化，同步发布日期';

/**
 * 撤销时按顺序写回的两列：预计发布时间（N）、更新发布时间（O）。放在函数里：FIELD 在 Constants.js 里定义。
 *
 * @return {Array<string>} FIELD key
 */
function releaseRestoreKeys_() {
  return [FIELD.ETA, FIELD.ETA_UPDATED];
}

/**
 * 整理前端带来的发布日期请求。没有带（旧页面）时不做冲突检查，照常同步。
 *
 * @param {*} release {expected: 有效发布日期, restore: {eta, etaUpdated}|null, skip: boolean}
 * @return {{checked: boolean, expected: string, restore: ?{eta: string, etaUpdated: string}, skip: boolean}} 整理后的请求
 */
function normalizeReleaseRequest_(release) {
  const input = release && typeof release === 'object' ? release : null;
  if (!input) {
    return { checked: false, expected: '', restore: null, skip: false };
  }
  const restore = input.restore && typeof input.restore === 'object' ?
    { eta: parseDateInput_(input.restore.eta), etaUpdated: parseDateInput_(input.restore.etaUpdated) } : null;
  return { checked: true, expected: parseDateInput_(input.expected), restore: restore, skip: !!input.skip };
}

/**
 * 发布日期的冲突检查（写之前做）：前端看到的有效发布日期和表格里现在的不同，说明别人改过，按冲突拒绝。
 *
 * @param {Object} record 需求行记录
 * @param {Object} request normalizeReleaseRequest_ 的结果
 * @return {void}
 */
function checkReleaseLocked_(record, request) {
  if (request.checked && request.expected !== effectiveEta_(record)) {
    throw conflictError_(record);
  }
}

/**
 * @param {Array<{end: string}>} rows 明细行（end 是 yyyy-MM-dd）
 * @return {string} 最晚的结束日，没有明细时为空串
 */
function scheduleLastEnd_(rows) {
  return (rows || []).reduce(function (max, row) { return row.end > max ? row.end : max; }, '');
}

/**
 * 明细写完后同步发布日期（在锁里，日志由调用方一次追加）。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {Object} record 需求行记录（写完后 dates 更新成新值）
 * @param {Array<Object>} rows 整理后的新明细
 * @param {Object} request normalizeReleaseRequest_ 的结果
 * @param {{opts: Object, reason: string}} ctx 日志上下文和原因
 * @return {{logs: Array<Object>, release: Object}} 日志和同步结果（changed、eta、etaUpdated、effectiveEta、previous）
 */
function syncReleaseFromSchedule_(model, record, rows, request, ctx) {
  const previous = { eta: dateIso_(record, FIELD.ETA), etaUpdated: dateIso_(record, FIELD.ETA_UPDATED) };
  const beforeEffective = effectiveEta_(record);
  let logs = [];
  if (request.restore) {
    logs = restoreReleaseCells_(model, record, request.restore, ctx.opts);
  } else if (!request.skip) {
    const next = scheduleLastEnd_(rows);
    // 有缓冲期（当前 ETA 晚于明细结束日）时保留已有较晚的 ETA；只有结束日超过 ETA（或 ETA 为空）才往后同步
    const shouldSync = next && (!beforeEffective || next > beforeEffective);
    if (shouldSync) {
      logs = [writeReleaseCell_(model, record, releaseColumnKey_(record, next), next, { opts: ctx.opts, reason: ctx.reason })];
    }
  }
  return {
    logs: logs,
    release: {
      changed: effectiveEta_(record) !== beforeEffective,
      eta: dateIso_(record, FIELD.ETA),
      etaUpdated: dateIso_(record, FIELD.ETA_UPDATED),
      effectiveEta: effectiveEta_(record),
      previous: previous
    }
  };
}

/**
 * 撤销：N、O 按拖动前的原值写回，值没变的列不写。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {Object} record 需求行记录
 * @param {{eta: string, etaUpdated: string}} restore 拖动前的 N、O
 * @param {Object} opts 日志上下文
 * @return {Array<Object>} 日志
 */
function restoreReleaseCells_(model, record, restore, opts) {
  const targets = {};
  targets[FIELD.ETA] = restore.eta;
  targets[FIELD.ETA_UPDATED] = restore.etaUpdated;
  const logs = [];
  releaseRestoreKeys_().forEach(function (key) {
    if (targets[key] !== dateIso_(record, key)) {
      logs.push(writeReleaseCell_(model, record, key, targets[key], { opts: opts, reason: RELEASE_RESTORE_REASON }));
    }
  });
  return logs;
}

/**
 * 写一格发布日期，同步更新行记录和显示值（同一次保存里后面的检查、日志用新值）。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {Object} record 需求行记录
 * @param {string} key FIELD.ETA 或 FIELD.ETA_UPDATED
 * @param {string} iso 新的纯日期，空串表示清空
 * @param {{opts: Object, reason: string}} ctx 日志上下文和原因
 * @return {Object} 日志条目（旧值、新值是表格里的显示写法）
 */
function writeReleaseCell_(model, record, key, iso, ctx) {
  const column = requireColumn_(model, key);
  const oldText = String(model.grid.display[record.rowNumber - 1][column]).trim();
  const newText = sheetTextOfIso_(iso);
  writeCell_(model, record.rowNumber, key, iso, true);
  model.grid.display[record.rowNumber - 1][column] = newText;
  record.dates[key] = iso ? { text: newText, iso: iso } : { text: '', iso: '' };
  return logEntry_(ctx.opts, record.number, FIELD_LABELS[key], oldText, newText, ctx.reason);
}

/**
 * 维护入口（D28 上线后一次性同步，主人指定只做编号 801）：按这条需求现有的排期明细同步发布日期，日志来源「维护」。
 * 运行方式同 Maintenance.js：Playwright 打开看板页面用 google.script.run 调用，或在编辑器里点「运行」。
 *
 * @param {string} number 需求编号
 * @param {boolean=} dryRun 为 true 时只返回会怎么改，不写
 * @return {Object} {number, lastEnd, before: {eta, etaUpdated, effectiveEta}, after, written}
 */
function maintenanceSyncRelease(number, dryRun) {
  requireAdmin_();
  return withScriptLock_(function () {
    const model = readOpList_(openSource_());
    const aux = openAux_();
    const record = findRowByNumber_(model, number);
    const rows = readScheduleDetails_(aux)[record.number] || [];
    const before = { eta: dateIso_(record, FIELD.ETA), etaUpdated: dateIso_(record, FIELD.ETA_UPDATED),
      effectiveEta: effectiveEta_(record) };
    const lastEnd = scheduleLastEnd_(rows);
    if (dryRun || !lastEnd || lastEnd === before.effectiveEta) {
      return { number: record.number, lastEnd: lastEnd, before: before, after: before, written: false };
    }
    const opts = runOpts_(LOG_SOURCES.MAINTENANCE, getActiveEmail_());
    const log = writeReleaseCell_(model, record, releaseColumnKey_(record, lastEnd), lastEnd,
      { opts: opts, reason: RELEASE_MAINTENANCE_REASON });
    appendChangeLog_(aux, [log]);
    const after = { eta: dateIso_(record, FIELD.ETA), etaUpdated: dateIso_(record, FIELD.ETA_UPDATED),
      effectiveEta: effectiveEta_(record) };
    return { number: record.number, lastEnd: lastEnd, before: before, after: after, written: true };
  });
}

/**
 * 维护查看：OP List 里排期明细最晚结束日和有效发布日期不一致的需求（只读，给主人列清单）。
 *
 * @return {Array<{number: string, name: string, lastEnd: string, effectiveEta: string}>} 清单
 */
function debugReleaseMismatch() {
  requireAdmin_();
  const model = readOpList_(openSource_());
  const details = readScheduleDetails_(openAux_());
  return model.rows.filter(function (record) { return record.number && details[record.number]; }).map(function (record) {
    return { number: record.number, name: record.name, lastEnd: scheduleLastEnd_(details[record.number]),
      effectiveEta: effectiveEta_(record) };
  }).filter(function (row) { return row.lastEnd !== row.effectiveEta; });
}

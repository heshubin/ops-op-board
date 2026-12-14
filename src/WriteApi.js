/**
 * 看板写回入口（§8.2、§8.5、§9、§11，D1、D2、D4、D6、D9、D16、D20、D21，Q2，R6、R22）：
 * 改字段（带旧值做冲突检查）、新增工作、移回 Developing、手动排序、批量处理终态。
 * 每个 api* 的第一步先查权限，所有写入都在脚本锁里做，写完记变更日志（来源 = 看板）并排一次序（D2）。
 * 状态改成 6/7 立即归档、改成 9 立即移到 Waiting Pool：脚本写表格不会触发编辑触发器，所以这里直接做。
 *
 * @author William.He
 * @date 2026-12-01
 */

/**
 * 改一个字段。
 *
 * @param {string} number 需求编号（A 列）
 * @param {string} fieldKey STATUS、CONFIRM_DUE、PLAN_START、ETA（发布日期）、TECH_OWNER
 * @param {string} oldValue 打开看板时读到的旧值，和表格当前值不同就拒绝
 * @param {string} newValue 新值：状态文字、yyyy-MM-dd（空表示清空）、人名
 * @param {string=} reason 原因，可以不填
 * @return {Object} {ok, data: {number, field, column, value, archived, movedToPool, sorted}} 或 {ok: false, error}
 */
function apiUpdateField(number, fieldKey, oldValue, newValue, reason) {
  return runApi_('apiUpdateField', function (visitor) {
    const spec = writableField_(fieldKey);
    requireAction_(visitor, spec.action);
    return withScriptLock_(function () {
      return updateFieldLocked_(visitor, number, { key: fieldKey, spec: spec }, oldValue, newValue, reason);
    });
  });
}

/**
 * 在脚本锁里改字段：定位行（编号重复就拒绝，R6）→ 查「是不是自己的需求」→ 冲突检查 → 写 → 日志 → 归档或移动 → 排序。
 *
 * @param {Object} visitor resolveVisitor_ 的结果
 * @param {number|string} number 编号
 * @param {{key: string, spec: Object}} field 字段 key 和写入规格
 * @param {*} oldValue 前端带来的旧值
 * @param {*} newValue 前端传来的新值
 * @param {*} reason 原因
 * @return {Object} 写入结果
 */
function updateFieldLocked_(visitor, number, field, oldValue, newValue, reason) {
  const source = openSource_();
  const aux = openAux_();
  const model = readOpList_(source);
  const record = findRowByNumber_(model, number);
  const lookup = buildPersonLookup_(readConfigPeople_(aux));
  requireActionOnItem_(visitor, field.spec.action, record.owner, lookup);
  if (currentFieldValue_(record, field.spec) !== normalizeOldValue_(field.spec, oldValue)) {
    throw conflictError_(record);
  }
  const next = parseNewValue_(field.spec, newValue, lookup);
  const opts = runOpts_(LOG_SOURCES.BOARD, visitor.email);
  const written = writeFieldValue_(model, record, field.spec, next);
  appendChangeLog_(aux, [logEntry_(opts, record.number, FIELD_LABELS[written.key], written.oldText, written.newText,
    limitedText_(reason, WRITE_LIMITS.REASON_LENGTH))]);
  const result = { number: record.number, field: field.key, column: FIELD_LABELS[written.key], value: next,
    archived: false, movedToPool: false };
  if (field.spec.kind === WRITE_KIND.STATUS) {
    applyStatusFollowUp_(record, next, opts, result);
  }
  const sorted = sortDevelopment_(opts);
  result.sorted = { movedIn: sorted.movedIn.length, moved: sorted.moved.length };
  return result;
}

/**
 * 状态改成 6.已完成 / 7.已取消 → 归档到 Closed OP；改成 9.Hold → 移到 Waiting Pool（D4、D6、R1）。其他状态不动。
 *
 * @param {Object} record 行记录
 * @param {string} status 新状态文字
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @param {Object} result 写入结果（就地补 archived、movedToPool）
 * @return {void}
 */
function applyStatusFollowUp_(record, status, opts, result) {
  const kind = normalizeStatus_(status).kind;
  if (ARCHIVE_STATUS_KINDS.indexOf(kind) >= 0) {
    archiveRow_(record.number, opts);
    result.archived = true;
  } else if (kind === STATUS_KIND.HOLD) {
    result.movedToPool = moveToWaitingPool_(record.number, opts).moved;
  }
}

/**
 * 一次保存信息栏里改过的多个字段（体验升级第 8 项：整张表单一个「保存」）。
 * 先逐个做冲突检查，有一个和表格不一致就整体拒绝、什么都不写；状态最后写，写完再归档或移动；只排一次序。
 *
 * @param {string} number 需求编号
 * @param {Array<{fieldKey: string, oldValue: string, newValue: string}>} changes 改过的字段
 * @param {string=} reason 原因，可以不填
 * @return {Object} {ok, data: {number, results: [{field, column, value}], archived, movedToPool, sorted}} 或 {ok: false, error}
 */
function apiUpdateFields(number, changes, reason) {
  return runApi_('apiUpdateFields', function (visitor) {
    const list = normalizeFieldChanges_(changes);
    list.forEach(function (change) { requireAction_(visitor, change.spec.action); });
    return withScriptLock_(function () {
      return updateFieldsLocked_(visitor, number, list, reason);
    });
  });
}

/**
 * 整理前端传来的改动：字段必须在白名单里，同一个字段只能出现一次；状态排到最后（归档或移动会让行号变化）。
 *
 * @param {*} changes 前端传来的改动
 * @return {Array<{key: string, spec: Object, oldValue: *, newValue: *}>} 整理后的改动
 */
function normalizeFieldChanges_(changes) {
  if (!Array.isArray(changes) || !changes.length) {
    throw invalidError_(WRITE_MESSAGES.CHANGES_REQUIRED);
  }
  const seen = new Set();
  const list = changes.map(function (input) {
    const change = input && typeof input === 'object' ? input : {};
    const spec = writableField_(change.fieldKey);
    if (seen.has(change.fieldKey)) {
      throw invalidError_(WRITE_MESSAGES.CHANGE_DUPLICATE + change.fieldKey);
    }
    seen.add(change.fieldKey);
    return { key: change.fieldKey, spec: spec, oldValue: change.oldValue, newValue: change.newValue };
  });
  return list.filter(function (c) { return c.spec.kind !== WRITE_KIND.STATUS; })
    .concat(list.filter(function (c) { return c.spec.kind === WRITE_KIND.STATUS; }));
}

/**
 * 在脚本锁里保存多个字段：定位行 → 每个字段查权限 → 全部冲突检查 → 全部校验新值 → 逐个写 → 日志 → 状态后续 → 排序。
 *
 * @param {Object} visitor resolveVisitor_ 的结果
 * @param {number|string} number 编号
 * @param {Array<Object>} list normalizeFieldChanges_ 的结果
 * @param {*} reason 原因
 * @return {Object} 写入结果
 */
function updateFieldsLocked_(visitor, number, list, reason) {
  const source = openSource_();
  const aux = openAux_();
  const model = readOpList_(source);
  const record = findRowByNumber_(model, number);
  const lookup = buildPersonLookup_(readConfigPeople_(aux));
  const values = checkFieldChanges_(visitor, record, list, lookup);
  const opts = runOpts_(LOG_SOURCES.BOARD, visitor.email);
  const written = writeFieldChanges_(model, record, { list: list, values: values }, opts, reason);
  appendChangeLog_(aux, written.logs);
  return finishFieldChanges_(record, { list: list, values: values }, opts, written.result);
}

/**
 * 写字段前的检查（不写任何东西）：每个字段查「是不是自己的需求」→ 全部冲突检查 → 全部校验新值。
 * apiUpdateFields 和信息栏的合并保存（apiSaveDrawer）共用。
 *
 * @param {Object} visitor resolveVisitor_ 的结果
 * @param {Object} record 需求行记录
 * @param {Array<Object>} list normalizeFieldChanges_ 的结果
 * @param {Object<string, Array<Object>>} lookup buildPersonLookup_ 的结果
 * @return {Array<string>} 整理后的新值，和 list 一一对应
 */
function checkFieldChanges_(visitor, record, list, lookup) {
  list.forEach(function (change) { requireActionOnItem_(visitor, change.spec.action, record.owner, lookup); });
  list.forEach(function (change) {
    if (currentFieldValue_(record, change.spec) !== normalizeOldValue_(change.spec, change.oldValue)) {
      throw conflictError_(record);
    }
  });
  // 先校验全部新值，有一个不合法就什么都不写
  return list.map(function (change) { return parseNewValue_(change.spec, change.newValue, lookup); });
}

/**
 * 逐个写字段并组装日志（日志由调用方一次追加）。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {Object} record 需求行记录
 * @param {{list: Array<Object>, values: Array<string>}} changes 改动和整理后的新值
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @param {*} reason 原因
 * @return {{logs: Array<Object>, result: Object}} 日志和写入结果（number、results、archived、movedToPool）
 */
function writeFieldChanges_(model, record, changes, opts, reason) {
  const note = limitedText_(reason, WRITE_LIMITS.REASON_LENGTH);
  const logs = [];
  const result = { number: record.number, results: [], archived: false, movedToPool: false };
  changes.list.forEach(function (change, i) {
    const written = writeFieldValue_(model, record, change.spec, changes.values[i]);
    logs.push(logEntry_(opts, record.number, FIELD_LABELS[written.key], written.oldText, written.newText, note));
    result.results.push({ field: change.key, column: FIELD_LABELS[written.key], value: changes.values[i] });
  });
  return { logs: logs, result: result };
}

/**
 * 字段写完之后：状态改成 6/7 归档、改成 9 移到 Waiting Pool（状态排在最后），再排一次序。
 *
 * @param {Object} record 需求行记录
 * @param {{list: Array<Object>, values: Array<string>}} changes 改动和整理后的新值
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @param {Object} result 写入结果（就地补 archived、movedToPool、sorted）
 * @return {Object} 写入结果
 */
function finishFieldChanges_(record, changes, opts, result) {
  const last = changes.list[changes.list.length - 1];
  if (last.spec.kind === WRITE_KIND.STATUS) {
    applyStatusFollowUp_(record, changes.values[changes.values.length - 1], opts, result);
  }
  const sorted = sortDevelopment_(opts);
  result.sorted = { movedIn: sorted.movedIn.length, moved: sorted.moved.length };
  return result;
}

/**
 * 新增一条需求（§8.5、D16、D21）：编号用同一个计数器，添加日期 = 中国时间当天，放进选定的区；放进 Developing 的马上排序。
 *
 * @param {Object} form func、name、priority、owner、opNo、status、techOwner、manDays、confirmDue、planStart、eta、zone
 * @return {Object} {ok, data: {number, zone, row}} 或 {ok: false, error}
 */
function apiAddItem(form) {
  return runApi_('apiAddItem', function (visitor) {
    requireAction_(visitor, ACTIONS.ADD_ITEM);
    return withScriptLock_(function () {
      return addItemLocked_(visitor, form);
    });
  });
}

/**
 * 在脚本锁里新增：校验 → 发号 → 插行 → 写各格 → 日志 → Developing 排序。
 *
 * @param {Object} visitor resolveVisitor_ 的结果
 * @param {Object} form 前端表单
 * @return {{number: number, zone: string, row: number}} 新增结果
 */
function addItemLocked_(visitor, form) {
  const source = openSource_();
  const aux = openAux_();
  const input = normalizeNewItem_(form, buildPersonLookup_(readConfigPeople_(aux)));
  const model = readOpList_(source);
  // Function、Project Owner、Status 按表格现在的下拉规则校验（FieldOptions.js）
  requireOptionValues_(model, input.values);
  const number = issueNumbersLocked_(source, aux, model, 1)[0];
  const anchor = insertAnchorRow_(model, input.zone);
  model.sheet.insertRowAfter(anchor);
  const row = anchor + 1;
  writeCell_(model, row, FIELD.NUMBER, number, false);
  writeCell_(model, row, FIELD.ADDED, todayChinaIso_(), true);
  writeNewItemValues_(model, row, input.values);
  const opts = runOpts_(LOG_SOURCES.BOARD, visitor.email);
  appendChangeLog_(aux, [
    logEntry_(opts, String(number), FIELD_LABELS.NUMBER, '', number, LOG_REASONS.AUTO_NUMBER),
    logEntry_(opts, String(number), WRITE_LOG_FIELDS.NEW_ITEM, '', input.values[FIELD.NAME],
      WRITE_LOG_REASONS.ADD_ITEM + WRITE_LOG_REASONS.ZONE_PREFIX + SECTIONS[input.zone])
  ]);
  if (input.zone === SECTION_KEY.DEVELOPING) {
    sortDevelopment_(opts);
  }
  return { number: number, zone: input.zone, row: row };
}

/**
 * 把表单里有值的字段写进新行；日期字段按日期写。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {number} row 新行行号
 * @param {Object<string, *>} values FIELD key → 值
 * @return {void}
 */
function writeNewItemValues_(model, row, values) {
  Object.keys(values).forEach(function (key) {
    const value = values[key];
    if (value === null || value === '') {
      return;
    }
    writeCell_(model, row, key, value, DATE_FIELDS.indexOf(key) >= 0);
  });
}

/**
 * Waiting Pool 的需求「移回 Developing」（D20），只有管理员。状态还是 9.Hold 的要先改状态。
 *
 * @param {string} number 需求编号
 * @return {Object} {ok, data: {number, moved, fromSection, sort}} 或 {ok: false, error}
 */
function apiMoveBack(number) {
  return runApi_('apiMoveBack', function (visitor) {
    requireAction_(visitor, ACTIONS.MOVE_BACK);
    return withScriptLock_(function () {
      const record = findRowByNumber_(readOpList_(openSource_()), number);
      if (record.section !== SECTION_KEY.WAITING_POOL) {
        throw invalidError_(WRITE_MESSAGES.NOT_IN_POOL);
      }
      if (record.statusKind === STATUS_KIND.HOLD) {
        throw invalidError_(WRITE_MESSAGES.STILL_HOLD);
      }
      return moveBackToDevelopment_(record.number, runOpts_(LOG_SOURCES.BOARD, visitor.email));
    });
  });
}

/**
 * 手动排序（D2），只有管理员：新增区里有 Priority 的移入 Developing，再按 Priority 排序。
 *
 * @return {Object} {ok, data: {movedIn, moved, developingCount}} 或 {ok: false, error}
 */
function apiSortNow() {
  return runApi_('apiSortNow', function (visitor) {
    requireAction_(visitor, ACTIONS.SORT_NOW);
    const opts = runOpts_(LOG_SOURCES.BOARD, visitor.email);
    const sorted = sortDevelopment_(opts);
    const summary = '移入 ' + sorted.movedIn.length + ' 条，移动 ' + sorted.moved.length + ' 条';
    appendChangeLog_(openAux_(), [logEntry_(opts, '', WRITE_LOG_FIELDS.SORT, '', summary, WRITE_LOG_REASONS.SORT_NOW)]);
    return { movedIn: sorted.movedIn.length, moved: sorted.moved.length, developingCount: sorted.developingCount };
  });
}

/**
 * 批量处理终态（只有管理员）：dryRun 不是 false 时只预览清单；false 时真正归档和移动，处理完排一次序。
 *
 * @param {boolean} dryRun 是否只预览，只有明确传 false 才执行
 * @return {Object} {ok, data: 预览清单或处理结果} 或 {ok: false, error}
 */
function apiBatchTerminal(dryRun) {
  return runApi_('apiBatchTerminal', function (visitor) {
    requireAction_(visitor, ACTIONS.BATCH_TERMINAL);
    const opts = runOpts_(LOG_SOURCES.BOARD, visitor.email);
    const result = processBatchTerminal_(dryRun !== false, opts);
    if (!result.dryRun) {
      const summary = '归档 ' + result.archived.length + ' 条，移到 Waiting Pool ' + result.held.length +
        ' 条，失败 ' + result.errors.length + ' 条';
      appendChangeLog_(openAux_(), [logEntry_(opts, '', WRITE_LOG_FIELDS.BATCH, '', summary, WRITE_LOG_REASONS.BATCH)]);
      sortDevelopment_(opts);
    }
    return result;
  });
}

/**
 * 查访问者能不能做某个动作，不能就返回「无权限」。FEAT-005 的日历、配置、延期标注写接口用同一个检查；
 * 这些接口上线前，用它验证权限矩阵（§9）。
 *
 * @param {string} action ACTIONS 之一
 * @return {Object} {ok, data: {action, role}} 或 {ok: false, error: 无权限}
 */
function apiCheckAction(action) {
  return runApi_('apiCheckAction', function (visitor) {
    if (!Object.prototype.hasOwnProperty.call(ACTIONS, action)) {
      throw invalidError_(WRITE_MESSAGES.ACTION_UNKNOWN + action);
    }
    requireAction_(visitor, action);
    return { action: action, role: visitor.role };
  });
}

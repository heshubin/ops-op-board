/**
 * 已归档需求的修改和重新打开（D24、R29、R30），只有管理员：
 * - apiSaveArchived：改 Closed OP 里脚本归档行（完成日期有值，U1）的标题、完成日期、Tech Owner、Comment，带旧值做冲突检测，记日志；
 * - apiReopenArchived：选目标状态 1–5，把这一行从 Closed OP 移回 OP List 的 Developing，保留原编号（D21），
 *   按 Priority 排序（D2），记日志。Closed OP 只删这一行 A–R 数据列的单元格（下面的行上移），不删整行，不动 T、W 两个透视表。
 *
 * @author William.He
 * @date 2026-12-08
 */

/**
 * 改已归档需求的字段。
 *
 * @param {string} number 编号
 * @param {Array<{fieldKey: string, oldValue: string, newValue: string}>} changes 改过的字段
 * @param {string=} reason 原因，可以不填
 * @return {Object} {ok, data: {number, results: [{field, value}]}} 或 {ok: false, error}
 */
function apiSaveArchived(number, changes, reason) {
  return runApi_('apiSaveArchived', function (visitor) {
    requireAction_(visitor, ACTIONS.EDIT_ARCHIVED);
    const list = normalizeArchivedChanges_(changes);
    return withScriptLock_(function () {
      return saveArchivedLocked_(visitor, number, list, reason);
    });
  });
}

/**
 * 整理改动：字段只能是标题、完成日期、Tech Owner、Comment，同一个字段只能改一次。
 *
 * @param {*} changes 前端传来的改动
 * @return {Array<{key: string, oldValue: *, newValue: *}>} 整理后的改动
 */
function normalizeArchivedChanges_(changes) {
  if (!Array.isArray(changes) || !changes.length) {
    throw invalidError_(WRITE_MESSAGES.CHANGES_REQUIRED);
  }
  const seen = new Set();
  return changes.map(function (input) {
    const change = input && typeof input === 'object' ? input : {};
    const key = String(change.fieldKey || '');
    if (!Object.prototype.hasOwnProperty.call(ARCHIVED_FIELD_KEYS, key)) {
      throw invalidError_(ARCHIVED_MESSAGES.FIELD_UNKNOWN + key);
    }
    if (seen.has(key)) {
      throw invalidError_(WRITE_MESSAGES.CHANGE_DUPLICATE + key);
    }
    seen.add(key);
    return { key: key, oldValue: change.oldValue, newValue: change.newValue };
  });
}

/**
 * 在脚本锁里改：定位归档行 → 全部冲突检测 → 全部校验新值 → 写 → 日志。有一项不通过就什么都不写。
 *
 * @param {Object} visitor 访问者
 * @param {string} number 编号
 * @param {Array<Object>} list normalizeArchivedChanges_ 的结果
 * @param {*} reason 原因
 * @return {{number: string, results: Array<Object>}} 写入结果
 */
function saveArchivedLocked_(visitor, number, list, reason) {
  const source = openSource_();
  const aux = openAux_();
  const closed = readClosedArchived_(source);
  const record = findArchivedRow_(closed, number);
  const lookup = buildPersonLookup_(readConfigPeople_(aux));
  list.forEach(function (change) {
    if (archivedCurrentValue_(record, change.key) !== archivedComparable_(change.key, change.oldValue)) {
      throw conflictError_(record);
    }
  });
  const hasDetails = (readScheduleDetails_(aux)[record.number] || []).length > 0;
  const values = list.map(function (change) { return parseArchivedValue_(change, lookup, hasDetails); });
  const opts = runOpts_(LOG_SOURCES.BOARD, visitor.email);
  const note = limitedText_(reason, WRITE_LIMITS.REASON_LENGTH) || ARCHIVED_LOG.SAVE_REASON;
  const display = closed.grid.display[record.rowNumber - 1 - closed.grid.rowOffset];
  const logs = [];
  const results = [];
  list.forEach(function (change, i) {
    const isDate = change.key === FIELD.DONE_DATE;
    const oldText = String(display[requireColumn_(closed, change.key)]).trim();
    writeCell_(closed, record.rowNumber, change.key, values[i], isDate);
    logs.push(logEntry_(opts, record.number, FIELD_LABELS[change.key], oldText, isDate ? sheetTextOfIso_(values[i]) : values[i], note));
    results.push({ field: change.key, value: values[i] });
  });
  appendChangeLog_(aux, logs);
  return { number: record.number, results: results };
}

/**
 * 在脚本归档的行里按编号找一行（R29）：同编号多行拒绝（同 R6），没有就报找不到。
 *
 * @param {Object} closed readClosedArchived_ 的结果
 * @param {string} number 编号
 * @return {Object} 行记录
 */
function findArchivedRow_(closed, number) {
  const target = String(number === undefined || number === null ? '' : number).trim();
  const matches = closed.rows.filter(function (row) { return row.number && row.number === target; });
  if (!matches.length) {
    throw new Error(MODEL_ERROR_CODES.NOT_FOUND + ': ' + MODEL_MESSAGES.NOT_FOUND + target);
  }
  if (matches.length > 1) {
    throw new Error(MODEL_ERROR_CODES.DUPLICATE_NUMBER + ': ' + MODEL_MESSAGES.DUPLICATE_NUMBER);
  }
  return matches[0];
}

/**
 * 归档行里一个字段现在的值（和 archivedComparable_ 同样的写法）。
 *
 * @param {Object} record 行记录
 * @param {string} key ARCHIVED_FIELD_KEYS 之一
 * @return {string} 当前值
 */
function archivedCurrentValue_(record, key) {
  if (key === FIELD.DONE_DATE) {
    return dateIso_(record, FIELD.DONE_DATE);
  }
  if (key === FIELD.NAME) {
    return plainText_(record.name);
  }
  return plainText_(key === FIELD.TECH_OWNER ? record.techOwner : record.comment);
}

/**
 * 前端带来的旧值整理成可以比较的写法：日期按纯日期，文字合并空白。
 *
 * @param {string} key ARCHIVED_FIELD_KEYS 之一
 * @param {*} value 旧值
 * @return {string} 可比较的值
 */
function archivedComparable_(key, value) {
  return key === FIELD.DONE_DATE ? parseDateInput_(value) : plainText_(value);
}

/**
 * 校验新值（R29）：标题必填；完成日期必填且合法；Tech Owner 必须是配置页里的人或分组名，有排期明细时不能改；Comment 单行、不超过 500 字。
 *
 * @param {{key: string, newValue: *}} change 改动
 * @param {Object<string, Array<Object>>} lookup buildPersonLookup_ 的结果
 * @param {boolean} hasDetails 这条需求有没有排期明细
 * @return {string} 要写进表格的值
 */
function parseArchivedValue_(change, lookup, hasDetails) {
  if (change.key === FIELD.NAME) {
    const name = limitedText_(change.newValue, WRITE_LIMITS.TEXT_LENGTH);
    if (!name) {
      throw invalidError_(ARCHIVED_MESSAGES.NAME_REQUIRED);
    }
    return name;
  }
  if (change.key === FIELD.DONE_DATE) {
    const iso = parseDateInput_(change.newValue);
    if (!iso) {
      throw invalidError_(ARCHIVED_MESSAGES.DONE_DATE_REQUIRED);
    }
    return iso;
  }
  if (change.key === FIELD.TECH_OWNER) {
    if (hasDetails) {
      throw invalidError_(ARCHIVED_MESSAGES.TECH_LOCKED);
    }
    return normalizePersons_(limitedText_(change.newValue, WRITE_LIMITS.TEXT_LENGTH), lookup, true);
  }
  return limitedText_(change.newValue, WRITE_LIMITS.TEXT_LENGTH);
}

/**
 * 重新打开已归档的需求。
 *
 * @param {string} number 编号
 * @param {string} targetStatus 目标状态（1–5）
 * @param {{status: string, doneDate: string}} expected 看板上看到的状态和完成日期，和表格不同就按冲突拒绝
 * @return {Object} {ok, data: {number, row, status, sorted}} 或 {ok: false, error}
 */
function apiReopenArchived(number, targetStatus, expected) {
  return runApi_('apiReopenArchived', function (visitor) {
    requireAction_(visitor, ACTIONS.REOPEN_ARCHIVED);
    const status = plainText_(targetStatus);
    if (NEW_ITEM_STATUS_OPTIONS.indexOf(status) < 0) {
      throw invalidError_(ARCHIVED_MESSAGES.STATUS_INVALID + status);
    }
    return withScriptLock_(function () {
      return reopenArchivedLocked_(visitor, number, status, expected && typeof expected === 'object' ? expected : {});
    });
  });
}

/**
 * 在脚本锁里重新打开：定位归档行 → 冲突检测 → OP List 不能已有同编号 → 在 Developing 末尾插一行写回 → 删 Closed OP 这一行 A–R
 * → 日志 → 排序。
 *
 * @param {Object} visitor 访问者
 * @param {string} number 编号
 * @param {string} status 目标状态
 * @param {{status: string, doneDate: string}} expected 看板上看到的状态和完成日期
 * @return {{number: string, row: number, status: string, sorted: Object}} 结果
 */
function reopenArchivedLocked_(visitor, number, status, expected) {
  const source = openSource_();
  const aux = openAux_();
  const closed = readClosedArchived_(source);
  const record = findArchivedRow_(closed, number);
  if (plainText_(record.status) !== plainText_(expected.status) ||
    dateIso_(record, FIELD.DONE_DATE) !== parseDateInput_(expected.doneDate)) {
    throw conflictError_(record);
  }
  const model = readOpList_(source);
  if (model.rows.some(function (row) { return row.number === record.number; })) {
    throw invalidError_(ARCHIVED_MESSAGES.ALREADY_OPEN + record.number);
  }
  const anchor = insertAnchorRow_(model, SECTION_KEY.DEVELOPING);
  model.sheet.insertRowAfter(anchor);
  const row = anchor + 1;
  writeReopenedRow_(model, row, closed, record, status);
  closed.sheet.getRange(record.rowNumber, 1, 1, closed.grid.width).deleteCells(SpreadsheetApp.Dimension.ROWS);
  const opts = runOpts_(LOG_SOURCES.BOARD, visitor.email);
  const doneText = sheetTextOfIso_(dateIso_(record, FIELD.DONE_DATE));
  appendChangeLog_(aux, [
    logEntry_(opts, record.number, ARCHIVED_LOG.REOPEN_FIELD,
      SOURCE_SHEETS.CLOSED_OP + LOG_TEXT.ROW_PREFIX + record.rowNumber + LOG_TEXT.ROW_SUFFIX,
      SOURCE_SHEETS.OP_LIST + LOG_TEXT.PATH_JOINER + SECTIONS.DEVELOPING, ARCHIVED_LOG.REOPEN_REASON),
    logEntry_(opts, record.number, FIELD_LABELS.STATUS, record.status, status, ARCHIVED_LOG.REOPEN_REASON),
    logEntry_(opts, record.number, FIELD_LABELS.DONE_DATE, doneText, '', ARCHIVED_LOG.REOPEN_REASON)
  ]);
  const sorted = sortDevelopment_(opts);
  return { number: record.number, row: row, status: status, sorted: { movedIn: sorted.movedIn.length, moved: sorted.moved.length } };
}

/**
 * 改已归档需求的状态（状态看板把已归档卡片拖到 6.已完成 / 7.已取消 / 8.已合并时用，仅管理员）：
 * 只改 Closed OP 这一行的 Status 单元格，不移动行、不删完成日期；带看板看到的状态做冲突检查，记日志。
 *
 * @param {string} number 编号
 * @param {string} targetStatus 目标状态（6.已完成 / 7.已取消 / 8.已合并）
 * @param {{status: string}} expected 看板上看到的旧状态
 * @return {Object} {ok, data: {number, status}} 或 {ok: false, error}
 */
function apiUpdateArchivedStatus(number, targetStatus, expected) {
  return runApi_('apiUpdateArchivedStatus', function (visitor) {
    requireAction_(visitor, ACTIONS.EDIT_ARCHIVED);
    const status = plainText_(targetStatus);
    const kind = normalizeStatus_(status).kind;
    if (STATUS_OPTIONS.indexOf(status) < 0 || ARCHIVED_STATUS_KINDS.indexOf(kind) < 0) {
      throw invalidError_(ARCHIVED_MESSAGES.STATUS_CLOSED_INVALID + status);
    }
    return withScriptLock_(function () {
      return updateArchivedStatusLocked_(visitor, number, status, expected && typeof expected === 'object' ? expected : {});
    });
  });
}

/**
 * 在脚本锁里改归档行状态：定位归档行 → 冲突检测 → 写 Closed OP 的 Status → 日志。
 *
 * @param {Object} visitor 访问者
 * @param {string} number 编号
 * @param {string} status 目标状态
 * @param {{status: string}} expected 看板上看到的旧状态
 * @return {{number: string, status: string}} 结果
 */
function updateArchivedStatusLocked_(visitor, number, status, expected) {
  const source = openSource_();
  const aux = openAux_();
  const closed = readClosedArchived_(source);
  const record = findArchivedRow_(closed, number);
  if (plainText_(record.status) !== plainText_(expected.status)) {
    throw conflictError_(record);
  }
  const opts = runOpts_(LOG_SOURCES.BOARD, visitor.email);
  const oldText = plainText_(record.status);
  writeCell_(closed, record.rowNumber, FIELD.STATUS, status, false);
  appendChangeLog_(aux, [logEntry_(opts, record.number, FIELD_LABELS.STATUS, oldText, status, ARCHIVED_LOG.STATUS_REASON)]);
  return { number: record.number, status: status };
}

/**
 * 按 OP List 的表头逐列取 Closed OP 同名字段的原值写进新行（和 writeClosedRow_ 反过来）：状态换成目标状态，完成日期不带回；
 * 日期列设成 M/d/yyyy，其他列设成常规格式（新插入的行会继承上一行的格式）。OP No. 复制富文本，链接不丢。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {number} row 新行行号
 * @param {Object} closed readClosedArchived_ 的结果
 * @param {Object} record 归档行记录
 * @param {string} status 目标状态
 * @return {void}
 */
function writeReopenedRow_(model, row, closed, record, status) {
  const rawRow = closed.grid.values[record.rowNumber - 1 - closed.grid.rowOffset];
  const fromIndex = closed.grid.fieldIndex;
  const toIndex = model.grid.fieldIndex;
  const out = [];
  const formats = [];
  for (let c = 0; c < model.grid.width; c++) {
    out.push('');
    formats.push(GENERAL_NUMBER_FORMAT);
  }
  Object.keys(toIndex).forEach(function (key) {
    let value = '';
    if (key === FIELD.STATUS) {
      value = status;
    } else if (key !== FIELD.DONE_DATE && fromIndex[key] !== undefined) {
      value = rawRow[fromIndex[key]];
    }
    out[toIndex[key]] = value;
    if (value instanceof Date) {
      formats[toIndex[key]] = SHEET_DATE_NUMBER_FORMAT;
    }
  });
  const range = model.sheet.getRange(row, 1, 1, model.grid.width);
  range.setNumberFormats([formats]);
  range.setValues([out]);
  const richText = closed.sheet.getRange(record.rowNumber, fromIndex[FIELD.OP_NO] + 1).getRichTextValue();
  if (richText && richText.getText()) {
    model.sheet.getRange(row, toIndex[FIELD.OP_NO] + 1).setRichTextValue(richText);
  }
}

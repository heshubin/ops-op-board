/**
 * 变更日志：所有写入都在辅助表格「变更日志」页追加一行（§5.2，只追加，不修改）。
 * 列：时间、操作人、编号、字段、旧值、新值、来源（表格 / 看板 / 定时任务 / 维护）、原因。
 *
 * @author William.He
 * @date 2026-11-30
 */

/**
 * 追加多条变更日志。按表头名定位列；整块先设成纯文本格式再写，旧值、新值原样保存。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 已打开的辅助表格
 * @param {Array<Object>} entries 日志：operator、number、field、oldValue、newValue、source、reason
 * @return {number} 写入的行数
 */
function appendChangeLog_(aux, entries) {
  if (!entries || !entries.length) {
    return 0;
  }
  const sheet = aux.getSheetByName(AUX_SHEETS.CHANGE_LOG);
  if (!sheet) {
    throw new Error(MESSAGES.AUX_SHEET_MISSING + AUX_SHEETS.CHANGE_LOG);
  }
  const headerRow = sheet.getRange(CONFIG_HEADER_ROW, 1, 1, sheet.getLastColumn()).getValues()[0];
  const col = buildHeaderIndex_(headerRow);
  const time = Utilities.formatDate(new Date(), CHINA_TIME_ZONE, DATETIME_FORMAT);
  const rows = entries.map(function (entry) {
    const row = headerRow.map(function () { return ''; });
    const put = function (header, value) {
      if (col[header] !== undefined) {
        row[col[header]] = String(value === undefined || value === null ? '' : value);
      }
    };
    put(CHANGE_LOG_HEADERS.TIME, time);
    put(CHANGE_LOG_HEADERS.OPERATOR, entry.operator || LOG_PLACEHOLDERS.UNKNOWN_USER);
    put(CHANGE_LOG_HEADERS.NUMBER, entry.number);
    put(CHANGE_LOG_HEADERS.FIELD, entry.field);
    put(CHANGE_LOG_HEADERS.OLD, entry.oldValue);
    put(CHANGE_LOG_HEADERS.NEW, entry.newValue);
    put(CHANGE_LOG_HEADERS.SOURCE, entry.source);
    put(CHANGE_LOG_HEADERS.REASON, entry.reason);
    return row;
  });
  const startRow = sheet.getLastRow() + 1;
  const needed = startRow + rows.length - 1 - sheet.getMaxRows();
  if (needed > 0) {
    sheet.insertRowsAfter(sheet.getMaxRows(), needed);
  }
  const range = sheet.getRange(startRow, 1, rows.length, headerRow.length);
  range.setNumberFormat(TEXT_NUMBER_FORMAT);
  range.setValues(rows);
  return rows.length;
}

/**
 * 维护函数和定时任务写日志时的操作人：访问者邮箱，拿不到时用脚本执行身份（William）。
 *
 * @return {string} 操作人邮箱
 */
function currentOperator_() {
  return getActiveEmail_() || String(Session.getEffectiveUser().getEmail() || '').trim().toLowerCase();
}

/**
 * 调用方上下文：日志来源和操作人。操作人不传时取 currentOperator_()。
 *
 * @param {string} logSource LOG_SOURCES 之一
 * @param {string=} operator 操作人邮箱
 * @return {{logSource: string, operator: string}} 上下文
 */
function runOpts_(logSource, operator) {
  return { logSource: logSource, operator: operator || currentOperator_() };
}

/**
 * 组装一条日志。
 *
 * @param {Object} opts 调用方上下文：operator、logSource
 * @param {string} number 编号
 * @param {string} field 字段
 * @param {*} oldValue 旧值
 * @param {*} newValue 新值
 * @param {string} reason 原因
 * @return {Object} 日志条目
 */
function logEntry_(opts, number, field, oldValue, newValue, reason) {
  return {
    operator: opts.operator,
    number: number,
    field: field,
    oldValue: oldValue,
    newValue: newValue,
    source: opts.logSource,
    reason: reason
  };
}

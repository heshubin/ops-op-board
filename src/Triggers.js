/**
 * 触发器入口（§10、§14，R11、R19、R22）：
 * - onSourceEdit(e)：测试副本的可安装编辑触发器，只处理 OP List。每个改动记日志（来源 = 表格）；
 *   任意编辑后都会给「有 Project Name 且 A 列为空」的行补编号，不要求编辑的是名称/状态列；
 *   Status 改成 6/7 → 归档；改成 9 → 移到 Waiting Pool；8 不动。
 * - onSourceChange(e)：插入/删除行、排序等结构变更也会补一次编号（Snapshot.js 里调用）。
 * - dailyJob()：每天中国时间 07:00，补编号、新增区移入和 Developing 排序、确认逾期顺延、Adhoc 兜底扫描、Waiting Pool 提醒。
 * 触发器只由 Maintenance.js 的 installTriggers() 建，只建在测试副本上。
 *
 * @author William.He
 * @date 2026-11-30
 */

/**
 * 测试副本的编辑触发器。google.script.run 传不了 Range，伪造的调用过不了 isRealEditEvent_（R22）。
 * 脚本和 Sheets API 的写入不会触发它，验证必须在网页里手动改表格。
 *
 * @param {Object} e 编辑事件
 * @return {void}
 */
function onSourceEdit(e) {
  if (!isRealEditEvent_(e)) {
    return;
  }
  // 任何页的改动（包括 Closed OP）都让看板快照过时，每分钟的 snapshotTick 会重建（U2）
  markSnapshotDirty_();
  const sheet = e.range.getSheet();
  if (sheet.getName() !== SOURCE_SHEETS.OP_LIST) {
    return;
  }
  try {
    handleOpListEdit_(e, sheet);
  } catch (err) {
    // 记进执行日志后继续抛出，执行记录里显示失败，便于在 get_script_activity 里发现
    console.error('onSourceEdit 处理失败', err);
    throw err;
  }
}

/**
 * 处理 OP List 的一次编辑：先记日志，再编号，最后按状态归档或移动。
 *
 * @param {Object} e 编辑事件
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet OP List
 * @return {void}
 */
function handleOpListEdit_(e, sheet) {
  const opts = runOpts_(LOG_SOURCES.SHEET, editorEmail_(e));
  const headerRow = sheet.getRange(SOURCE_HEADER_ROW, 1, 1, sheet.getLastColumn()).getValues()[0];
  const fieldIndex = buildFieldIndex_(headerRow);
  const edit = {
    firstRow: Math.max(e.range.getRow(), SOURCE_HEADER_ROW + 1),
    lastRow: e.range.getLastRow(),
    firstCol: e.range.getColumn(),
    lastCol: e.range.getLastColumn()
  };
  if (edit.firstRow > edit.lastRow) {
    return;
  }
  logSheetEdit_(e, sheet, headerRow, fieldIndex, edit, opts);
  // 表格里的任何一次编辑都补一次编号：只填 OP No./Priority 等其他列、粘贴多格时也能自动编号；
  // 改状态的行也可能还没编号，必须先补号才能按编号归档或移动
  const numbering = assignMissingNumbers_(opts);
  const touches = function (key) {
    const col = fieldIndex[key] === undefined ? -1 : fieldIndex[key] + 1;
    return col >= edit.firstCol && col <= edit.lastCol;
  };
  if (touches(FIELD.STATUS)) {
    applyStatusEdits_(sheet, fieldIndex, edit, opts);
  }
  if (touches(FIELD.NAME) || touches(FIELD.STATUS) || numbering.assigned.length > 0) {
    // D18 实时识别：Adhoc 区出现新编号就生成提醒。放在最后，编号和移动都处理完了再看 Adhoc 区
    scanAdhocSafely_(opts);
  }
}

/**
 * onChange 的结构变更（插行、删行、排序）后补一次编号，作为编辑事件之外的兜底。
 *
 * @param {Object} e 变更事件
 * @return {void}
 */
function numberRowsAfterStructureChange_(e) {
  if (!e || AUTO_NUMBER_CHANGE_TYPES.indexOf(e.changeType) < 0) {
    return;
  }
  assignMissingNumbersSafely_(runOpts_(LOG_SOURCES.SHEET, editorEmail_(e)), 'onSourceChange ');
}

/**
 * 编辑触发器里的 Adhoc 扫描。提醒失败不能影响编号、归档这些主流程，所以单独接住异常并记执行日志；
 * 每天的 dailyJob 还会兜底再扫一次。
 *
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @return {void}
 */
function scanAdhocSafely_(opts) {
  try {
    scanAdhocNew_(opts);
  } catch (err) {
    console.error('Adhoc 实时扫描失败，等每日任务兜底', err);
  }
}

/**
 * 把这次编辑的每一格记进变更日志（R19）：单格编辑用 e.oldValue；多格粘贴拿不到旧值，写「(多格编辑)」。
 *
 * @param {Object} e 编辑事件
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet OP List
 * @param {Array<*>} headerRow 第 1 行
 * @param {Object<string, number>} fieldIndex 字段 key 到列下标
 * @param {Object} edit 编辑范围（从 1 开始的行列）
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @return {void}
 */
function logSheetEdit_(e, sheet, headerRow, fieldIndex, edit, opts) {
  const colToField = {};
  Object.keys(fieldIndex).forEach(function (key) { colToField[fieldIndex[key]] = key; });
  const numberCol = fieldIndex[FIELD.NUMBER];
  const isSingleCell = e.range.getNumRows() === 1 && e.range.getNumColumns() === 1;
  const display = sheet.getRange(edit.firstRow, 1, edit.lastRow - edit.firstRow + 1, edit.lastCol).getDisplayValues();
  const entries = [];
  display.forEach(function (rowValues) {
    for (let c = edit.firstCol - 1; c < edit.lastCol; c++) {
      const field = colToField[c];
      const label = field ? FIELD_LABELS[field] :
        (normalizeHeader_(headerRow[c]) || LOG_TEXT.COLUMN_PREFIX + (c + 1) + LOG_TEXT.COLUMN_SUFFIX);
      const oldValue = isSingleCell ? (e.oldValue === undefined ? '' : e.oldValue) : LOG_PLACEHOLDERS.MULTI_CELL;
      entries.push(logEntry_(opts, String(rowValues[numberCol]).trim(), label, oldValue, rowValues[c], ''));
    }
  });
  appendChangeLog_(openAux_(), entries);
}

/**
 * 按编辑后的状态处理每一行：6/7 归档，9 移到 Waiting Pool（包括 Adhoc 区），8 和其他状态不动（D4、D5、D6、R1）。
 * 先收集编号再逐条处理；每条都按编号重新定位，前面的移动不会让后面的找错行。
 *
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet OP List
 * @param {Object<string, number>} fieldIndex 字段 key 到列下标
 * @param {Object} edit 编辑范围（从 1 开始的行列）
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @return {void}
 */
function applyStatusEdits_(sheet, fieldIndex, edit, opts) {
  const numberCol = fieldIndex[FIELD.NUMBER];
  const nameCol = fieldIndex[FIELD.NAME];
  const statusCol = fieldIndex[FIELD.STATUS];
  const width = Math.max(numberCol, nameCol, statusCol) + 1;
  const display = sheet.getRange(edit.firstRow, 1, edit.lastRow - edit.firstRow + 1, width).getDisplayValues();
  const actions = [];
  display.forEach(function (rowValues) {
    const number = String(rowValues[numberCol]).trim();
    if (!NUMBER_TEXT_PATTERN.test(number) || !String(rowValues[nameCol]).trim()) {
      return;
    }
    const kind = normalizeStatus_(rowValues[statusCol]).kind;
    if (ARCHIVE_STATUS_KINDS.indexOf(kind) >= 0) {
      actions.push(function () { return archiveRow_(number, opts); });
    } else if (kind === STATUS_KIND.HOLD) {
      actions.push(function () { return moveToWaitingPool_(number, opts); });
    }
  });
  actions.forEach(function (action) { action(); });
}

/**
 * 编辑者邮箱（§14 待验证）：拿不到时写「(未知)」（R19）。
 *
 * @param {Object} e 编辑事件
 * @return {string} 邮箱或占位
 */
function editorEmail_(e) {
  const user = e && e.user;
  let email = '';
  if (user && typeof user.getEmail === 'function') {
    email = user.getEmail();
  } else if (user && user.email) {
    email = user.email;
  }
  return String(email || '').trim().toLowerCase() || LOG_PLACEHOLDERS.UNKNOWN_USER;
}

/**
 * 每日定时任务（中国时间 07:00，R11）：补编号、新增区移入和 Developing 排序、确认逾期顺延（§3.2）、
 * Adhoc 兜底扫描和 Waiting Pool 排进周期的提醒（§8.6）。
 *
 * @return {Object} 处理结果：numbered、movedIn、moved、delays、adhoc、poolReminders
 */
function dailyJob() {
  requireAdmin_();
  const opts = runOpts_(LOG_SOURCES.SCHEDULED);
  const numbering = assignMissingNumbers_(opts);
  const sorting = sortDevelopment_(opts);
  const delays = applyConfirmDelays_(opts);
  const adhoc = scanAdhocNew_(opts);
  // 顺延写完以后再读看板数据，Waiting Pool 的日期判断用最新的 ETA
  const poolReminders = scanPoolInCycle_(computeBoard_(), opts);
  const result = { numbered: numbering.assigned.length, movedIn: sorting.movedIn.length, moved: sorting.moved.length,
    delays: delays, adhoc: adhoc, poolReminders: poolReminders };
  console.log(JSON.stringify(result));
  return result;
}

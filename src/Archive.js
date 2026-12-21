/**
 * 归档、移动 Hold、移回 Developing、批量处理终态（D4、D5、D6、D20、§10，R1、R5）。
 * - 归档：6.已完成、7.已取消 按表头映射追加到 Closed OP 的 A–R，完成日期 = 中国时间当天，
 *   按字段从 OP List 原行复制格式（背景/对齐/换行/数字格式/文字样式/富文本链接），补整行边框，
 *   追加位置 = 数据列最后一个非空行的下一行（R5），然后删除原行。
 * - 9.Hold：移到 Waiting Pool 标题下第一行（任何分区，包括 Adhoc）。8.已合并 不动。
 * - 移回：Waiting Pool 的需求移到 Developing 末尾再排序（FEAT-004 接管理员按钮）。
 * 全部在脚本锁里做、记变更日志；打开表格统一走 openSource_()，正式表直接报错。
 *
 * @author William.He
 * @date 2026-11-30
 */

/**
 * 把一条需求归档到 Closed OP。
 *
 * @param {string|number} number 编号
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @return {Object} number、name、status、fromSection、fromRow、toRow、doneDate
 */
function archiveRow_(number, opts) {
  return withScriptLock_(function () {
    const source = openSource_();
    const aux = openAux_();
    const model = readOpList_(source);
    const record = findRowByNumber_(model, number);
    const closed = readClosedOp_(source);
    const targetRow = closed.lastDataRow + 1;
    if (targetRow > closed.sheet.getMaxRows()) {
      closed.sheet.insertRowAfter(closed.sheet.getMaxRows());
    }
    const today = todayChinaIso_();
    writeClosedRow_(model, record, closed, targetRow, today);
    model.sheet.deleteRow(record.rowNumber);
    const fromText = SOURCE_SHEETS.OP_LIST + LOG_TEXT.PATH_JOINER + SECTIONS[record.section];
    const toText = SOURCE_SHEETS.CLOSED_OP + LOG_TEXT.ROW_PREFIX + targetRow + LOG_TEXT.ROW_SUFFIX;
    appendChangeLog_(aux, [
      logEntry_(opts, record.number, LOG_FIELDS.ARCHIVE, fromText, toText, LOG_REASONS.ARCHIVE + LOG_TEXT.REASON_JOINER + record.status),
      logEntry_(opts, record.number, FIELD_LABELS.DONE_DATE, '', today, LOG_REASONS.ARCHIVE)
    ]);
    return {
      number: record.number,
      name: record.name,
      status: record.status,
      fromSection: SECTIONS[record.section],
      fromRow: record.rowNumber,
      toRow: targetRow,
      doneDate: today
    };
  });
}

/** 归档写 Closed OP 时的格式兜底与边框样式（与 Closed OP 现有数据行保持一致） */
const ARCHIVE_STYLE_DEFAULTS = Object.freeze({
  BG: '#FFFFFF', H_ALIGN: 'left', V_ALIGN: 'middle', BORDER_COLOR: '#000000'
});

/**
 * 按 Closed OP 的表头逐列取 OP List 同名字段的原值写入；完成日期写中国时间当天（表格时区 0 点，R14）。
 * 格式随字段一起搬：背景色、文字样式、数字格式、水平/垂直对齐、换行策略；富文本（含链接、局部颜色）
 * 在需要时逐格还原；整行补上与 Closed OP 一致的边框；完成日期取上一条数据行同列格式做模板。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {Object} record 要归档的行记录
 * @param {Object} closed readClosedOp_ 的结果
 * @param {number} targetRow Closed OP 的目标行号
 * @param {string} today 中国时间今天 yyyy-MM-dd
 * @return {void}
 */
function writeClosedRow_(model, record, closed, targetRow, today) {
  const rawRow = model.grid.values[record.rowNumber - 1];
  const fromIndex = model.grid.fieldIndex;
  const toIndex = closed.grid.fieldIndex;
  const width = closed.grid.width;
  const src = readSourceRowFormats_(model.sheet, record.rowNumber, model.grid.width);
  const doneTpl = readPrevDoneFormat_(closed, toIndex[FIELD.DONE_DATE]);
  const out = new Array(width).fill('');
  const bg = new Array(width).fill(ARCHIVE_STYLE_DEFAULTS.BG);
  const styles = new Array(width).fill(SpreadsheetApp.newTextStyle().build());
  const formats = new Array(width).fill(GENERAL_NUMBER_FORMAT);
  const hAlign = new Array(width).fill(ARCHIVE_STYLE_DEFAULTS.H_ALIGN);
  const vAlign = new Array(width).fill(ARCHIVE_STYLE_DEFAULTS.V_ALIGN);
  const wrap = new Array(width).fill(SpreadsheetApp.WrapStrategy.CLIP);
  const rich = new Array(width).fill(null);
  Object.keys(toIndex).forEach(function (key) {
    const dst = toIndex[key];
    if (key === FIELD.DONE_DATE) {
      out[dst] = isoToSheetDate_(today, closed.timeZone);
      bg[dst] = doneTpl.bg;
      styles[dst] = doneTpl.style;
      formats[dst] = SHEET_DATE_NUMBER_FORMAT;
      hAlign[dst] = doneTpl.hAlign;
      vAlign[dst] = doneTpl.vAlign;
      wrap[dst] = doneTpl.wrap;
      return;
    }
    const s = fromIndex[key];
    if (s === undefined) {
      return;
    }
    out[dst] = rawRow[s];
    bg[dst] = src.bg[s];
    styles[dst] = src.styles[s];
    formats[dst] = out[dst] instanceof Date ? SHEET_DATE_NUMBER_FORMAT : src.formats[s];
    hAlign[dst] = src.hAlign[s];
    vAlign[dst] = src.vAlign[s];
    wrap[dst] = src.wrap[s];
    rich[dst] = src.rich[s];
  });
  const range = closed.sheet.getRange(targetRow, 1, 1, width);
  range.setValues([out]);
  range.setBackgrounds([bg]);
  range.setTextStyles([styles]);
  range.setNumberFormats([formats]);
  range.setHorizontalAlignments([hAlign]);
  range.setVerticalAlignments([vAlign]);
  range.setWrapStrategies([wrap]);
  range.setBorder(true, true, true, true, true, false, ARCHIVE_STYLE_DEFAULTS.BORDER_COLOR, SpreadsheetApp.BorderStyle.SOLID);
  Object.keys(toIndex).forEach(function (key) {
    const s = fromIndex[key];
    const dst = toIndex[key];
    if (key === FIELD.DONE_DATE || s === undefined || !rich[dst] || typeof out[dst] !== 'string') {
      return;
    }
    if (richNeedsCopy_(rich[dst])) {
      closed.sheet.getRange(targetRow, dst + 1).setRichTextValue(rich[dst]);
    }
  });
}

/**
 * 读 OP List 一行的格式数组（背景、文字样式、数字格式、对齐、换行、富文本）。
 * 对齐值做归一化，避免不同版本表格返回 'general' 等不被 setter 接受的值。
 *
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet OP List 页
 * @param {number} rowNumber 行号
 * @param {number} width 读取列数（表头识别到的宽度）
 * @return {Object} 与列下标对齐的格式数组
 */
function readSourceRowFormats_(sheet, rowNumber, width) {
  const range = sheet.getRange(rowNumber, 1, 1, width);
  return {
    rich: range.getRichTextValues()[0],
    bg: range.getBackgrounds()[0],
    styles: range.getTextStyles()[0],
    formats: range.getNumberFormats()[0],
    hAlign: range.getHorizontalAlignments()[0].map(safeHAlign_),
    vAlign: range.getVerticalAlignments()[0].map(safeVAlign_),
    wrap: range.getWrapStrategies()[0]
  };
}

/**
 * Closed OP 完成日期列的格式模板：取最后一条数据行同列的背景/字体样式/对齐/换行；
 * 还没有数据行时退回默认值。
 *
 * @param {Object} closed readClosedOp_ 的结果
 * @param {number} col 完成日期列下标（从 0 开始）
 * @return {Object} bg、style、hAlign、vAlign、wrap
 */
function readPrevDoneFormat_(closed, col) {
  if (closed.lastDataRow <= SOURCE_HEADER_ROW) {
    return {
      bg: ARCHIVE_STYLE_DEFAULTS.BG, style: SpreadsheetApp.newTextStyle().build(),
      hAlign: ARCHIVE_STYLE_DEFAULTS.H_ALIGN, vAlign: ARCHIVE_STYLE_DEFAULTS.V_ALIGN,
      wrap: SpreadsheetApp.WrapStrategy.CLIP
    };
  }
  const cell = closed.sheet.getRange(closed.lastDataRow, col + 1);
  return {
    bg: cell.getBackground(), style: cell.getTextStyle(),
    hAlign: safeHAlign_(cell.getHorizontalAlignment()), vAlign: safeVAlign_(cell.getVerticalAlignment()),
    wrap: cell.getWrapStrategy() || SpreadsheetApp.WrapStrategy.CLIP
  };
}

/**
 * 水平对齐归一化：只保留表格接受的 left/center/right，其余按 left。
 *
 * @param {string} value 原对齐值
 * @return {string} 归一化后的对齐值
 */
function safeHAlign_(value) {
  return value === 'center' || value === 'right' ? value : 'left';
}

/**
 * 垂直对齐归一化：只保留 top/middle/bottom，其余按 middle。
 *
 * @param {string} value 原对齐值
 * @return {string} 归一化后的对齐值
 */
function safeVAlign_(value) {
  return value === 'top' || value === 'bottom' ? value : 'middle';
}

/**
 * 富文本是否需要单独写回：含超链接，或一格内有多段不同样式（局部颜色/加粗等）。
 * 单段纯文字样式已由 setTextStyles 统一搬过去，不必逐格再写。
 *
 * @param {GoogleAppsScript.Spreadsheet.RichTextValue} rich 富文本值
 * @return {boolean} 是否需要逐格写回富文本
 */
function richNeedsCopy_(rich) {
  const runs = rich.getRuns();
  if (runs.length > 1) {
    return true;
  }
  return runs.some(function (run) { return !!run.getLinkUrl(); });
}

/**
 * 把一条需求移到 Waiting Pool 标题下第一行。已经在 Waiting Pool 的不动。
 *
 * @param {string|number} number 编号
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @return {{number: string, moved: boolean, fromSection: string, fromRow: number}} 结果
 */
function moveToWaitingPool_(number, opts) {
  return withScriptLock_(function () {
    const source = openSource_();
    const model = readOpList_(source);
    const record = findRowByNumber_(model, number);
    const result = { number: record.number, moved: false, fromSection: SECTIONS[record.section], fromRow: record.rowNumber };
    if (record.section === SECTION_KEY.WAITING_POOL) {
      return result;
    }
    const destination = model.sections[SECTION_KEY.WAITING_POOL].titleRow + 1;
    model.sheet.moveRows(model.sheet.getRange(record.rowNumber, 1), destination);
    appendChangeLog_(openAux_(), [
      logEntry_(opts, record.number, LOG_FIELDS.SECTION, SECTIONS[record.section], SECTIONS.WAITING_POOL, LOG_REASONS.HOLD)
    ]);
    result.moved = true;
    return result;
  });
}

/**
 * 把一条需求移回 Developing 末尾，再排一次序（D20，由管理员在看板上点「移回」）。
 *
 * @param {string|number} number 编号
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @return {{number: string, moved: boolean, fromSection: string, sort: Object}} 结果和排序结果
 */
function moveBackToDevelopment_(number, opts) {
  return withScriptLock_(function () {
    const source = openSource_();
    const model = readOpList_(source);
    const record = findRowByNumber_(model, number);
    const result = { number: record.number, moved: false, fromSection: SECTIONS[record.section], sort: null };
    if (record.section !== SECTION_KEY.DEVELOPING) {
      const destination = lastNamedRowOfSection_(model, SECTION_KEY.DEVELOPING) + 1;
      model.sheet.moveRows(model.sheet.getRange(record.rowNumber, 1), destination);
      appendChangeLog_(openAux_(), [
        logEntry_(opts, record.number, LOG_FIELDS.SECTION, SECTIONS[record.section], SECTIONS.DEVELOPING, LOG_REASONS.MOVE_BACK)
      ]);
      result.moved = true;
    }
    result.sort = sortDevelopment_(opts);
    return result;
  });
}

/**
 * 列出需要批量处理的终态行：所有分区里已是 6/7 的（归档），以及不在 Waiting Pool 的 9.Hold（移动）。
 *
 * @param {Object} model readOpList_ 的结果
 * @return {{archive: Array<Object>, hold: Array<Object>}} 清单
 */
function listTerminalCandidates_(model) {
  const archive = [];
  const hold = [];
  model.requirements.forEach(function (row) {
    const item = { number: row.number, row: row.rowNumber, section: SECTIONS[row.section], name: row.name, status: row.status };
    if (ARCHIVE_STATUS_KINDS.indexOf(row.statusKind) >= 0) {
      archive.push(item);
    } else if (row.statusKind === STATUS_KIND.HOLD && row.section !== SECTION_KEY.WAITING_POOL) {
      hold.push(item);
    }
  });
  return { archive: archive, hold: hold };
}

/**
 * 批量处理终态。dryRun 时只返回清单，不改表格；否则先补编号，再逐条归档和移动，单条失败不影响其他条。
 *
 * @param {boolean} dryRun 是否只预览
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @return {Object} 预览清单，或处理结果（archived、held、errors）
 */
function processBatchTerminal_(dryRun, opts) {
  if (dryRun) {
    const preview = listTerminalCandidates_(readOpList_(openSource_()));
    return { dryRun: true, archive: preview.archive, hold: preview.hold };
  }
  return withScriptLock_(function () {
    assignMissingNumbers_(opts);
    const candidates = listTerminalCandidates_(readOpList_(openSource_()));
    const results = { dryRun: false, archived: [], held: [], errors: [] };
    candidates.archive.forEach(function (item) {
      runBatchItem_(results, results.archived, item, function () { return archiveRow_(item.number, opts); });
    });
    candidates.hold.forEach(function (item) {
      runBatchItem_(results, results.held, item, function () { return moveToWaitingPool_(item.number, opts); });
    });
    return results;
  });
}

/**
 * 执行批量处理的一条，失败时记执行日志并把错误码和提示放进 errors（不返回堆栈）。
 *
 * @param {Object} results 汇总结果（含 errors）
 * @param {Array<Object>} done 成功列表
 * @param {Object} item 清单条目
 * @param {function(): Object} work 处理函数
 * @return {void}
 */
function runBatchItem_(results, done, item, work) {
  if (!item.number) {
    results.errors.push({ number: '', row: item.row, message: MODEL_MESSAGES.NO_NUMBER });
    return;
  }
  try {
    done.push(work());
  } catch (err) {
    console.error('批量处理终态失败：' + item.number, err);
    results.errors.push({ number: item.number, row: item.row, message: String(err && err.message ? err.message : err) });
  }
}

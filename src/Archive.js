/**
 * 归档、移动 Hold、移回 Developing、批量处理终态（D4、D5、D6、D20、§10，R1、R5）。
 * - 归档：6.已完成、7.已取消 按表头映射追加到 Closed OP 的 A–R，完成日期 = 中国时间当天，
 *   F 列用富文本保留 OP 号链接，追加位置 = 数据列最后一个非空行的下一行（R5），然后删除原行。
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

/**
 * 按 Closed OP 的表头逐列取 OP List 同名字段的原值写入；完成日期写中国时间当天（表格时区 0 点，R14）。
 * 日期格统一设成 M/d/yyyy；F 列（OP 号）复制富文本，链接不丢。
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
  const out = [];
  for (let c = 0; c < closed.grid.width; c++) {
    out.push('');
  }
  const dateCols = [];
  Object.keys(toIndex).forEach(function (key) {
    let value = '';
    if (key === FIELD.DONE_DATE) {
      value = isoToSheetDate_(today, closed.timeZone);
    } else if (fromIndex[key] !== undefined) {
      value = rawRow[fromIndex[key]];
    }
    out[toIndex[key]] = value;
    if (value instanceof Date) {
      dateCols.push(toIndex[key]);
    }
  });
  closed.sheet.getRange(targetRow, 1, 1, closed.grid.width).setValues([out]);
  dateCols.forEach(function (c) {
    closed.sheet.getRange(targetRow, c + 1).setNumberFormat(SHEET_DATE_NUMBER_FORMAT);
  });
  const richText = model.sheet.getRange(record.rowNumber, fromIndex[FIELD.OP_NO] + 1).getRichTextValue();
  // 富文本为 null（单元格是日期等非文字）时，上面 setValues 已经写了原值
  if (richText && richText.getText()) {
    closed.sheet.getRange(targetRow, toIndex[FIELD.OP_NO] + 1).setRichTextValue(richText);
  }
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

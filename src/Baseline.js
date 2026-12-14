/**
 * 例会基线与例会视图（§8.4、§8.0 第 5 条、Q8）：
 * - saveBaseline_：管理员点「保存基线」，把 OP List 每条需求的状态、计划开始、预计发布、更新发布、Tech Owner
 *   快照写进辅助表格「例会基线」页；同一天再保存就覆盖当天那份，其他日期的基线原样保留。
 * - buildMeetingData_：自上次基线以来完成了什么、哪些日期改了（旧值 → 新值、原因、谁改的）、新增了哪些需求。
 *   差异 = 基线快照和表格当前值的比较；原因和操作人从变更日志里找。
 *
 * @author William.He
 * @date 2026-12-01
 */

/**
 * 基线里一个日期字段的取值：读得出的写纯日期，读不出的写原文，便于和下次读到的值直接比较。
 *
 * @param {Object} record 行记录
 * @param {string} key FIELD 之一
 * @return {string} yyyy-MM-dd、原文或空串
 */
function baselineValue_(record, key) {
  const cell = record.dates[key];
  return cell ? (cell.iso || cell.text) : '';
}

/**
 * 一行基线的日期（基线页按文字写入 yyyy-MM-dd）。
 *
 * @param {Array<string>} row 显示文字
 * @param {Object<string, number>} col 表头到列下标
 * @return {string} yyyy-MM-dd 或空串
 */
function baselineDateOf_(row, col) {
  return parseDateText_(cellText_(row, col[BASELINE_HEADERS.DATE]));
}

/**
 * 读最近一次例会基线。没有基线（或基线页缺表头）时返回 null，§8.0 第 5 条不生效（Q8）。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 已打开的辅助表格
 * @return {?{date: string, count: number, rows: Object<string, Object>}} 基线日期、行数、编号到快照
 */
function readLatestBaseline_(aux) {
  const table = readAuxTable_(aux, AUX_SHEETS.BASELINE);
  const col = table.col;
  if (col[BASELINE_HEADERS.DATE] === undefined || col[BASELINE_HEADERS.NUMBER] === undefined) {
    return null;
  }
  const dates = table.display.map(function (row) { return baselineDateOf_(row, col); });
  const latest = dates.reduce(function (max, date) { return date > max ? date : max; }, '');
  if (!latest) {
    return null;
  }
  const rows = {};
  let count = 0;
  table.display.forEach(function (row, i) {
    if (dates[i] !== latest) {
      return;
    }
    count += 1;
    const number = cellText_(row, col[BASELINE_HEADERS.NUMBER]);
    const snapshot = { status: cellText_(row, col[BASELINE_HEADERS.STATUS]), techOwner: cellText_(row, col[BASELINE_HEADERS.TECH_OWNER]) };
    Object.keys(BASELINE_DATE_COLUMNS).forEach(function (key) {
      snapshot[key] = cellText_(row, col[BASELINE_DATE_COLUMNS[key]]);
    });
    if (number) {
      rows[number] = snapshot;
    }
  });
  return { date: latest, count: count, rows: rows };
}

/**
 * 上次基线之后新增的需求：有基线，并且编号不在基线快照里（还没编号的也算）。
 *
 * @param {string} number 编号
 * @param {?Object} baseline readLatestBaseline_ 的结果
 * @return {boolean} 是基线之后新增的
 */
function isNewSinceBaseline_(number, baseline) {
  return !!baseline && !(number && baseline.rows[number]);
}

/**
 * 保存例会基线（§8.4）。调用方先确认是管理员。在脚本锁里读 OP List、写基线页，并记变更日志（来源 = 看板）。
 *
 * @param {string} operator 操作人邮箱
 * @return {{date: string, count: number, replaced: number, previousDate: string}} 保存结果
 */
function saveBaseline_(operator) {
  return withScriptLock_(function () {
    const source = openSource_();
    const aux = openAux_();
    const model = readOpList_(source);
    const today = todayChinaIso_();
    const previous = readLatestBaseline_(aux);
    const table = readAuxTable_(aux, AUX_SHEETS.BASELINE);
    Object.keys(BASELINE_HEADERS).forEach(function (key) {
      if (table.col[BASELINE_HEADERS[key]] === undefined) {
        throw new Error(MODEL_ERROR_CODES.SHEET_STRUCTURE + ': ' + MODEL_MESSAGES.HEADER_MISSING +
          AUX_SHEETS.BASELINE + ' / ' + BASELINE_HEADERS[key]);
      }
    });
    const width = table.sheet.getLastColumn();
    // 同一天再保存时覆盖当天那份；整行都空的行丢掉
    const kept = table.display.filter(function (row) {
      return baselineDateOf_(row, table.col) !== today && row.some(function (cell) { return String(cell).trim() !== ''; });
    });
    const snapshot = model.requirements.map(function (record) { return baselineRow_(record, table.col, width, today); });
    writeBaselineRows_(table.sheet, kept.concat(snapshot), width, table.values.length);
    const newValue = today + BASELINE_LOG.COUNT_PREFIX + snapshot.length + BASELINE_LOG.COUNT_SUFFIX;
    appendChangeLog_(aux, [logEntry_(runOpts_(LOG_SOURCES.BOARD, operator), '', BASELINE_LOG.FIELD,
      previous ? previous.date : '', newValue, BASELINE_LOG.REASON)]);
    return {
      date: today,
      count: snapshot.length,
      replaced: table.values.length - kept.length,
      previousDate: previous ? previous.date : ''
    };
  });
}

/**
 * 一条需求的基线行，按表头名放到对应列。
 *
 * @param {Object} record 行记录
 * @param {Object<string, number>} col 表头到列下标
 * @param {number} width 列数
 * @param {string} today 基线日期
 * @return {Array<string>} 一行
 */
function baselineRow_(record, col, width, today) {
  const row = [];
  for (let i = 0; i < width; i++) {
    row.push('');
  }
  const put = function (header, value) {
    row[col[header]] = String(value === undefined || value === null ? '' : value);
  };
  put(BASELINE_HEADERS.DATE, today);
  put(BASELINE_HEADERS.NUMBER, record.number);
  put(BASELINE_HEADERS.STATUS, record.status);
  Object.keys(BASELINE_DATE_COLUMNS).forEach(function (key) {
    put(BASELINE_DATE_COLUMNS[key], baselineValue_(record, key));
  });
  put(BASELINE_HEADERS.TECH_OWNER, record.techOwner);
  return row;
}

/**
 * 整块重写基线页的数据区：先清空旧数据，再按纯文本写入（日期不让表格改格式）。
 *
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet 例会基线页
 * @param {Array<Array<string>>} rows 新数据
 * @param {number} width 列数
 * @param {number} oldCount 旧数据行数
 * @return {void}
 */
function writeBaselineRows_(sheet, rows, width, oldCount) {
  const startRow = CONFIG_HEADER_ROW + 1;
  if (oldCount > 0) {
    sheet.getRange(startRow, 1, oldCount, width).clearContent();
  }
  if (!rows.length) {
    return;
  }
  const needed = startRow + rows.length - 1 - sheet.getMaxRows();
  if (needed > 0) {
    sheet.insertRowsAfter(sheet.getMaxRows(), needed);
  }
  const range = sheet.getRange(startRow, 1, rows.length, width);
  range.setNumberFormat(TEXT_NUMBER_FORMAT);
  range.setValues(rows);
}

/**
 * 例会视图数据（§8.4）。没有基线时三块都为空，前端提示管理员先保存基线（Q8）。
 *
 * @param {Object} board computeBoard_ 的结果
 * @return {Object} baseline、completed、dateChanges、added
 */
function buildMeetingData_(board) {
  const baseline = board.ctx.baseline;
  if (!baseline) {
    return { baseline: null, completed: [], dateChanges: [], added: [] };
  }
  const log = readChangeLogSince_(board.aux, baseline.date);
  return {
    baseline: { date: baseline.date, count: baseline.count },
    completed: listCompletedSince_(board, baseline),
    dateChanges: listDateChanges_(board.model, baseline, log),
    added: board.model.requirements.filter(function (record) { return isNewSinceBaseline_(record.number, baseline); })
      .map(function (record) {
        return meetingRef_(record, { added: dateIso_(record, FIELD.ADDED), section: record.section });
      })
  };
}

/**
 * 变更日志里基线日期当天及以后的记录。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 已打开的辅助表格
 * @param {string} date 基线日期 yyyy-MM-dd
 * @return {Array<Object>} time、operator、number、field、oldValue、newValue、source、reason
 */
function readChangeLogSince_(aux, date) {
  const table = readAuxTable_(aux, AUX_SHEETS.CHANGE_LOG);
  const col = table.col;
  return table.display.map(function (row) {
    return {
      time: cellText_(row, col[CHANGE_LOG_HEADERS.TIME]),
      operator: cellText_(row, col[CHANGE_LOG_HEADERS.OPERATOR]),
      number: cellText_(row, col[CHANGE_LOG_HEADERS.NUMBER]),
      field: cellText_(row, col[CHANGE_LOG_HEADERS.FIELD]),
      oldValue: cellText_(row, col[CHANGE_LOG_HEADERS.OLD]),
      newValue: cellText_(row, col[CHANGE_LOG_HEADERS.NEW]),
      source: cellText_(row, col[CHANGE_LOG_HEADERS.SOURCE]),
      reason: cellText_(row, col[CHANGE_LOG_HEADERS.REASON])
    };
  }).filter(function (entry) { return entry.time >= date; });
}

/**
 * 自上次基线以来完成（或取消）的需求：
 * Closed OP 里完成日期晚于基线日期的，或者完成日期就是基线当天、但保存基线时还在 OP List 里的；
 * 以及 OP List 里状态已经变成 6/7、但基线时不是这个状态的（还没归档）。
 *
 * @param {Object} board computeBoard_ 的结果
 * @param {Object} baseline readLatestBaseline_ 的结果
 * @return {Array<Object>} 需求摘要，附 doneDate、closed
 */
function listCompletedSince_(board, baseline) {
  const list = [];
  board.closed.requirements.forEach(function (record) {
    const done = dateIso_(record, FIELD.DONE_DATE);
    const afterBaseline = done > baseline.date || (done === baseline.date && !!baseline.rows[record.number]);
    if (done && afterBaseline) {
      list.push(meetingRef_(record, { doneDate: done, closed: true }));
    }
  });
  board.model.requirements.forEach(function (record) {
    if (ARCHIVE_STATUS_KINDS.indexOf(record.statusKind) < 0) {
      return;
    }
    const before = record.number ? baseline.rows[record.number] : null;
    if (!before || normalizeStatus_(before.status).kind !== record.statusKind) {
      list.push(meetingRef_(record, { doneDate: '', closed: false }));
    }
  });
  return list;
}

/**
 * 基线以来改过的日期（计划开始、预计发布、更新发布）：旧值 → 新值；原因、谁改的取变更日志里这一格最近的一条。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {Object} baseline readLatestBaseline_ 的结果
 * @param {Array<Object>} log readChangeLogSince_ 的结果
 * @return {Array<Object>} 日期改动
 */
function listDateChanges_(model, baseline, log) {
  const changes = [];
  model.requirements.forEach(function (record) {
    const before = record.number ? baseline.rows[record.number] : null;
    if (!before) {
      return;
    }
    MEETING_DATE_FIELDS.forEach(function (key) {
      const oldValue = before[key] || '';
      const newValue = baselineValue_(record, key);
      if (oldValue === newValue) {
        return;
      }
      const entry = latestLogEntry_(log, record.number, FIELD_LABELS[key]);
      changes.push(meetingRef_(record, {
        field: FIELD_LABELS[key],
        oldValue: oldValue,
        newValue: newValue,
        operator: entry ? entry.operator : MEETING_UNLOGGED,
        reason: entry ? entry.reason : '',
        time: entry ? entry.time : ''
      }));
    });
  });
  return changes;
}

/**
 * 变更日志里某个编号、某个字段最近的一条。
 *
 * @param {Array<Object>} log readChangeLogSince_ 的结果
 * @param {string} number 编号
 * @param {string} field 字段规范名
 * @return {?Object} 日志条目
 */
function latestLogEntry_(log, number, field) {
  for (let i = log.length - 1; i >= 0; i--) {
    if (log[i].number === number && log[i].field === field) {
      return log[i];
    }
  }
  return null;
}

/**
 * 例会视图里一条需求的摘要。
 *
 * @param {Object} record 行记录
 * @param {Object} extra 附加字段
 * @return {Object} number、name、owner、techOwner、status、statusKind、opNumbers 和附加字段
 */
function meetingRef_(record, extra) {
  return Object.assign({
    number: record.number,
    name: record.name,
    owner: record.owner,
    techOwner: record.techOwner,
    status: record.status,
    statusKind: record.statusKind,
    opNumbers: record.opNumbers
  }, extra);
}

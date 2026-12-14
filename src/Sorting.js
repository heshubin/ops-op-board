/**
 * 优先级排序（D2、D3、§10，R3、R4）：
 * 1. 新增区里 Priority 是数字的行移到 Developing 末尾（D3）；
 * 2. Developing 按 Priority 从高到低排，没有数字 Priority 的放最后（保持原来的相对顺序），
 *    同优先级按添加日期从早到晚，日期为空的排在同优先级最后；没有 Project Name 的行（例如 357）留在区尾。
 * Adhoc、Waiting Pool 不排。用 Sheet.moveRows 移整行，保留格式和 OP 号链接；只移动必须移动的行。
 *
 * @author William.He
 * @date 2026-11-30
 */

/**
 * 新增区移入 + Developing 排序，在脚本锁里执行，移动的行都记日志。
 *
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @return {{movedIn: Array<Object>, moved: Array<Object>, developingCount: number}} 移入的行、排序时移动的行、Developing 需求数
 */
function sortDevelopment_(opts) {
  return withScriptLock_(function () {
    const source = openSource_();
    const aux = openAux_();
    const movedIn = moveNewPrioritizedLocked_(source, opts);
    const reordered = reorderDevelopmentLocked_(source, opts);
    appendChangeLog_(aux, movedIn.logs.concat(reordered.logs));
    return { movedIn: movedIn.items, moved: reordered.items, developingCount: reordered.count };
  });
}

/**
 * 把新增区里 Priority 是数字的行逐条移到 Developing 最后一条需求的下面。
 * 每移一行重新读一次表格，因为移动会改变后面所有行的行号。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} source 数据源表格
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @return {{items: Array<Object>, logs: Array<Object>}} 移入的行和日志
 */
function moveNewPrioritizedLocked_(source, opts) {
  const items = [];
  const logs = [];
  let model = readOpList_(source);
  const findNext = function (m) {
    return m.requirements.find(function (row) {
      return row.section === SECTION_KEY.NEW && row.priority !== null;
    });
  };
  // 最多移动最初找到的行数，防止移动失败时死循环
  let remaining = model.requirements.filter(function (row) {
    return row.section === SECTION_KEY.NEW && row.priority !== null;
  }).length;
  let next = findNext(model);
  while (next && remaining > 0) {
    const destination = lastNamedRowOfSection_(model, SECTION_KEY.DEVELOPING) + 1;
    model.sheet.moveRows(model.sheet.getRange(next.rowNumber, 1), destination);
    items.push({ number: next.number, name: next.name, priority: next.priority, fromRow: next.rowNumber, toRow: destination });
    logs.push(logEntry_(opts, next.number, LOG_FIELDS.SECTION, SECTIONS.NEW, SECTIONS.DEVELOPING, LOG_REASONS.MOVE_IN));
    remaining -= 1;
    model = readOpList_(source);
    next = findNext(model);
  }
  return { items: items, logs: logs };
}

/**
 * 把 Developing 区排成目标顺序。只移动不在「最长有序子序列」里的行，移动次数最少。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} source 数据源表格
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @return {{items: Array<Object>, logs: Array<Object>, count: number}} 移动的行、日志、Developing 需求数
 */
function reorderDevelopmentLocked_(source, opts) {
  const model = readOpList_(source);
  const section = model.sections[SECTION_KEY.DEVELOPING];
  const blockStart = section.titleRow + 1;
  const current = model.rows.filter(function (row) { return row.section === SECTION_KEY.DEVELOPING; });
  if (current.length !== section.endRow - section.titleRow) {
    throw new Error(MODEL_ERROR_CODES.SHEET_STRUCTURE + ': ' + MODEL_MESSAGES.SECTION_MISSING + SECTIONS.DEVELOPING);
  }
  const named = current.filter(function (row) { return row.hasName; });
  const unnamed = current.filter(function (row) { return !row.hasName; });
  const desired = sortByPriority_(named).concat(unnamed);
  // 行记录用原行号做标识；seq 模拟每次移动后的顺序
  const seq = current.map(function (row) { return row.rowNumber; });
  const desiredIds = desired.map(function (row) { return row.rowNumber; });
  const byId = {};
  current.forEach(function (row, i) { byId[row.rowNumber] = { row: row, fromRank: i + 1 }; });
  const keep = longestOrderedSet_(seq, desiredIds);
  const items = [];
  const logs = [];
  for (let d = 0; d < desiredIds.length; d++) {
    const id = desiredIds[d];
    const p = seq.indexOf(id);
    const q = d === 0 ? -1 : seq.indexOf(desiredIds[d - 1]);
    if (keep.has(id) || p === q + 1) {
      continue;
    }
    // 插到前一个目标行的正下方；destinationIndex 按移动前的行号算
    model.sheet.moveRows(model.sheet.getRange(blockStart + p, 1), blockStart + q + 1);
    seq.splice(p, 1);
    seq.splice(p > q ? q + 1 : q, 0, id);
    const info = byId[id];
    if (info.row.hasName) {
      const item = { number: info.row.number, name: info.row.name, priority: info.row.priority, fromRank: info.fromRank, toRank: d + 1 };
      items.push(item);
      logs.push(logEntry_(opts, item.number, LOG_FIELDS.ORDER, rankText_(item.fromRank), rankText_(item.toRank), LOG_REASONS.SORT));
    }
  }
  return { items: items, logs: logs, count: named.length };
}

/**
 * 稳定排序：Priority 降序，没有数字 Priority 的放最后（相对顺序不变）；
 * 同优先级按添加日期升序，日期为空的排在同优先级最后（R4）。
 *
 * @param {Array<Object>} rows 有 Project Name 的行记录
 * @return {Array<Object>} 排好序的新数组
 */
function sortByPriority_(rows) {
  const dateOf = function (row) {
    return row.dates[FIELD.ADDED] ? row.dates[FIELD.ADDED].iso : '';
  };
  return rows.map(function (row, i) { return { row: row, i: i }; }).sort(function (a, b) {
    const pa = a.row.priority;
    const pb = b.row.priority;
    if (pa === null || pb === null) {
      return (pa === null) === (pb === null) ? a.i - b.i : (pa === null ? 1 : -1);
    }
    if (pa !== pb) {
      return pb - pa;
    }
    const da = dateOf(a.row);
    const db = dateOf(b.row);
    if (da !== db) {
      return !da ? 1 : (!db ? -1 : (da < db ? -1 : 1));
    }
    return a.i - b.i;
  }).map(function (item) { return item.row; });
}

/**
 * 当前顺序里已经和目标顺序一致的最长子序列（最长递增子序列），这些行不用移动。
 *
 * @param {Array<number>} seq 当前顺序（行标识）
 * @param {Array<number>} desiredIds 目标顺序（行标识）
 * @return {Set<number>} 不用移动的行标识
 */
function longestOrderedSet_(seq, desiredIds) {
  const rank = {};
  desiredIds.forEach(function (id, i) { rank[id] = i; });
  const values = seq.map(function (id) { return rank[id]; });
  const length = values.map(function () { return 1; });
  const prev = values.map(function () { return -1; });
  let best = -1;
  for (let i = 0; i < values.length; i++) {
    for (let j = 0; j < i; j++) {
      if (values[j] < values[i] && length[j] + 1 > length[i]) {
        length[i] = length[j] + 1;
        prev[i] = j;
      }
    }
    if (best < 0 || length[i] > length[best]) {
      best = i;
    }
  }
  const keep = new Set();
  for (let i = best; i >= 0; i = prev[i]) {
    keep.add(seq[i]);
  }
  return keep;
}

/**
 * 顺序在日志里的写法，例如「第 3 位」。
 *
 * @param {number} rank 从 1 开始的位置
 * @return {string} 文字
 */
function rankText_(rank) {
  return LOG_TEXT.ORDER_PREFIX + rank + LOG_TEXT.ORDER_SUFFIX;
}

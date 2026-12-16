/**
 * 表格模型：按表头名读 OP List 和 Closed OP，识别分区、解析需求行、归一状态、读日期、识别 OP 号、按编号定位行。
 * 只读不写；写入由 Numbering.js、Sorting.js、Archive.js 负责。
 * 规则：§4「按表头名读写」、§5.1，R2（状态按完整文字）、R3（Priority 只认数字）、R6（编号重复拒绝）、
 * R14（日期按表格时区读成纯日期）、R20（没有 Project Name 的行不算需求）。
 *
 * @author William.He
 * @date 2026-11-30
 */

/**
 * 表头规范化：去换行、合并空格、去首尾空格。
 *
 * @param {*} text 表头原文
 * @return {string} 规范化后的表头
 */
function normalizeHeader_(text) {
  return String(text === undefined || text === null ? '' : text).replace(/\s+/g, ' ').trim();
}

/**
 * 表头行 → 字段 key 到列下标（从 0 开始）。
 * A 列表头为空按「编号」（OP List 的 A1 是两个空格）；同一字段只认第一次出现的列。
 *
 * @param {Array<*>} headerRow 表头行
 * @return {Object<string, number>} 字段 key 到列下标
 */
function buildFieldIndex_(headerRow) {
  const aliasToField = {};
  Object.keys(FIELD_ALIASES).forEach(function (key) {
    FIELD_ALIASES[key].forEach(function (alias) {
      aliasToField[normalizeHeader_(alias).toLowerCase()] = key;
    });
  });
  const index = {};
  headerRow.forEach(function (cell, i) {
    const header = normalizeHeader_(cell).toLowerCase();
    const key = (i === NUMBER_COLUMN_INDEX && !header) ? FIELD.NUMBER : aliasToField[header];
    if (key && index[key] === undefined) {
      index[key] = i;
    }
  });
  return index;
}

/**
 * 读一页的表头映射和数据（只读到最后一个已识别的列）。缺必需表头时报错。
 *
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet 页
 * @param {Array<string>} requiredFields 必须有的字段
 * @return {Object} sheet、fieldIndex、width、values（原值）、display（显示文字）
 */
function readGrid_(sheet, requiredFields) {
  const lastRow = Math.max(sheet.getLastRow(), SOURCE_HEADER_ROW);
  const header = readHeader_(sheet, requiredFields);
  const range = sheet.getRange(1, 1, lastRow, header.width);
  return {
    sheet: sheet,
    fieldIndex: header.fieldIndex,
    width: header.width,
    values: range.getValues(),
    display: range.getDisplayValues(),
    rowOffset: 0
  };
}

/**
 * 只读表头：字段 key 到列下标，以及读到最后一个已识别列的宽度。缺必需表头时报错。
 *
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet 页
 * @param {Array<string>} requiredFields 必须有的字段
 * @return {{fieldIndex: Object<string, number>, width: number}} 表头映射和宽度
 */
function readHeader_(sheet, requiredFields) {
  const headerRow = sheet.getRange(SOURCE_HEADER_ROW, 1, 1, sheet.getLastColumn()).getValues()[0];
  const fieldIndex = buildFieldIndex_(headerRow);
  requiredFields.forEach(function (key) {
    if (fieldIndex[key] === undefined) {
      throw new Error(MODEL_ERROR_CODES.SHEET_STRUCTURE + ': ' + MODEL_MESSAGES.HEADER_MISSING +
        sheet.getName() + ' / ' + FIELD_LABELS[key]);
    }
  });
  const width = Math.max.apply(null, Object.keys(fieldIndex).map(function (k) { return fieldIndex[k]; })) + 1;
  return { fieldIndex: fieldIndex, width: width };
}

/**
 * 解析一行。section 由调用方填。
 *
 * @param {Object} grid readGrid_ 的结果
 * @param {number} r 行下标（从 0 开始）
 * @param {string} timeZone 表格时区，用于把日期读成纯日期（R14）
 * @return {Object} 行记录
 */
function parseRecord_(grid, r, timeZone) {
  const values = grid.values[r];
  const display = grid.display[r];
  const idx = grid.fieldIndex;
  const text = function (key) {
    return idx[key] === undefined ? '' : String(display[idx[key]]).trim();
  };
  const raw = function (key) {
    return idx[key] === undefined ? '' : values[idx[key]];
  };
  const numberText = text(FIELD.NUMBER);
  const opRaw = text(FIELD.OP_NO);
  const status = normalizeStatus_(text(FIELD.STATUS));
  const dates = {};
  DATE_FIELDS.forEach(function (key) {
    if (idx[key] !== undefined) {
      dates[key] = readDateCell_(raw(key), text(key), timeZone);
    }
  });
  return {
    // 只读了一段行（readClosedArchived_）时，下标要加上这一段前面跳过的行数才是表格行号
    rowNumber: r + 1 + (grid.rowOffset || 0),
    section: '',
    number: NUMBER_TEXT_PATTERN.test(numberText) ? numberText : '',
    numberText: numberText,
    func: text(FIELD.FUNCTION),
    name: text(FIELD.NAME),
    hasName: text(FIELD.NAME) !== '',
    priority: parsePriority_(raw(FIELD.PRIORITY)),
    priorityText: text(FIELD.PRIORITY),
    owner: text(FIELD.OWNER),
    opRaw: opRaw,
    opNumbers: extractOpNumbers_(opRaw),
    status: status.text,
    statusKind: status.kind,
    techOwner: text(FIELD.TECH_OWNER),
    manDays: text(FIELD.MAN_DAYS),
    comment: text(FIELD.COMMENT),
    dates: dates,
    isBlank: display.every(function (cell) { return String(cell).trim() === ''; })
  };
}

/**
 * 读 OP List：分区按 A 列标题识别，需求属于上方最近的分区；新增区表头行（A = No.）跳过。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} source 数据源表格
 * @return {Object} sheet、grid、timeZone、sections（key → titleRow、endRow、headerRow）、rows（所有数据行）、requirements（有 Project Name 的行）
 */
function readOpList_(source) {
  const sheet = getSourceSheet_(source, SOURCE_SHEETS.OP_LIST);
  const grid = readGrid_(sheet, OP_LIST_REQUIRED_FIELDS);
  const timeZone = source.getSpreadsheetTimeZone();
  const titleToSection = {};
  Object.keys(SECTIONS).forEach(function (key) { titleToSection[SECTIONS[key]] = key; });
  const numberCol = grid.fieldIndex[FIELD.NUMBER];
  const sections = {};
  const rows = [];
  let current = null;
  for (let r = SOURCE_HEADER_ROW; r < grid.values.length; r++) {
    const a = String(grid.display[r][numberCol]).trim();
    if (titleToSection[a]) {
      current = { key: titleToSection[a], title: a, titleRow: r + 1, endRow: r + 1, headerRow: 0 };
      sections[current.key] = current;
      continue;
    }
    if (!current) {
      continue;
    }
    current.endRow = r + 1;
    if (a === NEW_SECTION_HEADER_MARK) {
      current.headerRow = r + 1;
      continue;
    }
    const record = parseRecord_(grid, r, timeZone);
    record.section = current.key;
    rows.push(record);
  }
  Object.keys(SECTIONS).forEach(function (key) {
    if (!sections[key]) {
      throw new Error(MODEL_ERROR_CODES.SHEET_STRUCTURE + ': ' + MODEL_MESSAGES.SECTION_MISSING + SECTIONS[key]);
    }
  });
  return {
    sheet: sheet,
    grid: grid,
    timeZone: timeZone,
    sections: sections,
    rows: rows,
    requirements: rows.filter(function (row) { return row.hasName; })
  };
}

/**
 * 读 Closed OP：第 2 行起每行一条；lastDataRow 是数据列（A–R）里最后一个非空行（R5），
 * 不能只看 A 列：第 27、431、432 行 A 列为空但有数据。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} source 数据源表格
 * @return {Object} sheet、grid、timeZone、rows、requirements、lastDataRow
 */
function readClosedOp_(source) {
  const sheet = getSourceSheet_(source, SOURCE_SHEETS.CLOSED_OP);
  const grid = readGrid_(sheet, CLOSED_OP_REQUIRED_FIELDS);
  const timeZone = source.getSpreadsheetTimeZone();
  const rows = [];
  let lastDataRow = SOURCE_HEADER_ROW;
  for (let r = SOURCE_HEADER_ROW; r < grid.values.length; r++) {
    const record = parseRecord_(grid, r, timeZone);
    if (record.isBlank) {
      continue;
    }
    rows.push(record);
    lastDataRow = r + 1;
  }
  return {
    sheet: sheet,
    grid: grid,
    timeZone: timeZone,
    rows: rows,
    requirements: rows.filter(function (row) { return row.hasName; }),
    lastDataRow: lastDataRow
  };
}

/**
 * 看板用的 Closed OP（体验升级 U1，方案 A）：只读脚本归档的行，也就是「完成日期」有值的行。
 * 先只读完成日期这一列，找出有值的第一行和最后一行，再只读这一段的值和显示文字。
 * 历史行（完成日期为空）对看板没有作用：例会「完成的」、Q4 负载、R17 排期明细都只认完成日期有值的行。
 * 编号计数器和归档追加位置仍用整页的 readClosedOp_。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} source 数据源表格
 * @return {Object} sheet、grid（带 rowOffset）、timeZone、rows、requirements，和 readClosedOp_ 结构相同
 */
function readClosedArchived_(source) {
  const sheet = getSourceSheet_(source, SOURCE_SHEETS.CLOSED_OP);
  const header = readHeader_(sheet, CLOSED_OP_REQUIRED_FIELDS);
  const timeZone = source.getSpreadsheetTimeZone();
  const grid = { sheet: sheet, fieldIndex: header.fieldIndex, width: header.width, values: [], display: [], rowOffset: 0 };
  const result = { sheet: sheet, grid: grid, timeZone: timeZone, rows: [], requirements: [] };
  const doneCol = header.fieldIndex[FIELD.DONE_DATE];
  const lastRow = sheet.getLastRow();
  if (doneCol === undefined || lastRow <= SOURCE_HEADER_ROW) {
    return result;
  }
  const firstDataRow = SOURCE_HEADER_ROW + 1;
  const doneCells = sheet.getRange(firstDataRow, doneCol + 1, lastRow - SOURCE_HEADER_ROW, 1).getDisplayValues();
  let first = -1;
  let last = -1;
  doneCells.forEach(function (cells, i) {
    if (String(cells[0]).trim() !== '') {
      first = first < 0 ? i : first;
      last = i;
    }
  });
  if (first < 0) {
    return result;
  }
  const range = sheet.getRange(firstDataRow + first, 1, last - first + 1, header.width);
  grid.values = range.getValues();
  grid.display = range.getDisplayValues();
  grid.rowOffset = firstDataRow + first - 1;
  for (let r = 0; r < grid.values.length; r++) {
    const record = parseRecord_(grid, r, timeZone);
    // 这一段中间夹着的历史行（完成日期为空）不要
    if (!record.isBlank && String(grid.display[r][doneCol]).trim() !== '') {
      result.rows.push(record);
    }
  }
  result.requirements = result.rows.filter(function (row) { return row.hasName; });
  return result;
}

/**
 * 取数据源的一页，不存在时报错。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} source 数据源表格
 * @param {string} name 页名
 * @return {GoogleAppsScript.Spreadsheet.Sheet} 页
 */
function getSourceSheet_(source, name) {
  assertEnvSheetAllowed_(source.getId());
  const sheet = source.getSheetByName(name);
  if (!sheet) {
    throw new Error(MODEL_ERROR_CODES.SHEET_STRUCTURE + ': ' + MODEL_MESSAGES.SHEET_MISSING + name);
  }
  return sheet;
}

/**
 * Priority 只认数字（R3）：数字单元格或纯数字文字；Ad Hoc 之类的文字、空格返回 null。
 *
 * @param {*} value 单元格原值
 * @return {?number} Priority
 */
function parsePriority_(value) {
  if (typeof value === 'number' && isFinite(value)) {
    return value;
  }
  const text = String(value === undefined || value === null ? '' : value).trim();
  return PRIORITY_TEXT_PATTERN.test(text) ? Number(text) : null;
}

/**
 * 找出一格里所有 OP 号，统一成 OP-数字，去重。找不到就是「无 OP 号」（例如填的是日期）。
 *
 * @param {string} text 单元格显示文字
 * @return {Array<string>} OP 号列表
 */
function extractOpNumbers_(text) {
  const input = String(text || '');
  const pattern = new RegExp(OP_NUMBER_REGEX_SOURCE, 'gi');
  const found = [];
  const seen = new Set();
  let match = pattern.exec(input);
  while (match) {
    const op = OP_NUMBER_PREFIX + match[1];
    if (!seen.has(op)) {
      seen.add(op);
      found.push(op);
    }
    match = pattern.exec(input);
  }
  return found;
}

/**
 * 状态按完整文字归一（R2）：去空格、忽略大小写后查表，查不到的原样保留、类别记为 UNKNOWN。
 *
 * @param {string} text 状态文字
 * @return {{text: string, kind: string}} 原文和类别
 */
function normalizeStatus_(text) {
  const original = String(text || '').trim();
  if (!original) {
    return { text: '', kind: STATUS_KIND.NONE };
  }
  const key = original.replace(/\s+/g, '').toLowerCase();
  return { text: original, kind: STATUS_TEXT_TO_KIND[key] || STATUS_KIND.UNKNOWN };
}

/**
 * 读一个日期格（R14）：日期值按表格时区格式化成 yyyy-MM-dd；文字按 M/d/yyyy、yyyy/M/d 解析；
 * 解析不了（例如 ASAP、9/18/20226）记为无法识别。
 *
 * @param {*} value 单元格原值
 * @param {string} text 单元格显示文字
 * @param {string} timeZone 表格时区
 * @return {{iso: string, text: string, valid: boolean}} 纯日期、原文、是否识别
 */
function readDateCell_(value, text, timeZone) {
  if (value instanceof Date) {
    return { iso: Utilities.formatDate(value, timeZone, ISO_DATE_FORMAT), text: text, valid: true };
  }
  if (!text) {
    return { iso: '', text: '', valid: true };
  }
  const iso = parseDateText_(text);
  return { iso: iso, text: text, valid: iso !== '' };
}

/**
 * 把日期文字解析成 yyyy-MM-dd，年份不在合理范围或日期不存在时返回空串。
 *
 * @param {string} text 日期文字
 * @return {string} 纯日期或空串
 */
function parseDateText_(text) {
  const trimmed = String(text).trim();
  let parts = null;
  let match = DATE_PATTERN_MDY.exec(trimmed);
  if (match) {
    parts = { y: Number(match[3]), m: Number(match[1]), d: Number(match[2]) };
  } else {
    match = DATE_PATTERN_YMD.exec(trimmed);
    if (match) {
      parts = { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
    }
  }
  if (!parts || parts.y < VALID_YEAR_RANGE.MIN || parts.y > VALID_YEAR_RANGE.MAX) {
    return '';
  }
  // 用 UTC 日历校验月和日（例如 2/30 不存在），不受时区影响
  const check = new Date(Date.UTC(parts.y, parts.m - 1, parts.d));
  if (check.getUTCMonth() !== parts.m - 1 || check.getUTCDate() !== parts.d) {
    return '';
  }
  return Utilities.formatDate(check, 'UTC', ISO_DATE_FORMAT);
}

/**
 * 按编号定位 OP List 的一行（§11、R6）：找到多行就报「编号重复」，不猜是哪一行；
 * 找不到或那一行没有 Project Name 就报找不到。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {string|number} number 编号
 * @return {Object} 行记录
 */
function findRowByNumber_(model, number) {
  const target = String(number === undefined || number === null ? '' : number).trim();
  const matches = model.rows.filter(function (row) { return row.number === target; });
  if (matches.length > 1) {
    throw new Error(MODEL_ERROR_CODES.DUPLICATE_NUMBER + ': ' + MODEL_MESSAGES.DUPLICATE_NUMBER + '（' + target + '）');
  }
  if (!matches.length || !matches[0].hasName) {
    throw new Error(MODEL_ERROR_CODES.NOT_FOUND + ': ' + MODEL_MESSAGES.NOT_FOUND + target);
  }
  return matches[0];
}

/**
 * 一组行里的最大编号，没有编号时为 0。
 *
 * @param {Array<Object>} rows 行记录
 * @return {number} 最大编号
 */
function maxNumber_(rows) {
  return rows.reduce(function (max, row) {
    return row.number ? Math.max(max, Number(row.number)) : max;
  }, 0);
}

/**
 * 中国时间的今天（R14、D19）。
 *
 * @return {string} yyyy-MM-dd
 */
function todayChinaIso_() {
  return Utilities.formatDate(new Date(), CHINA_TIME_ZONE, ISO_DATE_FORMAT);
}

/**
 * 纯日期 → 表格时区当天 0 点的 Date，写进表格后显示的就是这一天，不会差一天（R14）。
 *
 * @param {string} iso yyyy-MM-dd
 * @param {string} timeZone 表格时区
 * @return {Date} 日期
 */
function isoToSheetDate_(iso, timeZone) {
  return Utilities.parseDate(iso, timeZone, ISO_DATE_FORMAT);
}

/**
 * 收集 OP List 需求的数据问题（R9，风险清单最后一组）。
 * noOpNumber = OP No. 有内容但找不到 OP 号（例如填了日期）；emptyOpNumber = OP No. 为空（新增区常见）。
 * 两类在看板上都显示「无 OP 号」，这里分开列出便于核对。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {Array<Object>} people readConfigPeople_ 的结果
 * @return {Object} 各类数据问题
 */
function collectDataIssues_(model, people) {
  const lookup = buildPersonLookup_(people);
  const issues = {
    noOpNumber: [],
    emptyOpNumber: [],
    duplicateOpNumbers: {},
    duplicateNumbers: {},
    unknownPersons: [],
    sameNameDefaults: [],
    badDates: [],
    textPriorities: []
  };
  const opToNumbers = {};
  const numberToRows = {};
  model.rows.forEach(function (row) {
    if (row.number) {
      numberToRows[row.number] = (numberToRows[row.number] || []).concat([row.rowNumber]);
    }
  });
  model.requirements.forEach(function (row) {
    const ref = { number: row.number, row: row.rowNumber };
    if (!row.opNumbers.length) {
      (row.opRaw ? issues.noOpNumber : issues.emptyOpNumber).push(Object.assign({ raw: row.opRaw }, ref));
    }
    row.opNumbers.forEach(function (op) {
      opToNumbers[op] = (opToNumbers[op] || []).concat([row.number || String(row.rowNumber)]);
    });
    if (row.priority === null && row.priorityText) {
      issues.textPriorities.push(Object.assign({ text: row.priorityText }, ref));
    }
    collectPersonIssues_(row, lookup, issues, ref);
    Object.keys(row.dates).forEach(function (key) {
      if (!row.dates[key].valid) {
        issues.badDates.push(Object.assign({ field: FIELD_LABELS[key], text: row.dates[key].text }, ref));
      }
    });
  });
  keepRepeated_(opToNumbers, issues.duplicateOpNumbers);
  keepRepeated_(numberToRows, issues.duplicateNumbers);
  return issues;
}

/**
 * 检查一条需求的 Project Owner 和 Tech Owner（R8），认不出的、同名默认的分别记下。
 *
 * @param {Object} row 行记录
 * @param {Object<string, Array<Object>>} lookup buildPersonLookup_ 的结果
 * @param {Object} issues collectDataIssues_ 的结果对象（就地追加）
 * @param {{number: string, row: number}} ref 编号和行号
 * @return {void}
 */
function collectPersonIssues_(row, lookup, issues, ref) {
  const fields = [[FIELD.OWNER, row.owner], [FIELD.TECH_OWNER, row.techOwner]];
  fields.forEach(function (pair) {
    splitPersonNames_(pair[1]).forEach(function (name) {
      const matched = matchPersonName_(name, lookup);
      const item = Object.assign({ field: FIELD_LABELS[pair[0]], name: name }, ref);
      // Tech Owner 写分组名（例如「全组」）是合法写法，不算无法识别的人名（R27）；Project Owner 不认组名
      if (!matched.person && pair[0] === FIELD.TECH_OWNER && matchGroupName_(name, lookup)) {
        return;
      }
      if (!matched.person) {
        issues.unknownPersons.push(item);
      } else if (matched.sameNameDefault) {
        issues.sameNameDefaults.push(Object.assign({ resolvedTo: matched.person.fullName || matched.person.name }, item));
      }
    });
  });
}

/**
 * 只保留出现两次及以上的 key。
 *
 * @param {Object<string, Array<*>>} source key 到出现位置
 * @param {Object<string, Array<*>>} target 写入重复项
 * @return {void}
 */
function keepRepeated_(source, target) {
  Object.keys(source).forEach(function (key) {
    if (source[key].length > 1) {
      target[key] = source[key];
    }
  });
}

/**
 * 某分区里最后一条有 Project Name 的行号；分区里没有需求时返回标题行。
 * 新增区移入、移回 Developing 都插到它下面，没有名称的行（例如 357）留在区尾。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {string} sectionKey 分区 key
 * @return {number} 行号
 */
function lastNamedRowOfSection_(model, sectionKey) {
  return model.requirements.reduce(function (last, row) {
    return row.section === sectionKey ? Math.max(last, row.rowNumber) : last;
  }, model.sections[sectionKey].titleRow);
}

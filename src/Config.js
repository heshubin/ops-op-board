/**
 * 配置页读取与访问者身份识别，以及辅助表格各页按表头名读取（readAuxTable_）。
 * 人员表和参数块都按表头名定位；身份按邮箱 @ 前部分匹配配置页，只认两个域名（R7、R8）。
 *
 * @author William.He
 * @date 2026-11-30
 */

/**
 * 读配置页的人员表。没有邮箱的行跳过。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet=} aux 已打开的辅助表格，不传时自己打开
 * @return {Array<Object>} 人员列表：name、fullName、email、role、inCapacity、daysPerWeek、note、groups
 */
function readConfigPeople_(aux) {
  const values = getConfigValues_(aux);
  const headerRow = values[CONFIG_HEADER_ROW - 1] || [];
  const col = buildHeaderIndex_(headerRow);
  const emailCol = col[CONFIG_HEADERS.EMAIL];
  if (emailCol === undefined) {
    return [];
  }
  const people = [];
  for (let r = CONFIG_HEADER_ROW; r < values.length; r++) {
    const row = values[r];
    const email = String(row[emailCol] || '').trim().toLowerCase();
    if (!email) {
      continue;
    }
    people.push({
      name: cellText_(row, col[CONFIG_HEADERS.NAME]),
      fullName: cellText_(row, col[CONFIG_HEADERS.FULL_NAME]),
      email: email,
      role: cellText_(row, col[CONFIG_HEADERS.ROLE]),
      inCapacity: cellText_(row, col[CONFIG_HEADERS.IN_CAPACITY]).toUpperCase() === CAPACITY_YES,
      daysPerWeek: Number(row[col[CONFIG_HEADERS.DAYS_PER_WEEK]]) || 0,
      note: cellText_(row, col[CONFIG_HEADERS.NOTE]),
      // 分组列（D25）：没有这一列时为空数组
      groups: splitGroupNames_(cellText_(row, col[CONFIG_GROUP_HEADER]))
    });
  }
  return people;
}

/**
 * 读配置页的参数块：「参数名」列往下每行一个参数，值在右边一列。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet=} aux 已打开的辅助表格，不传时自己打开
 * @return {Object<string, *>} 参数名到值的映射
 */
function readConfigParams_(aux) {
  const values = getConfigValues_(aux);
  const headerRow = values[CONFIG_HEADER_ROW - 1] || [];
  const nameCol = buildHeaderIndex_(headerRow)[CONFIG_PARAM_HEADER];
  const params = {};
  if (nameCol === undefined) {
    return params;
  }
  for (let r = CONFIG_HEADER_ROW; r < values.length; r++) {
    const key = cellText_(values[r], nameCol);
    if (key) {
      params[key] = values[r][nameCol + CONFIG_PARAM_VALUE_OFFSET];
    }
  }
  return params;
}

/**
 * 按访问者邮箱识别身份（R7、R8）：
 * 域名不在白名单 → 无权限；@ 前部分匹配配置页 → 配置页角色；域内但不在配置页 → 只读。
 *
 * @param {string} email 访问者邮箱
 * @param {Array<Object>=} people 已读出的人员表，不传时自己读
 * @return {Object} 身份：email、name（全名）、shortName（姓名）、role、inConfig
 */
function resolveIdentity_(email, people) {
  const normalized = String(email || '').trim().toLowerCase();
  const identity = { email: normalized, name: '', shortName: '', role: ROLES.NONE, inConfig: false };
  const parts = splitEmail_(normalized);
  if (!parts || ALLOWED_EMAIL_DOMAINS.indexOf(parts.domain) < 0) {
    return identity;
  }
  const list = people || readConfigPeople_();
  // 只比 @ 前部分：perry.wang@yami.com 和 perry.wang@yamibuy.com 是同一个人；其他域名在上面已经拦掉
  const matched = list.find(function (p) {
    const pp = splitEmail_(p.email);
    return pp && pp.local === parts.local;
  });
  if (!matched) {
    identity.role = ROLES.READONLY;
    return identity;
  }
  identity.name = matched.fullName || matched.name;
  identity.shortName = matched.name;
  identity.role = matched.role;
  identity.inConfig = true;
  return identity;
}

/**
 * 拆分邮箱。格式不对时返回 null。
 *
 * @param {string} email 已转小写的邮箱
 * @return {?{local: string, domain: string}} @ 前部分和域名
 */
function splitEmail_(email) {
  const at = email.lastIndexOf(EMAIL_SEPARATOR);
  if (at <= 0 || at === email.length - 1) {
    return null;
  }
  return { local: email.substring(0, at), domain: email.substring(at + 1) };
}

/**
 * 写配置页参数块里一个参数的值（例如编号计数器）。参数名不存在时报错，不自己新建。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 已打开的辅助表格
 * @param {string} paramName 参数名
 * @param {*} value 新值
 * @return {void}
 */
function writeConfigParam_(aux, paramName, value) {
  const sheet = aux.getSheetByName(AUX_SHEETS.CONFIG);
  const values = getConfigValues_(aux);
  const nameCol = buildHeaderIndex_(values[CONFIG_HEADER_ROW - 1] || [])[CONFIG_PARAM_HEADER];
  if (nameCol === undefined) {
    throw new Error(MODEL_ERROR_CODES.SHEET_STRUCTURE + ': ' + MODEL_MESSAGES.HEADER_MISSING + CONFIG_PARAM_HEADER);
  }
  for (let r = CONFIG_HEADER_ROW; r < values.length; r++) {
    if (cellText_(values[r], nameCol) === paramName) {
      // 行列从 1 开始：r 是下标，值在「参数名」右边一列
      sheet.getRange(r + 1, nameCol + 1 + CONFIG_PARAM_VALUE_OFFSET).setValue(value);
      CONFIG_VALUES_CACHE_.values = null;
      return;
    }
  }
  throw new Error(MODEL_ERROR_CODES.SHEET_STRUCTURE + ': ' + MODEL_MESSAGES.HEADER_MISSING + paramName);
}

/**
 * 建人名索引（R8）：名、全名、邮箱前缀，以及全名的第一个词、邮箱前缀点号前的部分都认，忽略大小写。
 * 配置页里 Chris Li、Chris Peng 的「姓名」写的是全名，只写「Chris」要靠第一个词才能匹配到。
 *
 * @param {Array<Object>} people readConfigPeople_ 的结果
 * @return {Object<string, Array<Object>>} 小写人名到人员列表（同名时有多人）
 */
function buildPersonLookup_(people) {
  const lookup = {};
  people.forEach(function (person) {
    const local = (splitEmail_(person.email) || { local: '' }).local;
    const keys = [
      person.name,
      person.fullName,
      local,
      String(person.fullName || '').split(PERSON_WORD_SEPARATOR)[0],
      local.split(EMAIL_LOCAL_WORD_SEPARATOR)[0]
    ];
    const seen = new Set();
    keys.forEach(function (key) {
      const normalized = String(key || '').trim().toLowerCase();
      if (!normalized || seen.has(normalized)) {
        return;
      }
      seen.add(normalized);
      lookup[normalized] = lookup[normalized] || [];
      lookup[normalized].push(person);
    });
  });
  // 组名（D25）用 group: 前缀的键放进同一个索引，Tech Owner 写组名时由 matchGroupName_ 识别
  addGroupEntries_(lookup, people);
  return lookup;
}

/**
 * 按配置页识别一个人名（R8）。同名多人时默认取技术角色，并标记「同名默认」，列进数据问题。
 *
 * @param {string} rawName 表格里的人名（一个人）
 * @param {Object<string, Array<Object>>} lookup buildPersonLookup_ 的结果
 * @return {{raw: string, person: ?Object, sameNameDefault: boolean}} 识别结果，认不出时 person 为 null
 */
function matchPersonName_(rawName, lookup) {
  const raw = String(rawName || '').trim();
  const candidates = lookup[raw.toLowerCase()] || [];
  if (candidates.length <= 1) {
    return { raw: raw, person: candidates[0] || null, sameNameDefault: false };
  }
  const preferred = candidates.filter(function (p) { return p.role === SAME_NAME_DEFAULT_ROLE; });
  return { raw: raw, person: preferred[0] || candidates[0], sameNameDefault: true };
}

/**
 * 把一格里的多个人名按 / 拆开，去首尾空格，丢掉空的。
 *
 * @param {string} text 单元格文字
 * @return {Array<string>} 人名列表
 */
function splitPersonNames_(text) {
  return String(text || '').split(PERSON_SEPARATOR)
    .map(function (name) { return name.trim(); })
    .filter(function (name) { return name; });
}

/**
 * 读配置页全部值。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet=} aux 已打开的辅助表格
 * @return {Array<Array<*>>} 配置页的二维值
 */
function getConfigValues_(aux) {
  const book = aux || openAux_();
  // 同一次执行里人员表和参数块共用一次读取（体验升级第 2 项）；writeConfigParam_ 写入后清掉
  if (CONFIG_VALUES_CACHE_.book === book && CONFIG_VALUES_CACHE_.values) {
    return CONFIG_VALUES_CACHE_.values;
  }
  const sheet = book.getSheetByName(AUX_SHEETS.CONFIG);
  if (!sheet) {
    throw new Error(MESSAGES.AUX_SHEET_MISSING + AUX_SHEETS.CONFIG);
  }
  CONFIG_VALUES_CACHE_.book = book;
  CONFIG_VALUES_CACHE_.values = sheet.getDataRange().getValues();
  return CONFIG_VALUES_CACHE_.values;
}

/** 本次执行里读过的配置页：哪个表格对象、读到的值 */
const CONFIG_VALUES_CACHE_ = { book: null, values: null };

/**
 * 读辅助表格的一页（排期明细、例会基线、变更日志）：第 1 行是表头，按表头名定位列。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 已打开的辅助表格
 * @param {string} sheetName 页名
 * @return {Object} sheet、col（表头到列下标）、values、display（都不含表头行）、timeZone
 */
function readAuxTable_(aux, sheetName) {
  const sheet = aux.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error(MESSAGES.AUX_SHEET_MISSING + sheetName);
  }
  const lastRow = Math.max(sheet.getLastRow(), CONFIG_HEADER_ROW);
  const range = sheet.getRange(1, 1, lastRow, Math.max(sheet.getLastColumn(), 1));
  const values = range.getValues();
  const display = range.getDisplayValues();
  return {
    sheet: sheet,
    col: buildHeaderIndex_(values[CONFIG_HEADER_ROW - 1]),
    values: values.slice(CONFIG_HEADER_ROW),
    display: display.slice(CONFIG_HEADER_ROW),
    timeZone: aux.getSpreadsheetTimeZone()
  };
}

/**
 * 表头文字（去换行、合并空格）到列下标的映射。
 *
 * @param {Array<*>} headerRow 表头行
 * @return {Object<string, number>} 表头到列下标（从 0 开始）
 */
function buildHeaderIndex_(headerRow) {
  const index = {};
  headerRow.forEach(function (cell, i) {
    const key = String(cell || '').replace(/\s+/g, ' ').trim();
    if (key && index[key] === undefined) {
      index[key] = i;
    }
  });
  return index;
}

/**
 * 取一格的文字，去首尾空格。列不存在时返回空字符串。
 *
 * @param {Array<*>} row 行数据
 * @param {number|undefined} colIndex 列下标
 * @return {string} 单元格文字
 */
function cellText_(row, colIndex) {
  if (colIndex === undefined) {
    return '';
  }
  return String(row[colIndex] === undefined || row[colIndex] === null ? '' : row[colIndex]).trim();
}

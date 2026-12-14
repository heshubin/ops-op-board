/**
 * 人员与权限（D26、R28）：管理员在「设置 → 人员与权限」里增删人员，改全名、邮箱、角色、计入产能、默认每周天数、分组，
 * 写进辅助表格「配置」页的人员表（A–H 列，参数块不动），记变更日志。
 * 防护以服务端为准：至少一个管理员；不能删除自己、不能把自己改成非管理员、不能改自己邮箱 @ 前的部分；
 * 邮箱只接受 @yamibuy.com、@yami.com，@ 前部分全表唯一；姓名必填、唯一，已有人员的姓名不能改；
 * 带打开时的人员表版本号保存，配置页已被他人改过就拒绝并给出最新内容。
 *
 * @author William.He
 * @date 2026-12-08
 */

/**
 * 保存人员表。
 *
 * @param {{rows: Array<Object>, version: string}} payload 前端的整张人员表（已有人员带 origName）和打开时的版本号
 * @return {Object} {ok, data: {people, peopleVersion, groups, changed}} 或 {ok: false, error}
 */
function apiSavePeople(payload) {
  return runApi_('apiSavePeople', function (visitor) {
    requireAction_(visitor, ACTIONS.EDIT_CONFIG);
    return withScriptLock_(function () {
      return savePeopleLocked_(visitor, payload && typeof payload === 'object' ? payload : {});
    });
  });
}

/**
 * 在脚本锁里保存：读人员表 → 版本号对照 → 逐行整理校验 → 全表防护 → 比出差异 → 写 → 日志。
 *
 * @param {Object} visitor 访问者（写接口现读配置页识别，R22）
 * @param {{rows: Array<Object>, version: string}} payload 前端内容
 * @return {Object} 最新的人员表、版本号、分组和改动条数
 */
function savePeopleLocked_(visitor, payload) {
  const aux = openAux_();
  const table = readPeopleTable_(aux);
  if (String(payload.version || '') !== table.version) {
    throw peopleConflictError_(table);
  }
  const list = normalizePeopleRows_(payload.rows, table);
  validatePeopleInvariants_(visitor, list, table);
  const diff = diffPeople_(table.rows, list);
  if (!diff.count) {
    return Object.assign(peoplePayload_(table), { changed: 0 });
  }
  writePeopleTable_(aux, table, list);
  const opts = runOpts_(LOG_SOURCES.BOARD, visitor.email);
  appendChangeLog_(aux, peopleLogEntries_(opts, diff));
  return Object.assign(peoplePayload_(readPeopleTable_(aux)), { changed: diff.count });
}

/**
 * 读配置页人员表（按表头名定位列）。有姓名或邮箱的行都算人员行。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @return {Object} cols（各列下标）、groupHeaderMissing、rows、lastRow（最后一个人员行的行号）、version、values
 */
function readPeopleTable_(aux) {
  const values = getConfigValues_(aux);
  const header = values[CONFIG_HEADER_ROW - 1] || [];
  const cols = peopleColumns_(header);
  const rows = [];
  let lastRow = CONFIG_HEADER_ROW;
  for (let r = CONFIG_HEADER_ROW; r < values.length; r++) {
    const row = values[r];
    const name = cellText_(row, cols.NAME);
    const email = cellText_(row, cols.EMAIL).toLowerCase();
    if (!name && !email) {
      continue;
    }
    lastRow = r + 1;
    rows.push({
      name: name,
      fullName: cellText_(row, cols.FULL_NAME),
      email: email,
      role: cellText_(row, cols.ROLE),
      inCapacity: cellText_(row, cols.IN_CAPACITY).toUpperCase() === CAPACITY_YES,
      daysPerWeek: Number(row[cols.DAYS_PER_WEEK]) || 0,
      note: cellText_(row, cols.NOTE),
      groups: cols.groupHeaderMissing ? [] : splitGroupNames_(cellText_(row, cols[PEOPLE_GROUPS_KEY]))
    });
  }
  return { cols: cols, groupHeaderMissing: cols.groupHeaderMissing, rows: rows, lastRow: lastRow,
    version: peopleVersion_(rows), values: values };
}

/**
 * 人员表各列的下标。缺必需表头时报表结构错误；没有「分组」表头时用「备注」右边一列（H 列），写入时补表头。
 *
 * @param {Array<*>} header 配置页第 1 行
 * @return {Object} NAME、FULL_NAME、EMAIL、ROLE、IN_CAPACITY、DAYS_PER_WEEK、NOTE、GROUPS、groupHeaderMissing、paramCol
 */
function peopleColumns_(header) {
  const index = buildHeaderIndex_(header);
  const cols = {};
  Object.keys(CONFIG_HEADERS).forEach(function (key) {
    if (index[CONFIG_HEADERS[key]] === undefined) {
      throw new Error(MODEL_ERROR_CODES.SHEET_STRUCTURE + ': ' + MODEL_MESSAGES.HEADER_MISSING + CONFIG_HEADERS[key]);
    }
    cols[key] = index[CONFIG_HEADERS[key]];
  });
  cols.groupHeaderMissing = index[CONFIG_GROUP_HEADER] === undefined;
  // 没有「分组」表头时用「备注」右边一列（H 列）
  cols[PEOPLE_GROUPS_KEY] = cols.groupHeaderMissing ? cols.NOTE + 1 : index[CONFIG_GROUP_HEADER];
  cols.paramCol = index[CONFIG_PARAM_HEADER];
  return cols;
}

/**
 * 人员表版本号：人员行内容的摘要（同 scheduleVersion_ 的写法）。
 *
 * @param {Array<Object>} rows readPeopleTable_ 的人员行
 * @return {string} 版本号
 */
function peopleVersion_(rows) {
  const text = rows.map(function (p) {
    return [p.name, p.fullName, p.email, p.role, p.inCapacity ? CAPACITY_YES : CAPACITY_NO, p.daysPerWeek, p.note,
      p.groups.join(GROUP_SEPARATOR)].join(PEOPLE_VERSION_SEPARATORS.FIELD);
  }).join(PEOPLE_VERSION_SEPARATORS.ROW);
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, text, Utilities.Charset.UTF_8);
  return digest.map(function (byte) {
    return (byte < 0 ? byte + DIGEST_BYTE_RANGE : byte).toString(HEX_RADIX).padStart(HEX_BYTE_WIDTH, '0');
  }).join('').slice(0, SCHEDULE_VERSION_LENGTH);
}

/**
 * 给前端的人员表内容（设置弹窗、保存后的返回、冲突时的最新内容）。
 *
 * @param {Object} table readPeopleTable_ 的结果
 * @return {{people: Array<Object>, peopleVersion: string, groups: Array<Object>}} 内容
 */
function peoplePayload_(table) {
  return {
    people: table.rows.map(function (p) {
      return { name: p.name, fullName: p.fullName, email: p.email, role: p.role, inCapacity: p.inCapacity,
        daysPerWeek: p.daysPerWeek, note: p.note, groups: p.groups.join(GROUP_SEPARATOR) };
    }),
    peopleVersion: table.version,
    groups: groupsPayload_(table.rows)
  };
}

/**
 * 配置页已被他人修改：CONFLICT 错误带上最新的人员表（前端换成最新内容）。
 *
 * @param {Object} table readPeopleTable_ 的结果
 * @return {Error} 带 latest 的错误
 */
function peopleConflictError_(table) {
  const error = new Error(WRITE_ERROR_CODES.CONFLICT + ': ' + PEOPLE_MESSAGES.CONFLICT);
  error.latest = Object.assign({ scope: CONFIG_CONFLICT_SCOPE }, peoplePayload_(table));
  return error;
}

/**
 * 整理并逐行校验前端传来的人员表，再查姓名、邮箱前缀是否重复。
 *
 * @param {*} input 前端的行
 * @param {Object} table readPeopleTable_ 的结果
 * @return {Array<Object>} 整理后的人员行（按前端顺序）
 */
function normalizePeopleRows_(input, table) {
  if (!Array.isArray(input) || !input.length) {
    throw invalidError_(PEOPLE_MESSAGES.ROWS_REQUIRED);
  }
  if (input.length > PEOPLE_LIMITS.MAX_ROWS) {
    throw invalidError_(PEOPLE_MESSAGES.ROWS_TOO_MANY);
  }
  const existing = {};
  table.rows.forEach(function (p) { existing[p.name.toLowerCase()] = p; });
  const list = input.map(function (raw) { return normalizePersonRow_(raw, existing); });
  const names = new Set();
  const locals = new Set();
  list.forEach(function (p) {
    const nameKey = p.name.toLowerCase();
    const local = splitEmail_(p.email).local;
    if (names.has(nameKey)) {
      throw invalidError_(PEOPLE_MESSAGES.NAME_DUPLICATE + p.name);
    }
    if (locals.has(local)) {
      throw invalidError_(PEOPLE_MESSAGES.EMAIL_DUPLICATE + p.email);
    }
    names.add(nameKey);
    locals.add(local);
  });
  return list;
}

/**
 * 整理一行：姓名必填且已有人员不能改名，邮箱格式和域名，角色，计入产能，默认每周天数，分组。备注沿用表格里的。
 *
 * @param {*} raw 前端的一行
 * @param {Object<string, Object>} existing 小写姓名 → 表格里现在的人员行
 * @return {Object} 整理后的人员行（isNew 表示新增）
 */
function normalizePersonRow_(raw, existing) {
  const row = raw && typeof raw === 'object' ? raw : {};
  const origName = plainText_(row.origName);
  const name = plainText_(row.name);
  const fullName = plainText_(row.fullName);
  if (!name) {
    throw invalidError_(PEOPLE_MESSAGES.NAME_REQUIRED);
  }
  if (name.length > PEOPLE_LIMITS.NAME_LENGTH || fullName.length > PEOPLE_LIMITS.NAME_LENGTH) {
    throw invalidError_(PEOPLE_MESSAGES.NAME_TOO_LONG + name);
  }
  const old = origName ? existing[origName.toLowerCase()] : null;
  if (origName && !old) {
    throw invalidError_(PEOPLE_MESSAGES.ROW_UNKNOWN + origName);
  }
  if (old && old.name !== name) {
    throw invalidError_(PEOPLE_MESSAGES.NAME_LOCKED + old.name);
  }
  const email = plainText_(row.email).toLowerCase();
  const parts = splitEmail_(email);
  if (!PEOPLE_EMAIL_PATTERN.test(email) || !parts || ALLOWED_EMAIL_DOMAINS.indexOf(parts.domain) < 0) {
    throw invalidError_(PEOPLE_MESSAGES.EMAIL_INVALID + email);
  }
  const role = plainText_(row.role);
  if (peopleRoleOptions_().indexOf(role) < 0) {
    throw invalidError_(PEOPLE_MESSAGES.ROLE_INVALID + role);
  }
  const daysText = plainText_(row.daysPerWeek);
  const days = Number(daysText);
  if (!daysText || !isFinite(days) || days < PEOPLE_LIMITS.DAYS_MIN || days > PEOPLE_LIMITS.DAYS_MAX) {
    throw invalidError_(PEOPLE_MESSAGES.DAYS_INVALID + name);
  }
  const groups = splitGroupNames_(row.groups);
  groups.forEach(function (group) {
    if (group.length > PEOPLE_LIMITS.GROUP_LENGTH) {
      throw invalidError_(PEOPLE_MESSAGES.GROUP_TOO_LONG + group);
    }
  });
  return { name: name, fullName: fullName, email: email, role: role, inCapacity: row.inCapacity === true,
    daysPerWeek: days, note: old ? old.note : '', groups: groups, isNew: !old };
}

/**
 * 全表防护（R28）：至少一个管理员；访问者自己不能被删除、降级、改邮箱前缀；组名不能和人名相同，组员必须是技术或管理员。
 *
 * @param {Object} visitor 访问者
 * @param {Array<Object>} list 整理后的人员行
 * @param {Object} table readPeopleTable_ 的结果
 * @return {void}
 */
function validatePeopleInvariants_(visitor, list, table) {
  const visitorParts = splitEmail_(visitor.email) || { local: '' };
  const self = table.rows.find(function (p) { return (splitEmail_(p.email) || {}).local === visitorParts.local; });
  // 自身检查放在「至少一个管理员」之前：只剩一个管理员时删自己/降级自己，提示的应该是「不能删除自己」这一类（R1-3）
  if (self) {
    const after = list.find(function (p) { return !p.isNew && p.name === self.name; });
    if (!after) {
      throw invalidError_(PEOPLE_MESSAGES.SELF_REMOVED);
    }
    if (after.role !== ROLES.ADMIN) {
      throw invalidError_(PEOPLE_MESSAGES.SELF_DEMOTED);
    }
    if (splitEmail_(after.email).local !== visitorParts.local) {
      throw invalidError_(PEOPLE_MESSAGES.SELF_EMAIL);
    }
  }
  if (!list.some(function (p) { return p.role === ROLES.ADMIN; })) {
    throw invalidError_(PEOPLE_MESSAGES.NEED_ADMIN);
  }
  validatePeopleGroups_(list);
}

/**
 * 分组的检查（R27）：组名不能和任何人的姓名、全名、邮箱前缀、全名第一个词、邮箱前缀点前部分相同；
 * 填了分组的人必须是技术或管理员角色。
 *
 * @param {Array<Object>} list 整理后的人员行
 * @return {void}
 */
function validatePeopleGroups_(list) {
  const personKeys = buildPersonLookup_(list.map(function (p) { return Object.assign({}, p, { groups: [] }); }));
  const roles = groupMemberRoles_();
  list.forEach(function (p) {
    p.groups.forEach(function (group) {
      if (personKeys[group.toLowerCase()]) {
        throw invalidError_(PEOPLE_MESSAGES.GROUP_IS_PERSON + group);
      }
    });
    if (p.groups.length && roles.indexOf(p.role) < 0) {
      throw invalidError_(PEOPLE_MESSAGES.GROUP_ROLE + p.name);
    }
  });
}

/**
 * 比较改前改后：新增、删除、逐字段修改。
 *
 * @param {Array<Object>} before 表格里现在的人员行
 * @param {Array<Object>} after 整理后的人员行
 * @return {{added: Array<Object>, removed: Array<Object>, changed: Array<Object>, count: number}} 差异
 */
function diffPeople_(before, after) {
  const afterByName = {};
  after.forEach(function (p) {
    if (!p.isNew) {
      afterByName[p.name] = p;
    }
  });
  const removed = before.filter(function (p) { return !afterByName[p.name]; });
  const added = after.filter(function (p) { return p.isNew; });
  const changed = [];
  before.forEach(function (old) {
    const now = afterByName[old.name];
    if (!now) {
      return;
    }
    personFieldTexts_(old).forEach(function (pair, i) {
      const next = personFieldTexts_(now)[i];
      if (pair.text !== next.text) {
        changed.push({ name: old.name, label: pair.label, old: pair.text, now: next.text });
      }
    });
  });
  return { added: added, removed: removed, changed: changed, count: added.length + removed.length + changed.length };
}

/**
 * 一个人可修改字段的显示文字（比较和日志用）。
 *
 * @param {Object} p 人员行
 * @return {Array<{label: string, text: string}>} 字段
 */
function personFieldTexts_(p) {
  return [
    { label: CONFIG_HEADERS.FULL_NAME, text: p.fullName },
    { label: CONFIG_HEADERS.EMAIL, text: p.email },
    { label: CONFIG_HEADERS.ROLE, text: p.role },
    { label: CONFIG_HEADERS.IN_CAPACITY, text: p.inCapacity ? CAPACITY_YES : CAPACITY_NO },
    { label: CONFIG_HEADERS.DAYS_PER_WEEK, text: String(p.daysPerWeek) },
    { label: CONFIG_GROUP_HEADER, text: p.groups.join(GROUP_SEPARATOR) }
  ];
}

/**
 * 写人员表：从第 2 行起按新顺序整块写人员列（A–H），原来的行比现在多时多出来的清空；参数块等其他列保持原值。
 * 没有「分组」表头时补在「备注」右边一列（H1），那一格不空就报表结构错误。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @param {Object} table readPeopleTable_ 的结果
 * @param {Array<Object>} list 整理后的人员行
 * @return {void}
 */
function writePeopleTable_(aux, table, list) {
  const sheet = aux.getSheetByName(AUX_SHEETS.CONFIG);
  const cols = table.cols;
  const header = table.values[CONFIG_HEADER_ROW - 1] || [];
  const groupCol = cols[PEOPLE_GROUPS_KEY];
  if (cols.groupHeaderMissing) {
    if (groupCol === cols.paramCol || cellText_(header, groupCol)) {
      throw new Error(MODEL_ERROR_CODES.SHEET_STRUCTURE + ': ' + PEOPLE_MESSAGES.HEADER_TAKEN);
    }
    sheet.getRange(CONFIG_HEADER_ROW, groupCol + 1).setValue(CONFIG_GROUP_HEADER);
  }
  const keys = Object.keys(CONFIG_HEADERS).concat([PEOPLE_GROUPS_KEY]);
  const first = Math.min.apply(null, keys.map(function (k) { return cols[k]; }));
  const last = Math.max.apply(null, keys.map(function (k) { return cols[k]; }));
  const rowCount = Math.max(table.lastRow - CONFIG_HEADER_ROW, list.length);
  const block = [];
  for (let i = 0; i < rowCount; i++) {
    const original = table.values[CONFIG_HEADER_ROW + i] || [];
    // 人员列以外、夹在中间的列保持原值（参数块在 I:J，不在这一段里）
    const out = [];
    for (let c = first; c <= last; c++) {
      out.push(original[c] === undefined ? '' : original[c]);
    }
    const person = list[i];
    keys.forEach(function (key) { out[cols[key] - first] = person ? personCellValue_(person, key) : ''; });
    block.push(out);
  }
  sheet.getRange(CONFIG_HEADER_ROW + 1, first + 1, rowCount, last - first + 1).setValues(block);
  CONFIG_VALUES_CACHE_.values = null;
}

/**
 * 一个人在某一列要写的值。
 *
 * @param {Object} p 整理后的人员行
 * @param {string} key CONFIG_HEADERS 的 key 或 GROUPS
 * @return {*} 单元格的值
 */
function personCellValue_(p, key) {
  const map = {
    NAME: p.name,
    FULL_NAME: p.fullName,
    EMAIL: p.email,
    ROLE: p.role,
    IN_CAPACITY: p.inCapacity ? CAPACITY_YES : CAPACITY_NO,
    DAYS_PER_WEEK: p.daysPerWeek,
    NOTE: p.note
  };
  map[PEOPLE_GROUPS_KEY] = p.groups.join(GROUP_SEPARATOR);
  return map[key];
}

/**
 * 人员表改动的日志：新增、删除各一条（值写这一行的关键内容），修改每个字段一条。
 *
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @param {Object} diff diffPeople_ 的结果
 * @return {Array<Object>} 日志条目
 */
function peopleLogEntries_(opts, diff) {
  const summary = function (p) {
    return [p.name, p.fullName, p.email, p.role, p.inCapacity ? CAPACITY_YES : CAPACITY_NO, p.daysPerWeek,
      p.groups.join(GROUP_SEPARATOR)].join(PEOPLE_LOG.VALUE_JOINER);
  };
  const logs = [];
  diff.added.forEach(function (p) { logs.push(logEntry_(opts, '', PEOPLE_LOG.ADD, '', summary(p), PEOPLE_LOG.REASON)); });
  diff.removed.forEach(function (p) { logs.push(logEntry_(opts, '', PEOPLE_LOG.REMOVE, summary(p), '', PEOPLE_LOG.REASON)); });
  diff.changed.forEach(function (c) {
    logs.push(logEntry_(opts, '', PEOPLE_LOG.FIELD_PREFIX + c.name + PEOPLE_LOG.FIELD_JOINER + c.label, c.old, c.now,
      PEOPLE_LOG.REASON));
  });
  return logs;
}

/**
 * 写回的支撑函数（§9、§11、Q2）：字段白名单、取值校验、写单元格、冲突错误、新增行位置。
 * 全部以 _ 结尾，google.script.run 调不到（R22）；对外入口在 WriteApi.js。
 *
 * @author William.He
 * @date 2026-12-01
 */

/** 非日期单元格写入前设置的数字格式：常规 */
const GENERAL_NUMBER_FORMAT = 'General';

/**
 * 构造「INVALID: 说明」错误，toApiError_ 会把它转成前端能显示的错误。
 *
 * @param {string} message 说明
 * @return {Error} 错误
 */
function invalidError_(message) {
  return new Error(WRITE_ERROR_CODES.INVALID + ': ' + message);
}

/**
 * 按字段 key 取白名单里的写入规格，不在白名单里就拒绝（前端传 key，不传列名）。
 *
 * @param {string} fieldKey WRITABLE_FIELDS 的 key
 * @return {{field: string, action: string, kind: string}} 规格
 */
function writableField_(fieldKey) {
  const spec = Object.prototype.hasOwnProperty.call(WRITABLE_FIELDS, fieldKey) ? WRITABLE_FIELDS[fieldKey] : null;
  if (!spec) {
    throw invalidError_(WRITE_MESSAGES.FIELD_UNKNOWN + fieldKey);
  }
  return spec;
}

/**
 * 空白合并成一个空格再比较：旧值和表格当前值只差空白时不算冲突。
 *
 * @param {*} value 值
 * @return {string} 规范后的文字
 */
function plainText_(value) {
  return String(value === undefined || value === null ? '' : value).replace(/\s+/g, ' ').trim();
}

/**
 * 限制长度的单行文字：换行换成空格，超过上限报错。
 *
 * @param {*} value 值
 * @param {number} maxLength 上限
 * @return {string} 文字
 */
function limitedText_(value, maxLength) {
  const text = String(value === undefined || value === null ? '' : value).replace(/[\r\n]+/g, ' ').trim();
  if (text.length > maxLength) {
    throw invalidError_(WRITE_MESSAGES.TEXT_TOO_LONG + text.slice(0, WRITE_LIMITS.REASON_LENGTH));
  }
  return text;
}

/**
 * 日期输入：空 → 空串；yyyy-MM-dd（或表格里的 M/d/yyyy）→ 纯日期；其他报错。
 *
 * @param {*} value 值
 * @return {string} yyyy-MM-dd 或空串
 */
function parseDateInput_(value) {
  const text = String(value === undefined || value === null ? '' : value).trim();
  if (!text) {
    return '';
  }
  const iso = parseDateText_(text);
  if (!iso) {
    throw invalidError_(WRITE_MESSAGES.DATE_INVALID + text);
  }
  return iso;
}

/**
 * 纯日期 → 表格里显示的写法 M/d/yyyy（日志和表格一致）。
 *
 * @param {string} iso yyyy-MM-dd
 * @return {string} M/d/yyyy，空串原样返回
 */
function sheetTextOfIso_(iso) {
  if (!iso) {
    return '';
  }
  const parts = iso.split('-');
  return [Number(parts[1]), Number(parts[2]), Number(parts[0])].join(SHEET_DATE_TEXT_SEPARATOR);
}

/**
 * 把一串人名按配置页识别成标准姓名（R8），用 / 连接；认不出的人直接报错，不往表格里写不认识的名字。
 * allowGroups 为 true 时（Tech Owner，D25）分组名原样保留成组名的规范写法；工作日历、排期明细不传，只认具体的人（R27）。
 *
 * @param {string} text 前端传来的人名，可以有多个
 * @param {Object<string, Array<Object>>} lookup buildPersonLookup_ 的结果
 * @param {boolean=} allowGroups 是否接受分组名
 * @return {string} 标准姓名用 / 连接，空输入返回空串
 */
function normalizePersons_(text, lookup, allowGroups) {
  const names = [];
  splitPersonNames_(text).forEach(function (raw) {
    const person = matchPersonName_(raw, lookup).person;
    const group = !person && allowGroups ? matchGroupName_(raw, lookup) : null;
    if (!person && !group) {
      throw invalidError_(WRITE_MESSAGES.PERSON_UNKNOWN + raw);
    }
    const name = person ? person.name : group.name;
    if (names.indexOf(name) < 0) {
      names.push(name);
    }
  });
  return names.join(PERSON_SEPARATOR);
}

/**
 * 看板读到的「旧值」整理成可以和表格当前值比较的写法。
 *
 * @param {{kind: string}} spec 写入规格
 * @param {*} oldValue 前端带来的旧值
 * @return {string} 可比较的旧值
 */
function normalizeOldValue_(spec, oldValue) {
  if (spec.kind === WRITE_KIND.DATE || spec.kind === WRITE_KIND.RELEASE) {
    return parseDateInput_(oldValue);
  }
  if (spec.kind === WRITE_KIND.NUMBER) {
    return normalizeNumberText_(oldValue);
  }
  if (spec.kind === WRITE_KIND.PRIORITY) {
    return normalizePriorityText_(oldValue);
  }
  return plainText_(oldValue);
}

/**
 * 数字字段（人天）比较用的写法：去掉多余 0，保留一位小数；不是数字时原样返回。
 *
 * @param {*} value 值
 * @return {string} 可比较的数字文字
 */
function normalizeNumberText_(value) {
  const text = plainText_(value);
  if (!text) {
    return '';
  }
  const number = Number(text);
  if (!isFinite(number)) {
    return text;
  }
  return String(Math.round(number * DAYS_DECIMAL_FACTOR) / DAYS_DECIMAL_FACTOR);
}

/**
 * 优先级（Priority）比较用的写法：数字去掉多余 0，空值为空串，不是数字时原样返回。
 * 与新增表单一致：允许 1–100 的数字，留空表示不设优先级。
 *
 * @param {*} value 值
 * @return {string} 可比较的优先级文字
 */
function normalizePriorityText_(value) {
  const text = plainText_(value);
  if (!text) {
    return '';
  }
  const number = Number(text);
  return isFinite(number) ? String(number) : text;
}

/**
 * 表格里这个字段现在的值，写法和 normalizeOldValue_ 一致。发布日期取有效 ETA（更新发布时间优先）。
 *
 * @param {Object} record 行记录
 * @param {{field: string, kind: string}} spec 写入规格
 * @return {string} 当前值
 */
function currentFieldValue_(record, spec) {
  if (spec.kind === WRITE_KIND.RELEASE) {
    return effectiveEta_(record);
  }
  if (spec.kind === WRITE_KIND.DATE) {
    return dateIso_(record, spec.field);
  }
  if (spec.kind === WRITE_KIND.NUMBER) {
    return normalizeNumberText_(record.manDays);
  }
  if (spec.kind === WRITE_KIND.PRIORITY) {
    const latest = record.priority === null || record.priority === undefined ? record.priorityText : record.priority;
    return normalizePriorityText_(latest);
  }
  if (spec.kind === WRITE_KIND.NAME) {
    return plainText_(record.name);
  }
  return spec.kind === WRITE_KIND.STATUS ? plainText_(record.status) : plainText_(record.techOwner);
}

/**
 * 校验新值并整理成要写进表格的写法：状态必须在下拉框里，日期必须能识别，负责人必须是配置页里的人。
 *
 * @param {{kind: string}} spec 写入规格
 * @param {*} newValue 前端传来的新值
 * @param {Object<string, Array<Object>>} lookup buildPersonLookup_ 的结果
 * @return {string} 状态文字、纯日期、标准姓名
 */
function parseNewValue_(spec, newValue, lookup) {
  if (spec.kind === WRITE_KIND.STATUS) {
    const status = plainText_(newValue);
    if (STATUS_OPTIONS.indexOf(status) < 0) {
      throw invalidError_(WRITE_MESSAGES.STATUS_UNKNOWN + status);
    }
    return status;
  }
  if (spec.kind === WRITE_KIND.TEXT) {
    // Tech Owner 可以写分组名（D25）
    return normalizePersons_(limitedText_(newValue, WRITE_LIMITS.TEXT_LENGTH), lookup, true);
  }
  if (spec.kind === WRITE_KIND.NAME) {
    const name = limitedText_(newValue, WRITE_LIMITS.TEXT_LENGTH);
    if (!name) {
      throw invalidError_(WRITE_MESSAGES.NAME_REQUIRED);
    }
    return name;
  }
  if (spec.kind === WRITE_KIND.NUMBER) {
    const number = parseBoundedNumber_(newValue, WRITE_LIMITS.MAX_MAN_DAYS, WRITE_MESSAGES.MAN_DAYS_INVALID, 0);
    if (number === null) {
      throw invalidError_(WRITE_MESSAGES.MAN_DAYS_INVALID);
    }
    return String(Math.round(number * DAYS_DECIMAL_FACTOR) / DAYS_DECIMAL_FACTOR);
  }
  if (spec.kind === WRITE_KIND.PRIORITY) {
    const number = parseBoundedNumber_(
      newValue, WRITE_LIMITS.MAX_PRIORITY, WRITE_MESSAGES.PRIORITY_INVALID, WRITE_LIMITS.MIN_PRIORITY
    );
    return number === null ? '' : normalizePriorityText_(number);
  }
  return parseDateInput_(newValue);
}

/**
 * 发布日期写哪一格（Q2）：N（预计发布时间）和 O（更新发布时间）都空时写 N；N 或 O 有值时写 O，N 保留最初的日期。
 * 清空时先清 O（回到最初的 N），O 没有值才清 N。
 *
 * @param {Object} record 行记录
 * @param {string} next 新的纯日期，空串表示清空
 * @return {string} FIELD.ETA 或 FIELD.ETA_UPDATED
 */
function releaseColumnKey_(record, next) {
  const hasEta = !!(record.dates[FIELD.ETA] && record.dates[FIELD.ETA].text);
  const hasUpdated = !!(record.dates[FIELD.ETA_UPDATED] && record.dates[FIELD.ETA_UPDATED].text);
  if (next === '') {
    return hasUpdated ? FIELD.ETA_UPDATED : FIELD.ETA;
  }
  return hasEta || hasUpdated ? FIELD.ETA_UPDATED : FIELD.ETA;
}

/**
 * 取字段对应的列下标（从 0 开始），表格里没有这一列就报错。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {string} key FIELD 之一
 * @return {number} 列下标
 */
function requireColumn_(model, key) {
  const index = model.grid.fieldIndex[key];
  if (index === undefined) {
    throw new Error(MODEL_ERROR_CODES.SHEET_STRUCTURE + ': ' + WRITE_MESSAGES.COLUMN_MISSING + FIELD_LABELS[key]);
  }
  return index;
}

/**
 * 写一格：日期写表格时区当天 0 点并设成 M/d/yyyy（R14），空值清空，其他按文字写。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {number} rowNumber 行号（从 1 开始）
 * @param {string} key FIELD 之一
 * @param {string} value 纯日期或文字，空串表示清空
 * @param {boolean} isDate 是不是日期格
 * @return {void}
 */
function writeCell_(model, rowNumber, key, value, isDate) {
  const cell = model.sheet.getRange(rowNumber, requireColumn_(model, key) + 1);
  if (value === '') {
    cell.clearContent();
  } else if (isDate) {
    cell.setValue(isoToSheetDate_(value, model.timeZone));
    cell.setNumberFormat(SHEET_DATE_NUMBER_FORMAT);
  } else {
    // 新插入的行会继承上一行的格式（例如人天那一格是日期格式，2 会显示成 1/1/1900），所以非日期值统一用常规格式
    cell.setNumberFormat(GENERAL_NUMBER_FORMAT);
    cell.setValue(value);
  }
}

/**
 * 把校验过的新值写进需求那一行。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {Object} record 行记录
 * @param {{field: string, kind: string}} spec 写入规格
 * @param {string} next 新值
 * @return {{key: string, oldText: string, newText: string}} 实际写的列、改前显示文字、改后显示文字
 */
function writeFieldValue_(model, record, spec, next) {
  const key = spec.kind === WRITE_KIND.RELEASE ? releaseColumnKey_(record, next) : spec.field;
  const column = requireColumn_(model, key);
  const isDate = spec.kind === WRITE_KIND.DATE || spec.kind === WRITE_KIND.RELEASE;
  const oldText = String(model.grid.display[record.rowNumber - 1][column]).trim();
  const isNumber = spec.kind === WRITE_KIND.NUMBER || spec.kind === WRITE_KIND.PRIORITY;
  const writeValue = isNumber && next !== '' ? Number(next) : next;
  writeCell_(model, record.rowNumber, key, writeValue, isDate);
  return { key: key, oldText: oldText, newText: isDate ? sheetTextOfIso_(next) : next };
}

/**
 * 冲突时返回给前端的最新数据（§11）：前端用它提示并刷新。
 *
 * @param {Object} record 行记录
 * @return {Object} 这条需求现在的关键字段
 */
function latestItemFields_(record) {
  return {
    number: record.number,
    name: record.name,
    priority: record.priority,
    priorityText: record.priorityText,
    status: record.status,
    techOwner: record.techOwner,
    manDays: record.manDays,
    confirmDue: dateIso_(record, FIELD.CONFIRM_DUE),
    planStart: dateIso_(record, FIELD.PLAN_START),
    eta: dateIso_(record, FIELD.ETA),
    etaUpdated: dateIso_(record, FIELD.ETA_UPDATED),
    effectiveEta: effectiveEta_(record)
  };
}

/**
 * 冲突错误（§11）：说明用「此需求已被他人修改，已刷新」，附上最新数据。
 *
 * @param {Object} record 表格里现在的行记录
 * @return {Error} 带 latest 属性的错误
 */
function conflictError_(record) {
  const error = new Error(WRITE_ERROR_CODES.CONFLICT + ': ' + WRITE_MESSAGES.CONFLICT);
  error.latest = latestItemFields_(record);
  return error;
}

/**
 * 新增需求插在哪一行的下面：区里有需求就插在最后一条需求下面（没有名称的行留在区尾）；
 * 区里没有需求时，插在新增区的表头行、或区的最后一行下面，不插在带底色的分区标题行下面，避免继承标题的格式。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {string} zone SECTION_KEY 之一
 * @return {number} 行号（从 1 开始），新行插在它的下一行
 */
function insertAnchorRow_(model, zone) {
  const hasNamed = model.requirements.some(function (row) { return row.section === zone; });
  if (hasNamed) {
    return lastNamedRowOfSection_(model, zone);
  }
  const section = model.sections[zone];
  return section.headerRow || section.endRow;
}

/**
 * 整理新增需求表单（§8.5）：必填、数值范围、日期、状态、放入区、人员，都在写表格之前校验完。
 *
 * @param {Object} form 前端表单
 * @param {Object<string, Array<Object>>} lookup buildPersonLookup_ 的结果
 * @return {{zone: string, values: Object<string, *>}} 放入区和字段值（FIELD key → 值）
 */
function normalizeNewItem_(form, lookup) {
  if (!form || typeof form !== 'object') {
    throw invalidError_(WRITE_MESSAGES.ITEM_FIELDS_REQUIRED);
  }
  const name = limitedText_(form.name, WRITE_LIMITS.TEXT_LENGTH);
  if (!name) {
    throw invalidError_(WRITE_MESSAGES.NAME_REQUIRED);
  }
  const priority = parseBoundedNumber_(
    form.priority, WRITE_LIMITS.MAX_PRIORITY, WRITE_MESSAGES.PRIORITY_INVALID, WRITE_LIMITS.MIN_PRIORITY
  );
  const manDays = parseBoundedNumber_(form.manDays, WRITE_LIMITS.MAX_MAN_DAYS, WRITE_MESSAGES.MAN_DAYS_INVALID, 0);
  const status = plainText_(form.status) || NEW_ITEM_DEFAULT_STATUS;
  if (NEW_ITEM_STATUS_OPTIONS.indexOf(status) < 0) {
    throw invalidError_(WRITE_MESSAGES.NEW_STATUS_INVALID + status);
  }
  const zone = plainText_(form.zone) || (priority !== null ? SECTION_KEY.DEVELOPING : SECTION_KEY.NEW);
  if (NEW_ITEM_ZONES.indexOf(zone) < 0) {
    throw invalidError_(WRITE_MESSAGES.ZONE_INVALID + zone);
  }
  const values = {};
  values[FIELD.NAME] = name;
  values[FIELD.STATUS] = status;
  values[FIELD.FUNCTION] = limitedText_(form.func, WRITE_LIMITS.TEXT_LENGTH);
  values[FIELD.OWNER] = limitedText_(form.owner, WRITE_LIMITS.TEXT_LENGTH);
  values[FIELD.OP_NO] = limitedText_(form.opNo, WRITE_LIMITS.TEXT_LENGTH);
  values[FIELD.TECH_OWNER] = normalizePersons_(limitedText_(form.techOwner, WRITE_LIMITS.TEXT_LENGTH), lookup, true);
  values[FIELD.PRIORITY] = priority;
  values[FIELD.MAN_DAYS] = manDays;
  values[FIELD.CONFIRM_DUE] = parseDateInput_(form.confirmDue);
  values[FIELD.PLAN_START] = parseDateInput_(form.planStart);
  values[FIELD.ETA] = parseDateInput_(form.eta);
  return { zone: zone, values: values };
}

/**
 * 可选的数字输入：空 → null；必须是 minimum 到 maximum 之间的数字（minimum 为 0 时必须大于 0）。
 *
 * @param {*} value 值
 * @param {number} maximum 上限
 * @param {string} message 不合法时的提示
 * @param {number} minimum 下限
 * @return {?number} 数字或 null
 */
function parseBoundedNumber_(value, maximum, message, minimum) {
  const text = String(value === undefined || value === null ? '' : value).trim();
  if (!text) {
    return null;
  }
  const number = Number(text);
  const belowMinimum = minimum > 0 ? number < minimum : number <= minimum;
  if (!isFinite(number) || belowMinimum || number > maximum) {
    throw invalidError_(message);
  }
  return number;
}

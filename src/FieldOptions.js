/**
 * OP List 下拉列的选项（新增需求表单，主人 12/2 反馈「Function 没有下拉」）：
 * 选项直接取表格的数据验证规则（getDataValidation().getCriteriaValues()），不在看板里另写一份；
 * 随看板快照一起缓存，表格里改了下拉选项，快照重建（编辑触发器或「刷新」）后看板跟着变。
 * 读不到规则时，用 OP List 里已有的值去重后作为选项（这时服务端不按选项拦截）。
 * 有规则的列，写入时服务端再按表格里现在的规则校验一次：值必须在选项里，或者是空。
 *
 * @author William.He
 * @date 2026-12-02
 */

/**
 * 有下拉选项的字段（Function、Project Owner、Status）。用函数返回，运行时才引用 Constants.js 的 FIELD。
 *
 * @return {Array<string>} FIELD key
 */
function optionFieldKeys_() {
  return [FIELD.FUNCTION, FIELD.OWNER, FIELD.STATUS];
}

/**
 * 读下拉选项。规则按 Developing 区第一条需求所在行读（OP List 的验证规则从 Developing 区开始覆盖整列，
 * Adhoc 区的行没有规则）；一次 getDataValidations 读整行，不逐格读。
 *
 * @param {Object} model readOpList_ 的结果
 * @return {Object<string, {values: Array<string>, fromRule: boolean}>} FIELD key → 选项、是否来自表格规则
 */
function readFieldOptions_(model) {
  const sampleRow = optionSampleRow_(model);
  const rules = sampleRow ? model.sheet.getRange(sampleRow, 1, 1, model.grid.width).getDataValidations()[0] : [];
  const result = {};
  optionFieldKeys_().forEach(function (key) {
    const col = model.grid.fieldIndex[key];
    const listed = col === undefined ? [] : validationValues_(rules[col]);
    result[key] = listed.length ? { values: listed, fromRule: true } :
      { values: col === undefined ? [] : distinctColumnValues_(model, col), fromRule: false };
  });
  return result;
}

/**
 * @param {Object} model readOpList_ 的结果
 * @return {number} 读规则用的行号：Developing 区第一条需求，没有时用任意一条需求，都没有时为 0
 */
function optionSampleRow_(model) {
  const developing = model.requirements.find(function (row) { return row.section === SECTION_KEY.DEVELOPING; });
  const any = developing || model.requirements[0];
  return any ? any.rowNumber : 0;
}

/**
 * 一条数据验证规则的选项：「列表」取列出的值，「范围内的值」取那个范围的显示文字；其他类型（复选框、公式）没有选项。
 *
 * @param {?GoogleAppsScript.Spreadsheet.DataValidation} rule 规则
 * @return {Array<string>} 选项（去空、去重，保持表格里的顺序）
 */
function validationValues_(rule) {
  if (!rule) {
    return [];
  }
  const type = rule.getCriteriaType();
  const args = rule.getCriteriaValues() || [];
  const criteria = SpreadsheetApp.DataValidationCriteria;
  if (type === criteria.VALUE_IN_LIST) {
    return cleanOptionList_(args[0] || []);
  }
  if (type === criteria.VALUE_IN_RANGE && args[0]) {
    return cleanOptionList_([].concat.apply([], args[0].getDisplayValues()));
  }
  return [];
}

/**
 * 读不到规则时：这一列现有的值去重（按出现先后）。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {number} col 列下标
 * @return {Array<string>} 选项
 */
function distinctColumnValues_(model, col) {
  return cleanOptionList_(model.requirements.map(function (row) {
    return model.grid.display[row.rowNumber - 1][col];
  }));
}

/**
 * @param {Array<*>} list 原始值
 * @return {Array<string>} 去首尾空格、去空、去重后的文字
 */
function cleanOptionList_(list) {
  const seen = new Set();
  const out = [];
  list.forEach(function (value) {
    const text = String(value === undefined || value === null ? '' : value).trim();
    if (text && !seen.has(text)) {
      seen.add(text);
      out.push(text);
    }
  });
  return out;
}

/**
 * 写入前按表格现在的规则校验（R22：服务端不信前端）：有规则的字段，值必须在选项里或为空。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {Object<string, *>} values FIELD key → 要写的值
 * @return {void}
 */
function requireOptionValues_(model, values) {
  const options = readFieldOptions_(model);
  optionFieldKeys_().forEach(function (key) {
    const value = values[key];
    const option = options[key];
    if (value === undefined || value === null || value === '' || !option.fromRule) {
      return;
    }
    if (option.values.indexOf(String(value)) < 0) {
      throw invalidError_(WRITE_MESSAGES.OPTION_INVALID_PREFIX + FIELD_LABELS[key] + WRITE_MESSAGES.OPTION_INVALID_MIDDLE + value);
    }
  });
}

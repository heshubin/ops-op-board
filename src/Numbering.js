/**
 * 自动编号（D21、§10）：看板和表格两个入口共用配置页的「编号计数器」。
 * 计数器 = max(配置页计数器, OP List 最大编号, Closed OP 最大编号)，每发一个号 +1 并写回配置页，只增不减。
 * 发号和写 A 列都在脚本锁里做，避免两个入口同时拿到同一个号。
 *
 * @author William.He
 * @date 2026-11-30
 */

/**
 * 读配置页的编号计数器，读不出时按 0（发号时还会和两页的最大编号比较）。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 已打开的辅助表格
 * @return {number} 计数器
 */
function readNumberCounter_(aux) {
  return Number(readConfigParams_(aux)[CONFIG_PARAMS.NUMBER_COUNTER]) || 0;
}

/**
 * 发 count 个新编号并把计数器写回配置页。调用方必须已经拿到脚本锁。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} source 数据源表格
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @param {Object} opModel readOpList_ 的结果
 * @param {number} count 要发的个数
 * @return {Array<number>} 新编号，从小到大
 */
function issueNumbersLocked_(source, aux, opModel, count) {
  const closed = readClosedOp_(source);
  // 三者取最大：有人手工在表格里填了更大的编号，计数器也不会发出重复的号
  let counter = Math.max(readNumberCounter_(aux), maxNumber_(opModel.rows), maxNumber_(closed.rows));
  const numbers = [];
  for (let i = 0; i < count; i++) {
    counter += 1;
    numbers.push(counter);
  }
  writeConfigParam_(aux, CONFIG_PARAMS.NUMBER_COUNTER, counter);
  return numbers;
}

/**
 * 给 OP List 里有 Project Name、A 列为空的行编号（从上到下），每个号记一行日志。
 * A 列已有内容（哪怕不是数字）的不覆盖。
 *
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @return {{assigned: Array<Object>, counter: number}} 编号结果和编号后的计数器
 */
function assignMissingNumbers_(opts) {
  return withScriptLock_(function () {
    const source = openSource_();
    const aux = openAux_();
    const model = readOpList_(source);
    const targets = model.requirements.filter(function (row) { return row.numberText === ''; });
    if (!targets.length) {
      return { assigned: [], counter: readNumberCounter_(aux) };
    }
    const numbers = issueNumbersLocked_(source, aux, model, targets.length);
    const numberCol = model.grid.fieldIndex[FIELD.NUMBER] + 1;
    const assigned = targets.map(function (row, i) {
      model.sheet.getRange(row.rowNumber, numberCol).setValue(numbers[i]);
      return { row: row.rowNumber, number: numbers[i], name: row.name, section: row.section };
    });
    appendChangeLog_(aux, assigned.map(function (item) {
      return logEntry_(opts, String(item.number), FIELD_LABELS.NUMBER, '', item.number, LOG_REASONS.AUTO_NUMBER);
    }));
    return { assigned: assigned, counter: numbers[numbers.length - 1] };
  });
}

/**
 * 兜底补编号：失败只记执行日志，不影响快照重建、结构变更监听等主流程。
 *
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @param {string} context 失败日志前缀
 * @return {?Object} assignMissingNumbers_ 的结果，失败时为 null
 */
function assignMissingNumbersSafely_(opts, context) {
  try {
    return assignMissingNumbers_(opts);
  } catch (err) {
    console.error(context + '自动补编号失败', err);
    return null;
  }
}

/**
 * Tech Owner 分组（D25、R27）：配置页人员表的「分组」列（H 列，多个组用 / 隔开）。
 * Tech Owner 写的是组名（例如「全组」）时，展开成组员，人天按人数平均分给每个人，计入各自负载。
 * 组名放进人名索引时键带 group: 前缀，不影响 matchPersonName_；工作日历和排期明细的人员不接受组名。
 *
 * @author William.He
 * @date 2026-12-08
 */

/**
 * 拆一格「分组」：按 / 拆开，去首尾空格，去掉空的和重复的（忽略大小写）。
 *
 * @param {string} text 单元格文字
 * @return {Array<string>} 组名
 */
function splitGroupNames_(text) {
  const seen = new Set();
  return String(text || '').split(GROUP_SEPARATOR)
    .map(function (name) { return name.trim(); })
    .filter(function (name) {
      const key = name.toLowerCase();
      if (!name || seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
}

/**
 * 按配置页人员汇总分组：组名 → 组员。只有技术和管理员角色的人算组员（R27），其他角色填了也不计入。
 * 组名按第一次出现的写法，组员按配置页顺序。
 *
 * @param {Array<Object>} people readConfigPeople_ 的结果（带 groups）
 * @return {Array<{name: string, members: Array<Object>}>} 分组
 */
function collectGroups_(people) {
  const roles = groupMemberRoles_();
  const byKey = {};
  const order = [];
  people.forEach(function (person) {
    (person.groups || []).forEach(function (groupName) {
      const key = groupName.toLowerCase();
      if (!byKey[key]) {
        byKey[key] = { name: groupName, members: [] };
        order.push(key);
      }
      if (roles.indexOf(person.role) >= 0) {
        byKey[key].members.push(person);
      }
    });
  });
  return order.map(function (key) { return byKey[key]; }).filter(function (group) { return group.members.length > 0; });
}

/**
 * 把组名放进人名索引（键 = group: + 小写组名，值 = {name, members}）。和人名相同的组名不放（R27，人名优先）。
 *
 * @param {Object<string, *>} lookup buildPersonLookup_ 正在建的索引（就地追加）
 * @param {Array<Object>} people readConfigPeople_ 的结果
 * @return {void}
 */
function addGroupEntries_(lookup, people) {
  collectGroups_(people).forEach(function (group) {
    const key = group.name.toLowerCase();
    if (lookup[key]) {
      return;
    }
    lookup[GROUP_LOOKUP_PREFIX + key] = group;
  });
}

/**
 * 按组名找分组。认不出时返回 null。
 *
 * @param {string} rawName 表格里的一个名字
 * @param {Object<string, *>} lookup buildPersonLookup_ 的结果
 * @return {?{name: string, members: Array<Object>}} 分组
 */
function matchGroupName_(rawName, lookup) {
  const key = GROUP_LOOKUP_PREFIX + String(rawName || '').trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(lookup, key) ? lookup[key] : null;
}

/**
 * 给前端的分组（不含邮箱）：组名和组员姓名。新增表单、信息栏的人名候选和本地预览用。
 *
 * @param {Array<Object>} people readConfigPeople_ 的结果
 * @return {Array<{name: string, members: Array<string>}>} 分组
 */
function groupsPayload_(people) {
  return collectGroups_(people).map(function (group) {
    return { name: group.name, members: group.members.map(function (p) { return p.name; }) };
  });
}

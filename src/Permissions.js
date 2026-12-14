/**
 * 访问者角色与权限（§9、R7、R8、R22）。
 * 能不能看：域名白名单内都能看，其他域名无权限。能不能写：按 ROLE_ACTIONS 的权限矩阵，
 * 业务只能改自己需求的确认截止时间（Project Owner 按 R8 匹配）。所有检查都在服务端做。
 *
 * @author William.He
 * @date 2026-12-01
 */

/**
 * 当前访问者：resolveIdentity_ 的结果，加上 isAdmin、canView。
 *
 * @return {Object} email、name、shortName、role、inConfig、isAdmin、canView
 */
function resolveVisitor_() {
  // 不传人员表：域名不在白名单时 resolveIdentity_ 不读配置页
  return resolveVisitorFromPeople_(undefined);
}

/**
 * 用已经拿到的人员表识别当前访问者（R25：读快照时用快照里的人员表，不再打开辅助表格）。
 * 写接口仍然走 resolveVisitor_ 现读配置页。
 *
 * @param {Array<Object>=} people 配置页人员表，不传时现读配置页
 * @return {Object} email、name、shortName、role、inConfig、isAdmin、canView
 */
function resolveVisitorFromPeople_(people) {
  const visitor = resolveIdentity_(getActiveEmail_(), people);
  visitor.isAdmin = visitor.role === ROLES.ADMIN;
  visitor.canView = visitor.role !== ROLES.NONE;
  return visitor;
}

/**
 * 只允许能看看板的人（R7：两个域名内都能看，其他域名无权限）。
 *
 * @param {Object} visitor resolveVisitor_ 的结果
 * @return {void}
 */
function requireViewer_(visitor) {
  if (!visitor.canView) {
    throw new Error(ERROR_CODES.FORBIDDEN + ': ' + MESSAGES.FORBIDDEN);
  }
}

/**
 * 只允许管理员（保存基线、显示全部）。和 requireAdmin_ 不同：网页接口一定有访问者邮箱，邮箱为空也拒绝。
 *
 * @param {Object} visitor resolveVisitor_ 的结果
 * @return {void}
 */
function requireAdminVisitor_(visitor) {
  if (!visitor.isAdmin) {
    throw new Error(ERROR_CODES.FORBIDDEN + ': ' + MESSAGES.FORBIDDEN);
  }
}

/**
 * 返回给前端的访问者信息（页头显示姓名和角色）。
 *
 * @param {Object} visitor resolveVisitor_ 的结果
 * @return {Object} email、name、role、isAdmin、inConfig
 */
function publicVisitor_(visitor) {
  return {
    email: visitor.email,
    name: visitor.name || visitor.email,
    role: visitor.role,
    isAdmin: visitor.isAdmin,
    inConfig: visitor.inConfig,
    // 前端按它决定显示哪些按钮；真正的检查在服务端（R22）
    actions: (ROLE_ACTIONS[visitor.role] || []).slice()
  };
}

/**
 * 角色层面能不能做某个动作（§9 权限矩阵）。业务的「只能改自己的需求」另外用 canActOnItem_ 判断。
 *
 * @param {Object} visitor resolveVisitor_ 的结果
 * @param {string} action ACTIONS 之一
 * @return {boolean} 角色允许时为 true
 */
function canPerform_(visitor, action) {
  const actions = ROLE_ACTIONS[visitor.role];
  return !!actions && actions.indexOf(action) >= 0;
}

/**
 * 角色不允许就拒绝（R22：每个写接口的第一步）。
 *
 * @param {Object} visitor resolveVisitor_ 的结果
 * @param {string} action ACTIONS 之一
 * @return {void}
 */
function requireAction_(visitor, action) {
  if (!canPerform_(visitor, action)) {
    throw new Error(ERROR_CODES.FORBIDDEN + ': ' + MESSAGES.FORBIDDEN);
  }
}

/**
 * Project Owner 是不是访问者本人（R8）：按 / 拆开，每个名字按配置页识别，邮箱 @ 前部分相同就是同一个人。
 *
 * @param {Object} visitor resolveVisitor_ 的结果
 * @param {string} ownerText 需求的 Project Owner 文字
 * @param {Object<string, Array<Object>>} lookup buildPersonLookup_ 的结果
 * @return {boolean} 是本人的需求时为 true
 */
function isOwnerOf_(visitor, ownerText, lookup) {
  const visitorParts = splitEmail_(visitor.email);
  if (!visitorParts) {
    return false;
  }
  return splitPersonNames_(ownerText).some(function (name) {
    const person = matchPersonName_(name, lookup).person;
    const personParts = person ? splitEmail_(person.email) : null;
    return !!personParts && personParts.local === visitorParts.local;
  });
}

/**
 * 针对一条具体需求的权限：角色要允许；业务只能做「自己需求」的动作（§9）。
 *
 * @param {Object} visitor resolveVisitor_ 的结果
 * @param {string} action ACTIONS 之一
 * @param {string} ownerText 需求的 Project Owner 文字
 * @param {Object<string, Array<Object>>} lookup buildPersonLookup_ 的结果
 * @return {boolean} 允许时为 true
 */
function canActOnItem_(visitor, action, ownerText, lookup) {
  if (!canPerform_(visitor, action)) {
    return false;
  }
  const ownOnly = visitor.role === ROLES.BIZ && OWN_ONLY_ACTIONS.indexOf(action) >= 0;
  return !ownOnly || isOwnerOf_(visitor, ownerText, lookup);
}

/**
 * 针对一条具体需求不允许就拒绝。
 *
 * @param {Object} visitor resolveVisitor_ 的结果
 * @param {string} action ACTIONS 之一
 * @param {string} ownerText 需求的 Project Owner 文字
 * @param {Object<string, Array<Object>>} lookup buildPersonLookup_ 的结果
 * @return {void}
 */
function requireActionOnItem_(visitor, action, ownerText, lookup) {
  if (!canActOnItem_(visitor, action, ownerText, lookup)) {
    throw new Error(ERROR_CODES.FORBIDDEN + ': ' + MESSAGES.FORBIDDEN);
  }
}

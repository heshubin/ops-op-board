/**
 * 第三轮体验改进（ux3，2026-12-08）的服务端常量：人员与权限（D26、R28）、Tech Owner 分组（D25、R27）、
 * 默认显示范围（D27、R31）、已归档需求的修改和重新打开（D24、R29、R30）、数据源显示。
 * 新文件在 Apps Script 项目里排在最后加载，所以顶层只写字面量；引用其他文件常量的放在函数里。
 *
 * @author William.He
 * @date 2026-12-08
 */

/** 配置页人员表新增的「分组」列表头（H 列，D25） */
const CONFIG_GROUP_HEADER = '分组';

/** 人员表列下标里「分组」列的 key（和 CONFIG_HEADERS 的 key 放在一起用） */
const PEOPLE_GROUPS_KEY = 'GROUPS';

/** 一个人属于多个分组时，分组之间用 / 隔开 */
const GROUP_SEPARATOR = '/';

/** 人名索引里组名的键前缀：和人名的键分开，matchPersonName_ 不会匹配到组名 */
const GROUP_LOOKUP_PREFIX = 'group:';

/** 配置页参数块里的显示范围参数名（R31） */
const VIEW_PARAMS = Object.freeze({
  PAST: '默认显示过去周数',
  FUTURE: '默认显示未来周数',
  MEETING_PAST: '例会回顾过去周数',
  MEETING_FUTURE: '例会回顾未来周数'
});

/** 显示范围的默认值：日常过去 1 周、未来 3 周（即原来的效果）；例会回顾过去 2 周、未来 3 周（D27） */
const VIEW_DEFAULTS = Object.freeze({ past: 1, future: 3, meetingPast: 2, meetingFuture: 3 });

/** 显示范围的取值范围：过去 0–4 周（负载只算到本周期前 4 周），未来 1–8 周（R31） */
const VIEW_RANGE = Object.freeze({ PAST_MIN: 0, PAST_MAX: 4, FUTURE_MIN: 1, FUTURE_MAX: 8 });

/** 人员表的输入上限（R28） */
const PEOPLE_LIMITS = Object.freeze({
  MAX_ROWS: 200,
  NAME_LENGTH: 60,
  GROUP_LENGTH: 40,
  DAYS_MIN: 0,
  DAYS_MAX: 7
});

/** 邮箱格式：@ 前只允许字母、数字和 . _ - +，域名再按 ALLOWED_EMAIL_DOMAINS 检查 */
const PEOPLE_EMAIL_PATTERN = /^[a-z0-9._+-]+@[a-z0-9.-]+$/;

/** 「计入产能」列里表示不计入的取值 */
const CAPACITY_NO = 'N';

/** 人员与权限的提示文字（服务端校验，前端也用同样的规则先提示） */
const PEOPLE_MESSAGES = Object.freeze({
  ROWS_REQUIRED: '人员表不能为空',
  ROWS_TOO_MANY: '人员太多，最多 200 人',
  NAME_REQUIRED: '姓名必填',
  NAME_TOO_LONG: '姓名、全名太长：',
  NAME_DUPLICATE: '姓名重复：',
  NAME_LOCKED: '已有人员的姓名不能改（排期明细和日历按姓名存）：',
  ROW_UNKNOWN: '找不到这个人员（可能已被他人删除）：',
  EMAIL_INVALID: '邮箱格式不对，只接受 @yamibuy.com 和 @yami.com：',
  EMAIL_DUPLICATE: '邮箱 @ 前的部分重复：',
  ROLE_INVALID: '角色只能是管理员、技术、业务：',
  DAYS_INVALID: '默认每周天数必须是 0–7 的数字：',
  NEED_ADMIN: '保存后至少要有一个管理员',
  SELF_REMOVED: '不能删除自己',
  SELF_DEMOTED: '不能把自己改成非管理员',
  SELF_EMAIL: '不能修改自己邮箱 @ 前的部分',
  GROUP_TOO_LONG: '组名太长：',
  GROUP_IS_PERSON: '组名不能和人员的姓名、全名或邮箱前缀相同：',
  GROUP_ROLE: '只有技术或管理员角色的人可以加入分组：',
  CONFLICT: '配置页已被他人修改，已换成最新内容，请重新修改',
  HEADER_TAKEN: '配置页「备注」右边一列已被占用，无法添加「分组」列'
});

/** 人员与权限、显示范围写进变更日志的字段名和原因 */
const PEOPLE_LOG = Object.freeze({
  FIELD_PREFIX: '人员与权限：',
  ADD: '人员与权限：新增',
  REMOVE: '人员与权限：删除',
  REASON: '管理员修改人员与权限（D26）',
  FIELD_JOINER: '：',
  VALUE_JOINER: ' / '
});

const VIEW_LOG = Object.freeze({
  FIELD_PREFIX: '显示范围设置：',
  REASON: '管理员修改默认显示范围（D27）'
});

/** 显示范围参数不合法时的提示 */
const VIEW_MESSAGES = Object.freeze({
  PAST_INVALID: '过去周数只能是 0–4 的整数',
  FUTURE_INVALID: '未来周数只能是 1–8 的整数'
});

/** 配置页参数块里的界面设置参数名（Round 44） */
const UI_PARAMS = Object.freeze({
  WELCOME_ANIMATION: '开机欢迎动画'
});

/** 界面设置的默认值：默认开启，老快照或参数缺失时保持原有体验 */
const UI_DEFAULTS = Object.freeze({ welcomeAnimation: true });

/** 界面开关在配置页里的取值 */
const UI_VALUES = Object.freeze({ ON: '开启', OFF: '关闭' });

/** 界面设置不合法时的提示 */
const UI_MESSAGES = Object.freeze({
  WELCOME_INVALID: '开机欢迎动画只能是开启或关闭'
});

/** 界面设置写进变更日志的字段名和原因 */
const UI_LOG = Object.freeze({
  FIELD_PREFIX: '界面设置：',
  REASON: '管理员修改界面设置'
});

/** 已归档需求能改的字段 key（和 FIELD 同名，前端也用这几个 key） */
const ARCHIVED_FIELD_KEYS = Object.freeze({ NAME: 'NAME', DONE_DATE: 'DONE_DATE', TECH_OWNER: 'TECH_OWNER', COMMENT: 'COMMENT' });

/** 已归档需求修改、重新打开的提示文字 */
const ARCHIVED_MESSAGES = Object.freeze({
  FIELD_UNKNOWN: '已归档的需求只能改标题、完成日期、Tech Owner、Comment：',
  NAME_REQUIRED: 'Project Name 必填',
  DONE_DATE_REQUIRED: '完成日期必填（清空会让这条需求从看板上消失）',
  TECH_LOCKED: '这条需求有排期明细，Tech Owner 由排期明细维护',
  STATUS_INVALID: '重新打开的状态只能是 1–5：',
  STATUS_CLOSED_INVALID: '已归档需求的状态只能改成 6.已完成、7.已取消、8.已合并：',
  ALREADY_OPEN: 'OP List 里已经有这个编号，不能重新打开：'
});

/** 已归档需求在 Closed OP 里允许直接切换的终态（状态看板拖拽到归档列时用，仅管理员） */
const ARCHIVED_STATUS_KINDS = Object.freeze([STATUS_KIND.DONE, STATUS_KIND.CANCELLED, STATUS_KIND.MERGED]);

/** 「重新打开」弹窗里默认选中的目标状态 */
const REOPEN_DEFAULT_STATUS = '4.开发中';

/** 已归档需求写进变更日志的字段名和原因 */
const ARCHIVED_LOG = Object.freeze({
  REOPEN_FIELD: '重新打开',
  SAVE_REASON: '管理员修改已归档需求（D24）',
  STATUS_REASON: '管理员在看板拖动调整已归档需求状态',
  REOPEN_REASON: '管理员重新打开已归档需求（D24、R30）'
});

/** 配置页冲突错误里 latest 的范围标记：前端看到它就按配置冲突处理，不显示「此需求已被他人修改」 */
const CONFIG_CONFLICT_SCOPE = 'config';

/** 人员表版本号里字段、行之间的分隔 */
const PEOPLE_VERSION_SEPARATORS = Object.freeze({ FIELD: '|', ROW: ';' });

/** 数据源页：表格链接的前缀（D26：只显示，不能切换） */
const SPREADSHEET_URL_PREFIX = 'https://docs.google.com/spreadsheets/d/';

/**
 * 人员表里可选的角色（R28）。放在函数里：ROLES 在 Constants.js 里定义。
 *
 * @return {Array<string>} 管理员、技术、业务
 */
function peopleRoleOptions_() {
  return [ROLES.ADMIN, ROLES.TECH, ROLES.BIZ];
}

/**
 * 能加入分组的角色（R27）：技术和管理员。
 *
 * @return {Array<string>} 角色
 */
function groupMemberRoles_() {
  return [ROLES.ADMIN, ROLES.TECH];
}

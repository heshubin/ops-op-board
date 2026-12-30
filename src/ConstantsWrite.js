/**
 * FEAT-004 写回、权限、冲突检查用的常量：权限动作和角色矩阵、可写字段、状态选项、输入上限、错误码和提示文字。
 * 依赖 Constants.js 里的 ROLES、FIELD、SECTION_KEY，Apps Script 按项目里的文件顺序加载，本文件排在 Constants.js 之后。
 *
 * @author William.He
 * @date 2026-12-01
 */

/** 权限动作（§9 权限矩阵）。api* 和前端按钮都用这些名字 */
const ACTIONS = Object.freeze({
  EDIT_NAME: 'EDIT_NAME',
  EDIT_PRIORITY: 'EDIT_PRIORITY',
  EDIT_STATUS: 'EDIT_STATUS',
  EDIT_PLAN_START: 'EDIT_PLAN_START',
  EDIT_ETA: 'EDIT_ETA',
  EDIT_MAN_DAYS: 'EDIT_MAN_DAYS',
  EDIT_TECH_OWNER: 'EDIT_TECH_OWNER',
  EDIT_SCHEDULE: 'EDIT_SCHEDULE',
  EDIT_CONFIRM_DUE: 'EDIT_CONFIRM_DUE',
  ADD_ITEM: 'ADD_ITEM',
  EDIT_DELAY: 'EDIT_DELAY',
  EDIT_CALENDAR: 'EDIT_CALENDAR',
  EDIT_CONFIG: 'EDIT_CONFIG',
  SORT_NOW: 'SORT_NOW',
  SAVE_BASELINE: 'SAVE_BASELINE',
  BATCH_TERMINAL: 'BATCH_TERMINAL',
  MOVE_BACK: 'MOVE_BACK',
  // 第三轮体验改进（D24）：改已归档需求的完成日期、Tech Owner、Comment；把已归档需求重新打开。只有管理员
  EDIT_ARCHIVED: 'EDIT_ARCHIVED',
  REOPEN_ARCHIVED: 'REOPEN_ARCHIVED'
});

/** 技术组可以做的动作：改标题、优先级、状态、计划开始、ETA、排期明细、负责人，改确认截止，新增工作（§9、§8.5） */
const TECH_ACTIONS = Object.freeze([
  ACTIONS.EDIT_NAME, ACTIONS.EDIT_PRIORITY, ACTIONS.EDIT_STATUS, ACTIONS.EDIT_PLAN_START, ACTIONS.EDIT_ETA,
  ACTIONS.EDIT_MAN_DAYS, ACTIONS.EDIT_TECH_OWNER, ACTIONS.EDIT_SCHEDULE, ACTIONS.EDIT_CONFIRM_DUE, ACTIONS.ADD_ITEM
]);

/** 业务只能改确认截止时间、自己需求的标题和优先级（R8 匹配 Project Owner） */
const BIZ_ACTIONS = Object.freeze([ACTIONS.EDIT_CONFIRM_DUE, ACTIONS.EDIT_NAME, ACTIONS.EDIT_PRIORITY]);

/** 管理员可以做全部动作（延期标注、工作日历、配置、手动排序、保存基线、批量处理终态、移回 Developing 只有管理员） */
const ADMIN_ACTIONS = Object.freeze(Object.keys(ACTIONS).map(function (key) { return ACTIONS[key]; }));

/** 角色 → 可做的动作。只读和无权限没有任何写动作 */
const ROLE_ACTIONS = Object.freeze({
  [ROLES.ADMIN]: ADMIN_ACTIONS,
  [ROLES.TECH]: TECH_ACTIONS,
  [ROLES.BIZ]: BIZ_ACTIONS,
  [ROLES.READONLY]: Object.freeze([]),
  [ROLES.NONE]: Object.freeze([])
});

/** 业务角色只能对「自己的需求」做的动作 */
const OWN_ONLY_ACTIONS = Object.freeze([ACTIONS.EDIT_CONFIRM_DUE, ACTIONS.EDIT_NAME, ACTIONS.EDIT_PRIORITY]);

/** 字段写法：状态文字、日期、发布日期（Q2 选列）、文字、数字（人天）、需求标题、优先级 */
const WRITE_KIND = Object.freeze({
  STATUS: 'status', DATE: 'date', RELEASE: 'release', TEXT: 'text', NUMBER: 'number', NAME: 'name', PRIORITY: 'priority'
});

/** 看板能写回的字段：字段 key → 对应的表格字段、权限动作、写法。前端传 key，不传列名 */
const WRITABLE_FIELDS = Object.freeze({
  NAME: { field: FIELD.NAME, action: ACTIONS.EDIT_NAME, kind: WRITE_KIND.NAME },
  PRIORITY: { field: FIELD.PRIORITY, action: ACTIONS.EDIT_PRIORITY, kind: WRITE_KIND.PRIORITY },
  STATUS: { field: FIELD.STATUS, action: ACTIONS.EDIT_STATUS, kind: WRITE_KIND.STATUS },
  CONFIRM_DUE: { field: FIELD.CONFIRM_DUE, action: ACTIONS.EDIT_CONFIRM_DUE, kind: WRITE_KIND.DATE },
  PLAN_START: { field: FIELD.PLAN_START, action: ACTIONS.EDIT_PLAN_START, kind: WRITE_KIND.DATE },
  ETA: { field: FIELD.ETA, action: ACTIONS.EDIT_ETA, kind: WRITE_KIND.RELEASE },
  MAN_DAYS: { field: FIELD.MAN_DAYS, action: ACTIONS.EDIT_MAN_DAYS, kind: WRITE_KIND.NUMBER },
  TECH_OWNER: { field: FIELD.TECH_OWNER, action: ACTIONS.EDIT_TECH_OWNER, kind: WRITE_KIND.TEXT }
});

/** Status 下拉框的全部取值（和 OP List G 列的数据验证一致） */
const STATUS_OPTIONS = Object.freeze([
  '1.需求中', '2.待确认', '3.待开发', '4.开发中', '5.测试中', '6.已完成', '7.已取消', '8.已合并', '9.Hold'
]);

/** 看板新增需求时可选的状态：新工作只会是 1–5（已完成、已取消、Hold 不是新增状态） */
const NEW_ITEM_STATUS_OPTIONS = Object.freeze(STATUS_OPTIONS.slice(0, 5));

/** 新增需求没填状态时的默认状态 */
const NEW_ITEM_DEFAULT_STATUS = STATUS_OPTIONS[0];

/** 新增需求可以放进的区：Adhoc、Developing、新增区（§8.5） */
const NEW_ITEM_ZONES = Object.freeze([SECTION_KEY.ADHOC, SECTION_KEY.DEVELOPING, SECTION_KEY.NEW]);

/** 输入长度和数值上限，防止把整段文字或离谱数字写进表格 */
const WRITE_LIMITS = Object.freeze({
  TEXT_LENGTH: 500,
  REASON_LENGTH: 200,
  MIN_PRIORITY: 1,
  MAX_PRIORITY: 100,
  MAX_MAN_DAYS: 1000,
  MAX_ROW_DAYS: 365,
  MAX_SCHEDULE_ROWS: 40
});

/** 排期明细人天、投入天数保留的小数位对应的倍数（一位小数） */
const DAYS_DECIMAL_FACTOR = 10;

/** 写回新增的错误码 */
const WRITE_ERROR_CODES = Object.freeze({
  CONFLICT: 'CONFLICT',
  INVALID: 'INVALID'
});

/** 写回提示文字。CONFLICT 的文字和前端的提示一致（§11） */
const WRITE_MESSAGES = Object.freeze({
  CONFLICT: '此需求已被他人修改，已刷新',
  FIELD_UNKNOWN: '不能修改这个字段：',
  ACTION_UNKNOWN: '未知的操作：',
  STATUS_UNKNOWN: '状态不在可选范围内：',
  DATE_INVALID: '日期格式不对，应为 yyyy-MM-dd：',
  TEXT_TOO_LONG: '内容太长：',
  PERSON_UNKNOWN: '无法识别的人员（请用配置页里的姓名）：',
  NAME_REQUIRED: 'Project Name 必填',
  PRIORITY_INVALID: 'Priority 只能是 1–100 的数字',
  MAN_DAYS_INVALID: '人天必须是大于 0 的数字',
  ZONE_INVALID: '放入区不对：',
  NEW_STATUS_INVALID: '新增需求的状态只能是 1–5：',
  COLUMN_MISSING: '表格里找不到这一列：',
  NOT_IN_POOL: '只有 Waiting Pool 里的需求才能移回 Developing',
  STILL_HOLD: '这条需求的状态还是 9.Hold，请先把状态改成其他状态再移回',
  ROWS_REQUIRED: '排期明细至少要有一行',
  ROWS_TOO_MANY: '排期明细行数太多',
  ROW_START_END: '明细的结束日期不能早于开始日期',
  ROW_DAYS_INVALID: '明细的投入天数必须是大于 0 的数字',
  NOT_ON_BOARD: '排期明细只能挂在 OP List 的需求上：',
  DETAIL_AFTER_ETA_PREFIX: '明细结束 ',
  DETAIL_AFTER_ETA_MIDDLE: ' 晚于有效 ETA ',
  ITEM_FIELDS_REQUIRED: '缺少新增需求的内容',
  CHANGES_REQUIRED: '没有要保存的改动',
  CHANGE_DUPLICATE: '同一个字段只能改一次：',
  OPTION_INVALID_PREFIX: '',
  OPTION_INVALID_MIDDLE: ' 不在表格的下拉选项里：'
});

/** 写回日志的字段名和原因 */
const WRITE_LOG_FIELDS = Object.freeze({
  NEW_ITEM: '新增需求',
  SCHEDULE: '排期明细',
  MOVE_BACK: '移回 Developing',
  SORT: '手动排序',
  BATCH: '批量处理终态'
});

const WRITE_LOG_REASONS = Object.freeze({
  ADD_ITEM: '看板新增（§8.5、D16）',
  SCHEDULE_SAVE: '看板保存排期明细（§6.3）',
  SCHEDULE_SYNC: '排期明细同步 OP List（§5.1）',
  SORT_NOW: '管理员手动排序（D2）',
  BATCH: '管理员批量处理终态',
  ZONE_PREFIX: '放入 '
});

/** 排期明细同步到 OP List 的三格加的批注（§5.1） */
const SCHEDULE_NOTE_TEXT = '由看板维护（排期明细）';

/** 日志里「年/月/日」文字：和表格里显示的 M/d/yyyy 一致 */
const SHEET_DATE_TEXT_SEPARATOR = '/';

/** 排期明细版本号：取 MD5 摘要前多少个十六进制字符，够区分就行 */
const SCHEDULE_VERSION_LENGTH = 16;

/** 排期明细版本里字段、行之间的分隔 */
const SCHEDULE_VERSION_SEPARATORS = Object.freeze({ FIELD: '|', ROW: ';' });

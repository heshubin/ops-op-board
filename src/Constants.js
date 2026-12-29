/**
 * Ops Board 常量定义。
 * 表格 ID、页名、表头、角色、域名白名单、邮件白名单、错误码等都集中放在这里，
 * 其他文件只引用常量，不写魔法数字和魔法字符串。
 *
 * @author William.He
 * @date 2026-11-30
 */

/**
 * 环境配置（P5 双项目隔离）：
 * - 正式项目和测试项目共用同一份代码，按 ScriptApp.getScriptId() 自动识别：只有正式项目 ID 进入 prod，其余一律 test；
 * - 测试环境永远禁止访问正式表；正式环境只能访问正式表与正式辅助表；
 * - 脚本属性可覆盖表格 ID、邮件白名单和看板链接，默认值已内置（正式表/正式辅助表/测试表/William 白名单）。
 */
const ENV_NAMES = Object.freeze({ TEST: 'test', PROD: 'prod' });

/** 脚本属性 key */
const ENV_PROP_KEYS = Object.freeze({
  ENV: 'ENV',
  SOURCE_SPREADSHEET_ID: 'SOURCE_SPREADSHEET_ID',
  AUX_SPREADSHEET_ID: 'AUX_SPREADSHEET_ID',
  MAIL_WHITELIST: 'MAIL_WHITELIST',
  MAIL_BOARD_URL: 'MAIL_BOARD_URL'
});

/** 正式 Apps Script 项目（Ops Board 正式，P5 新建）；只有这个脚本 ID 能进入正式环境 */
const PRODUCTION_SCRIPT_ID = '1KGqMNoCBlORTDejhmj82IlaJGO6qXGOVZ_JUK_FuIOkEcDvdxRD8RCmj';

/** 测试数据源：测试副本「[TEST] Ops Project List - Board 测试副本」 */
const TEST_SOURCE_SPREADSHEET_ID = '1Twq8bEj46pY0LqWy3HmPQ868D1vgE9GoLUFlN8TUlM4';

/** 测试辅助表格「Ops Board 数据（测试）」，William 所有，不共享 */
const TEST_AUX_SPREADSHEET_ID = '1j2wSJ-TrIAzYgP4TG2TPue6zvESc2e0wpDuf1yOIPaU';

/** 正式表 ID：正式环境的数据源；测试环境任何路径都不能碰它（R15） */
const PRODUCTION_SPREADSHEET_ID = '1HrfnB-x6LtCPKlCRDkbl4qqhiawRpHg74E4e80r6SDo';

/** 正式辅助表格「Ops Board 数据（正式）」，2026-12-17 从测试辅助表格复制 */
const PRODUCTION_AUX_SPREADSHEET_ID = '16L6YgW_3q_b0pBrjqwJub2Rk5Yd_-S1sodRja49PMMU';

/** 当前项目的环境配置（顶层解析一次，配置错误时整个项目直接报错，不会误写表格） */
const ENV_CONFIG = Object.freeze(resolveEnvConfig_());

/** 当前环境的数据源表格（测试环境=测试副本，正式环境=正式表） */
const SOURCE_SPREADSHEET_ID = ENV_CONFIG.sourceSpreadsheetId;

/** 当前环境的辅助表格（测试环境=测试辅助表格，正式环境=正式辅助表格） */
const AUX_SPREADSHEET_ID = ENV_CONFIG.auxSpreadsheetId;

/** 是否正式环境 */
function isProdEnv_() {
  return ENV_CONFIG.name === ENV_NAMES.PROD;
}

/** 读取一个脚本属性，去掉首尾空格 */
function envProperty_(key) {
  return String(PropertiesService.getScriptProperties().getProperty(key) || '').trim();
}

/** 当前脚本 ID；取不到时返回空串（按测试环境处理） */
function currentScriptId_() {
  try {
    return String(ScriptApp.getScriptId() || '');
  } catch (e) {
    return '';
  }
}

/**
 * 解析并校验当前项目的环境配置。任何不匹配都直接抛错，宁可起不来也不误写表格。
 * 只有正式 Apps Script 项目（PRODUCTION_SCRIPT_ID）能进入正式环境；它的副本或其它项目一律按测试环境处理，
 * 永远只能访问测试副本和测试辅助表格。脚本属性可覆盖表格 ID（默认值就是各环境的正式配置）。
 *
 * @return {{name: string, sourceSpreadsheetId: string, auxSpreadsheetId: string}} 环境配置
 */
function resolveEnvConfig_() {
  const isProdScript = currentScriptId_() === PRODUCTION_SCRIPT_ID;
  const configuredName = envProperty_(ENV_PROP_KEYS.ENV).toLowerCase();
  if (configuredName === ENV_NAMES.PROD && !isProdScript) {
    throw new Error('只有正式 Apps Script 项目可以配置 ENV=prod');
  }
  if (isProdScript) {
    if (configuredName && configuredName !== ENV_NAMES.PROD) {
      throw new Error('正式 Apps Script 项目不能配置 ENV=' + configuredName);
    }
    const source = envProperty_(ENV_PROP_KEYS.SOURCE_SPREADSHEET_ID) || PRODUCTION_SPREADSHEET_ID;
    const aux = envProperty_(ENV_PROP_KEYS.AUX_SPREADSHEET_ID) || PRODUCTION_AUX_SPREADSHEET_ID;
    if (source !== PRODUCTION_SPREADSHEET_ID) {
      throw new Error('正式环境数据源必须是正式表：' + PRODUCTION_SPREADSHEET_ID + '，当前：' + source);
    }
    if (aux === PRODUCTION_SPREADSHEET_ID || aux === TEST_SOURCE_SPREADSHEET_ID || aux === TEST_AUX_SPREADSHEET_ID) {
      throw new Error('正式环境辅助表格不能是测试表格或数据源表：' + aux);
    }
    return { name: ENV_NAMES.PROD, sourceSpreadsheetId: source, auxSpreadsheetId: aux };
  }
  if (configuredName && configuredName !== ENV_NAMES.TEST) {
    throw new Error('未知的 ENV 脚本属性：' + configuredName + '（只能是 test）');
  }
  const source = envProperty_(ENV_PROP_KEYS.SOURCE_SPREADSHEET_ID) || TEST_SOURCE_SPREADSHEET_ID;
  const aux = envProperty_(ENV_PROP_KEYS.AUX_SPREADSHEET_ID) || TEST_AUX_SPREADSHEET_ID;
  if (source === PRODUCTION_SPREADSHEET_ID || aux === PRODUCTION_SPREADSHEET_ID) {
    throw new Error('PRODUCTION_BLOCKED: 禁止访问正式表（测试环境只允许测试副本）');
  }
  if (source !== TEST_SOURCE_SPREADSHEET_ID || aux !== TEST_AUX_SPREADSHEET_ID) {
    throw new Error('测试环境只能使用测试副本与测试辅助表格，请检查脚本属性');
  }
  return { name: ENV_NAMES.TEST, sourceSpreadsheetId: source, auxSpreadsheetId: aux };
}

/**
 * 解析邮件收件人白名单：脚本属性 MAIL_WHITELIST 用英文逗号分隔；没配时默认只发 William。
 *
 * @return {Array<string>} 白名单邮箱（小写）
 */
function resolveMailWhitelist_() {
  const raw = envProperty_(ENV_PROP_KEYS.MAIL_WHITELIST);
  if (!raw) {
    return ['william.he@yamibuy.com'];
  }
  return raw.split(',').map(function (s) { return s.trim().toLowerCase(); }).filter(function (s) { return !!s; });
}

/** 数据源表格的页名 */
const SOURCE_SHEETS = Object.freeze({
  OP_LIST: 'OP List',
  CLOSED_OP: 'Closed OP'
});

/** 辅助表格的页名（设计 §5.2，「提醒」页用于存铃铛的处理状态） */
const AUX_SHEETS = Object.freeze({
  CONFIG: '配置',
  SCHEDULE: '排期明细',
  CALENDAR: '工作日历',
  CHANGE_LOG: '变更日志',
  DELAY: '延期标注',
  BASELINE: '例会基线',
  REMINDER: '提醒'
});

/** 配置页人员表的表头（按表头名读，不依赖列号） */
const CONFIG_HEADERS = Object.freeze({
  NAME: '姓名',
  FULL_NAME: '全名',
  EMAIL: '邮箱',
  ROLE: '角色',
  IN_CAPACITY: '计入产能',
  DAYS_PER_WEEK: '默认每周天数',
  NOTE: '备注'
});

/** 配置页参数块的表头：参数名一列，值在它右边一列 */
const CONFIG_PARAM_HEADER = '参数名';

/** 参数块里值所在列相对「参数名」列的偏移 */
const CONFIG_PARAM_VALUE_OFFSET = 1;

/** 配置页表头所在行（从 1 开始） */
const CONFIG_HEADER_ROW = 1;

/** 配置页参数名 */
const CONFIG_PARAMS = Object.freeze({
  RESERVE_RATIO: '插单预留比例',
  TIME_ZONE: '时区',
  CYCLE_WEEKS: '周期周数',
  MAIL_FREQUENCY: '邮件频率',
  MAIL_WEEKDAY: '发送星期',
  MAIL_HOUR: '发送时间',
  NUMBER_COUNTER: '编号计数器'
});

/** 「计入产能」列里表示计入的取值 */
const CAPACITY_YES = 'Y';

/** 角色。前三个来自配置页；只读和无权限由域名规则推出（R7） */
const ROLES = Object.freeze({
  ADMIN: '管理员',
  TECH: '技术',
  BIZ: '业务',
  READONLY: '只读',
  NONE: '无权限'
});

/** 允许访问看板的邮箱域名，按 @ 前部分匹配配置页（R7、R8） */
const ALLOWED_EMAIL_DOMAINS = Object.freeze(['yamibuy.com', 'yami.com']);

/** 邮箱里分隔用户名和域名的字符 */
const EMAIL_SEPARATOR = '@';

/** 邮件收件人白名单：默认只发 William（R15）；正式环境初期保持只发 William，可用脚本属性调整 */
const MAIL_WHITELIST = Object.freeze(resolveMailWhitelist_());

/** 业务错误码，api* 返回 {ok:false, error:{code, message}} 时使用 */
const ERROR_CODES = Object.freeze({
  FORBIDDEN: 'FORBIDDEN',
  PRODUCTION_BLOCKED: 'PRODUCTION_BLOCKED',
  ENV_MISMATCH: 'ENV_MISMATCH',
  INTERNAL: 'INTERNAL'
});

/** 面向用户和日志的提示文字 */
const MESSAGES = Object.freeze({
  FORBIDDEN: '无权限',
  PRODUCTION_BLOCKED: '禁止访问正式表（测试期间只允许测试副本）',
  ENV_MISMATCH: '当前环境不允许访问该表格',
  INTERNAL: '服务暂时不可用，请稍后刷新',
  AUX_SHEET_MISSING: '辅助表格缺少页：'
});

/** 网页应用标题（正式环境不带「测试」） */
const WEBAPP_TITLE = isProdEnv_() ? 'Ops Board' : 'Ops Board（测试）';

/** 页头说明（D19） */
const BOARD_SUBTITLE = '中国时间，周二至周六对应美国周一至周五';

/** 日志和返回值里的时间格式 */
const DATETIME_FORMAT = 'yyyy-MM-dd HH:mm:ss';

// ===================== FEAT-002 表格模型与自动化 =====================

/** 中国时区：「今天」、日志时间、完成日期都按它算（D19、R14） */
const CHINA_TIME_ZONE = 'Asia/Shanghai';

/** 读出来的纯日期统一用这个格式 */
const ISO_DATE_FORMAT = 'yyyy-MM-dd';

/** 脚本写进数据源的日期单元格显示格式（表格 locale en） */
const SHEET_DATE_NUMBER_FORMAT = 'M/d/yyyy';

/** 纯文本格式：变更日志整行按文字写入，避免 12/1/2026 之类的旧值被表格改写成日期 */
const TEXT_NUMBER_FORMAT = '@';

/** 合理日期的年份范围，超出的（例如 9/18/20226）记为无法识别的日期（R9） */
const VALID_YEAR_RANGE = Object.freeze({ MIN: 2000, MAX: 2100 });

/** 日期文字的两种写法：M/d/yyyy（表格 locale en）和 yyyy/M/d、yyyy-M-d */
const DATE_PATTERN_MDY = /^(\d{1,2})\/(\d{1,2})\/(\d{4,})$/;
const DATE_PATTERN_YMD = /^(\d{4,})[/-](\d{1,2})[/-](\d{1,2})$/;

/** 数据源两页的表头都在第 1 行 */
const SOURCE_HEADER_ROW = 1;

/** 编号列在表头里的下标（A 列）。A1 是两个空格，表头为空时按编号处理 */
const NUMBER_COLUMN_INDEX = 0;

/** 合法编号：纯数字 */
const NUMBER_TEXT_PATTERN = /^\d+$/;

/** Priority 只认数字（R3），文字（例如 Ad Hoc）按没有 Priority */
const PRIORITY_TEXT_PATTERN = /^\d+(\.\d+)?$/;

/** 字段 key（代码内部用，不依赖列号） */
const FIELD = Object.freeze({
  NUMBER: 'NUMBER',
  FUNCTION: 'FUNCTION',
  NAME: 'NAME',
  PRIORITY: 'PRIORITY',
  OWNER: 'OWNER',
  OP_NO: 'OP_NO',
  STATUS: 'STATUS',
  ADDED: 'ADDED',
  BSA: 'BSA',
  EXP_1013: 'EXP_1013',
  TECH_OWNER: 'TECH_OWNER',
  MAN_DAYS: 'MAN_DAYS',
  CONFIRM_DUE: 'CONFIRM_DUE',
  PLAN_START: 'PLAN_START',
  ETA: 'ETA',
  ETA_UPDATED: 'ETA_UPDATED',
  COMMENT: 'COMMENT',
  DONE_DATE: 'DONE_DATE'
});

/** 字段的规范名：变更日志「字段」列写这个 */
const FIELD_LABELS = Object.freeze({
  NUMBER: '编号',
  FUNCTION: 'Function',
  NAME: 'Project Name',
  PRIORITY: 'Priority',
  OWNER: 'Project Owner',
  OP_NO: 'OP No.',
  STATUS: 'Status',
  ADDED: '添加日期',
  BSA: 'BSA期望',
  EXP_1013: '10/13 Exp',
  TECH_OWNER: 'Tech Owner',
  MAN_DAYS: '人天',
  CONFIRM_DUE: '确认截止时间',
  PLAN_START: '计划开始',
  ETA: '预计发布时间',
  ETA_UPDATED: '更新发布时间',
  COMMENT: 'Comment',
  DONE_DATE: '完成日期'
});

/**
 * 表头别名（规范化后比较，忽略大小写）。
 * Closed OP 的 #、Product Manager、预计发布分别对应编号、Project Owner、预计发布时间；
 * 新增区表头行的「需求方」「工时」只是那一行的写法，列位置和第 1 行一致。
 */
const FIELD_ALIASES = Object.freeze({
  NUMBER: ['编号', '#', 'No.'],
  FUNCTION: ['Function'],
  NAME: ['Project Name'],
  PRIORITY: ['Priority (100 MAX)', 'Priority'],
  OWNER: ['Project Owner', 'Product Manager'],
  OP_NO: ['OP No. (加链接)', 'OP No.', '需求方'],
  STATUS: ['Status'],
  ADDED: ['添加日期'],
  BSA: ['BSA期望'],
  EXP_1013: ['10/13 Exp'],
  TECH_OWNER: ['Tech Owner'],
  MAN_DAYS: ['人天', '工时'],
  CONFIRM_DUE: ['确认截止时间'],
  PLAN_START: ['计划开始'],
  ETA: ['预计发布时间', '预计发布'],
  ETA_UPDATED: ['更新发布时间'],
  COMMENT: ['Comment'],
  DONE_DATE: ['完成日期']
});

/** 按日期解析的字段 */
const DATE_FIELDS = Object.freeze([
  FIELD.ADDED, FIELD.BSA, FIELD.EXP_1013, FIELD.CONFIRM_DUE,
  FIELD.PLAN_START, FIELD.ETA, FIELD.ETA_UPDATED, FIELD.DONE_DATE
]);

/** OP List 缺这些表头就拒绝处理 */
const OP_LIST_REQUIRED_FIELDS = Object.freeze([
  FIELD.NUMBER, FIELD.NAME, FIELD.PRIORITY, FIELD.OP_NO, FIELD.STATUS, FIELD.ADDED
]);

/** Closed OP 缺这些表头就拒绝归档 */
const CLOSED_OP_REQUIRED_FIELDS = Object.freeze([
  FIELD.NUMBER, FIELD.NAME, FIELD.OP_NO, FIELD.STATUS, FIELD.DONE_DATE
]);

/** 分区 key：readOpList_ 的 sections 和行记录的 section 用它 */
const SECTION_KEY = Object.freeze({
  ADHOC: 'ADHOC',
  DEVELOPING: 'DEVELOPING',
  WAITING_POOL: 'WAITING_POOL',
  NEW: 'NEW'
});

/** OP List 分区：key → A 列标题文字（§5.1） */
const SECTIONS = Object.freeze({
  ADHOC: 'Adhoc',
  DEVELOPING: 'Developing',
  WAITING_POOL: 'Waiting Pool',
  NEW: '新增/未排优先级'
});

/** 新增区自己那行表头的 A 列文字，读取时跳过 */
const NEW_SECTION_HEADER_MARK = 'No.';

/** OP 号：不区分大小写的 OP 加数字，允许 OP-、OP 空格、OP_（preflight L） */
const OP_NUMBER_REGEX_SOURCE = 'OP[\\s_-]*(\\d+)';

/** OP 号统一写成 OP-数字 */
const OP_NUMBER_PREFIX = 'OP-';

/** 状态类别（R2：按完整文字识别） */
const STATUS_KIND = Object.freeze({
  REQUIREMENT: 'REQUIREMENT',
  CONFIRMING: 'CONFIRMING',
  TODO: 'TODO',
  DEVELOPING: 'DEVELOPING',
  TESTING: 'TESTING',
  DONE: 'DONE',
  CANCELLED: 'CANCELLED',
  MERGED: 'MERGED',
  HOLD: 'HOLD',
  UNKNOWN: 'UNKNOWN',
  NONE: 'NONE'
});

/**
 * 状态完整文字（去空格、转小写后）→ 类别。
 * Closed OP 历史行有 5.已完成、6.已取消、7.已合并、8.Hold 的旧写法（R2）。
 */
const STATUS_TEXT_TO_KIND = Object.freeze({
  '1.需求中': STATUS_KIND.REQUIREMENT,
  '2.待确认': STATUS_KIND.CONFIRMING,
  '3.待开发': STATUS_KIND.TODO,
  '4.开发中': STATUS_KIND.DEVELOPING,
  '5.测试中': STATUS_KIND.TESTING,
  '5.已完成': STATUS_KIND.DONE,
  '6.已完成': STATUS_KIND.DONE,
  '6.已取消': STATUS_KIND.CANCELLED,
  '7.已取消': STATUS_KIND.CANCELLED,
  '7.已合并': STATUS_KIND.MERGED,
  '8.已合并': STATUS_KIND.MERGED,
  '8.hold': STATUS_KIND.HOLD,
  '9.hold': STATUS_KIND.HOLD
});

/** 状态变成这些类别就归档到 Closed OP（D4、R1） */
const ARCHIVE_STATUS_KINDS = Object.freeze([STATUS_KIND.DONE, STATUS_KIND.CANCELLED]);

/** 人名分隔符（Tech Owner、Project Owner 多人时用 / 连接，R8） */
const PERSON_SEPARATOR = '/';

/** 名、全名之间的空白，以及邮箱前缀里名和姓之间的点 */
const PERSON_WORD_SEPARATOR = /\s+/;
const EMAIL_LOCAL_WORD_SEPARATOR = '.';

/** 同名时默认取的角色：只写「Chris」时取技术 chris.li（R8） */
const SAME_NAME_DEFAULT_ROLE = ROLES.TECH;

/** 变更日志表头（辅助表格「变更日志」页） */
const CHANGE_LOG_HEADERS = Object.freeze({
  TIME: '时间',
  OPERATOR: '操作人',
  NUMBER: '编号',
  FIELD: '字段',
  OLD: '旧值',
  NEW: '新值',
  SOURCE: '来源',
  REASON: '原因'
});

/** 变更日志「来源」 */
const LOG_SOURCES = Object.freeze({
  SHEET: '表格',
  BOARD: '看板',
  SCHEDULED: '定时任务',
  MAINTENANCE: '维护'
});

/** 需要补编号的结构变更（onChange）：插行、删行、排序；单格/多格编辑由 onEdit 处理 */
const AUTO_NUMBER_CHANGE_TYPES = Object.freeze(['INSERT_ROW', 'REMOVE_ROW', 'SORT']);

/** 拿不到操作人、多格粘贴拿不到旧值时的占位（R19） */
const LOG_PLACEHOLDERS = Object.freeze({
  UNKNOWN_USER: '(未知)',
  MULTI_CELL: '(多格编辑)'
});

/** 脚本自己做的移动和归档在变更日志里的「字段」 */
const LOG_FIELDS = Object.freeze({
  SECTION: '分区',
  ORDER: 'Developing 顺序',
  ARCHIVE: '归档'
});

/** 变更日志「原因」 */
const LOG_REASONS = Object.freeze({
  AUTO_NUMBER: '自动编号（D21）',
  SORT: 'Priority 从高到低排序（D2、R4）',
  MOVE_IN: '新增区填了 Priority，移入 Developing（D3）',
  ARCHIVE: '状态为已完成或已取消，归档到 Closed OP（D4、R1）',
  HOLD: '状态为 9.Hold，移到 Waiting Pool（D6）',
  MOVE_BACK: '管理员移回 Developing（D20）'
});

/** 顺序、行号、列号、路径在日志里的写法 */
const LOG_TEXT = Object.freeze({
  ORDER_PREFIX: '第 ',
  ORDER_SUFFIX: ' 位',
  ROW_PREFIX: ' 第 ',
  ROW_SUFFIX: ' 行',
  COLUMN_PREFIX: '第 ',
  COLUMN_SUFFIX: ' 列',
  PATH_JOINER: ' / ',
  REASON_JOINER: '：'
});

/** 脚本锁等待时间（毫秒）：移动、删除、编号都要先拿锁（§10） */
const LOCK_TIMEOUT_MS = 30000;

/** 触发器处理函数名 */
const TRIGGER_HANDLERS = Object.freeze({
  ON_EDIT: 'onSourceEdit',
  DAILY: 'dailyJob'
});

/** 每日任务在中国时间几点运行（R11） */
const DAILY_JOB_HOUR = 7;

/** 每日任务的间隔天数 */
const DAILY_JOB_EVERY_DAYS = 1;

/** FEAT-002 新增的错误码 */
const MODEL_ERROR_CODES = Object.freeze({
  DUPLICATE_NUMBER: 'DUPLICATE_NUMBER',
  NOT_FOUND: 'NOT_FOUND',
  LOCK_TIMEOUT: 'LOCK_TIMEOUT',
  SHEET_STRUCTURE: 'SHEET_STRUCTURE'
});

/** FEAT-002 新增的提示文字 */
const MODEL_MESSAGES = Object.freeze({
  DUPLICATE_NUMBER: '编号重复，请先在表格里修正',
  NOT_FOUND: '找不到编号：',
  LOCK_TIMEOUT: '表格正在被其他操作修改，请稍后重试',
  SHEET_MISSING: '数据源缺少页：',
  SECTION_MISSING: 'OP List 缺少分区标题：',
  HEADER_MISSING: '找不到表头：',
  NO_NUMBER: '没有编号，先补编号再处理'
});

// ===================== FEAT-003 只读看板 =====================

/** 默认工作日：周二到周六（D13）。按 getUTCDay() 编号，0 = 周日 */
const DEFAULT_WORK_WEEKDAYS = Object.freeze([2, 3, 4, 5, 6]);

/** 一周从周二开始（R10）：周日、周一算到下一个周二那周 */
const WEEK_START_WEEKDAY = 2;

/** 一周天数 */
const DAYS_PER_WEEK = 7;

/** 周六相对周二的天数：一周的最后一个默认工作日 */
const WORK_WEEK_LAST_OFFSET = 4;

/** 配置页「周期周数」没填或填错时的默认值（D22） */
const DEFAULT_CYCLE_WEEKS = 4;

/** 日期计算循环的上限（天），防止表格里有离谱日期时死循环 */
const MAX_DAY_SPAN = 3660;

/** 状态分组：1–5 是进行中的需求 */
const ACTIVE_STATUS_KINDS = Object.freeze([
  STATUS_KIND.REQUIREMENT, STATUS_KIND.CONFIRMING, STATUS_KIND.TODO, STATUS_KIND.DEVELOPING, STATUS_KIND.TESTING
]);

/** 1.需求中、2.待确认：还没确认，条块画虚线（§3.1、D11） */
const UNCONFIRMED_STATUS_KINDS = Object.freeze([STATUS_KIND.REQUIREMENT, STATUS_KIND.CONFIRMING]);

/** 3.待开发、4.开发中、5.测试中：已确认，条块画实线，ETA 由技术负责 */
const CONFIRMED_STATUS_KINDS = Object.freeze([STATUS_KIND.TODO, STATUS_KIND.DEVELOPING, STATUS_KIND.TESTING]);

/** 4.开发中、5.测试中：没填日期也显示（§8.0 第 3 条） */
const IN_PROGRESS_STATUS_KINDS = Object.freeze([STATUS_KIND.DEVELOPING, STATUS_KIND.TESTING]);

/** 条块样式：虚线 / 实线 / 灰色（§3.1） */
const BAR_STYLE = Object.freeze({ DASHED: 'dashed', SOLID: 'solid', GREY: 'grey' });

/** §8.0 显示规则，外加 Closed OP 最近完成和管理员「显示全部」 */
const DISPLAY_RULES = Object.freeze({
  ADHOC: 'rule1',
  OVERLAP: 'rule2',
  IN_PROGRESS: 'rule3',
  CONFIRM: 'rule4',
  NEW_SINCE_BASELINE: 'rule5',
  CLOSED_RECENT: 'closedRecent',
  SHOW_ALL: 'showAll'
});

/**
 * Closed OP 里脚本归档的行（完成日期有值），完成日期在本周期开始前 2 周以内的，作为灰色项显示。
 * 主人例会要讲过去两周完成了什么（2026-12-02 改为 2）。
 */
const CLOSED_RECENT_PAST_WEEKS = 2;

/** 时间轴上的段：时间段、只有发布日的旗标、只有开始日的点、已归档行的完成点（Q3） */
const SEGMENT_KIND = Object.freeze({ RANGE: 'range', FLAG: 'flag', POINT: 'point', DONE: 'done', BUFFER: 'buffer' });

/** 段的来源：默认推算或排期明细 */
const SEGMENT_SOURCE = Object.freeze({ DEFAULT: 'default', DETAIL: 'detail' });

/** 负载怎么计入（R23）：按排期明细、按默认规则、按推算、未计入 */
const LOAD_MODE = Object.freeze({ DETAIL: 'detail', DEFAULT: 'default', ESTIMATED: 'estimated', NONE: 'none' });

/** 详情里提示缺哪项（Q3） */
const MISSING_FIELD = Object.freeze({ MAN_DAYS: 'MAN_DAYS', PLAN_START: 'PLAN_START', ETA: 'ETA' });

/** 风险清单分组（§8.3、R23、R9） */
const RISK_KEYS = Object.freeze({
  CONFIRM_OVERDUE: 'CONFIRM_OVERDUE',
  DEV_OVERDUE: 'DEV_OVERDUE',
  NO_ETA: 'NO_ETA',
  NO_OWNER: 'NO_OWNER',
  NO_PRIORITY: 'NO_PRIORITY',
  STATUS_INVALID: 'STATUS_INVALID',
  DETAIL_AFTER_ETA: 'DETAIL_AFTER_ETA',
  MISSING_PLAN: 'MISSING_PLAN',
  OVERLOAD: 'OVERLOAD'
});

/** 数据问题类型（R9）。无 OP 号分两种来源，看板上都显示「无 OP 号」 */
const DATA_ISSUE_TYPES = Object.freeze({
  NO_OP_NUMBER: 'NO_OP_NUMBER',
  EMPTY_OP_NUMBER: 'EMPTY_OP_NUMBER',
  DUPLICATE_OP_NUMBER: 'DUPLICATE_OP_NUMBER',
  DUPLICATE_NUMBER: 'DUPLICATE_NUMBER',
  UNKNOWN_PERSON: 'UNKNOWN_PERSON',
  SAME_NAME_DEFAULT: 'SAME_NAME_DEFAULT',
  BAD_DATE: 'BAD_DATE',
  TEXT_PRIORITY: 'TEXT_PRIORITY'
});

/** 时间轴泳道：没有 Tech Owner 的需求放进「未分配」；配置页以外的人名单独成泳道（R8） */
const LANE_KEY_UNASSIGNED = 'lane:unassigned';
const LANE_KEY_PERSON_PREFIX = 'lane:person:';
const LANE_KEY_RAW_PREFIX = 'lane:raw:';
const LANE_UNASSIGNED_LABEL = '未分配';

/** 人均天数保留一位小数 */
const DAYS_ROUNDING_FACTOR = 10;

/** Function = Tech 的是技术工作，其他是业务需求（§8.5 筛选、D8） */
const TECH_FUNCTION = 'tech';

/** 泳道类别：配置页的人、配置页以外的人名、未分配 */
const LANE_KIND = Object.freeze({ PERSON: 'person', RAW: 'raw', UNASSIGNED: 'unassigned' });

/**
 * 看板条目 id 前缀 + 行号。只要求一次返回里唯一：Closed OP 的历史编号会重复（例如 838），
 * OP List 编号重复时（R6）也不能让时间轴的 id 冲突，所以都按行号。
 */
const ITEM_ID_PREFIX = Object.freeze({ OP_LIST: 'L', CLOSED: 'C' });

/** OP 号链接只认 http/https，防止表格里塞进 javascript: 之类的链接 */
const LINK_URL_PATTERN = /^https?:\/\//i;

/** 排期明细页表头（§5.2） */
const SCHEDULE_HEADERS = Object.freeze({
  NUMBER: '编号',
  PERSON: '人员',
  START: '开始',
  END: '结束',
  DAYS: '投入天数',
  NOTE: '备注',
  UPDATED_BY: '更新人',
  UPDATED_AT: '更新时间'
});

/** 例会基线页表头（§5.2） */
const BASELINE_HEADERS = Object.freeze({
  DATE: '基线日期',
  NUMBER: '编号',
  STATUS: '状态',
  PLAN_START: '计划开始',
  ETA: '预计发布',
  ETA_UPDATED: '更新发布',
  TECH_OWNER: 'Tech Owner'
});

/** 例会视图对比的日期字段 */
const MEETING_DATE_FIELDS = Object.freeze([FIELD.PLAN_START, FIELD.ETA, FIELD.ETA_UPDATED]);

/** 例会视图对比的日期字段 → 基线页列名 */
const BASELINE_DATE_COLUMNS = Object.freeze({
  PLAN_START: BASELINE_HEADERS.PLAN_START,
  ETA: BASELINE_HEADERS.ETA,
  ETA_UPDATED: BASELINE_HEADERS.ETA_UPDATED
});

/** 变更日志里没有找到对应记录时的占位 */
const MEETING_UNLOGGED = '(未记录)';

/** 保存基线的日志字段和原因 */
const BASELINE_LOG = Object.freeze({
  FIELD: '例会基线',
  REASON: '管理员保存例会基线（§8.4、Q8）',
  COUNT_PREFIX: '（',
  COUNT_SUFFIX: ' 条）'
});

/** api* 错误码文字前缀的格式：「CODE: 说明」 */
const ERROR_TEXT_PATTERN = /^([A-Z_]+): ([\s\S]*)$/;

/** HtmlService 里的页面文件名 */
const PAGE_FILES = Object.freeze({ INDEX: 'index' });

/** 移动端 viewport */
const VIEWPORT_META = Object.freeze({ NAME: 'viewport', CONTENT: 'width=device-width, initial-scale=1' });

/**
 * FEAT-005（P4）用的常量：工作日历、产能负载、延期、提醒、汇总邮件。
 * 文件顺序在 Constants.js、ConstantsWrite.js 之后，只在函数里引用它们；本文件顶层不依赖其他文件的常量。
 *
 * @author William.He
 * @date 2026-12-01
 */

// ===================== 工作日历（§7、D13） =====================

/** 工作日历页表头 */
const CALENDAR_HEADERS = Object.freeze({ DATE: '日期', TYPE: '类型', PERSON: '人员', NOTE: '备注' });

/** 工作日历类型：放假、调休上班、加班、请假、待定 */
const CALENDAR_TYPES = Object.freeze({
  HOLIDAY: '放假',
  MAKEUP_WORK: '调休上班',
  OVERTIME: '加班',
  LEAVE: '请假',
  PENDING: '待定'
});

/** 类型对当天是否上班的影响：休息 / 上班 / 无影响（待定按默认规则计算） */
const CALENDAR_EFFECT = Object.freeze({ OFF: 'off', ON: 'on', NONE: 'none' });

/** 类型 → 影响。放假、请假让人休息；调休上班、加班让人上班；待定只做标记 */
const CALENDAR_TYPE_EFFECT = Object.freeze({
  [CALENDAR_TYPES.HOLIDAY]: CALENDAR_EFFECT.OFF,
  [CALENDAR_TYPES.LEAVE]: CALENDAR_EFFECT.OFF,
  [CALENDAR_TYPES.MAKEUP_WORK]: CALENDAR_EFFECT.ON,
  [CALENDAR_TYPES.OVERTIME]: CALENDAR_EFFECT.ON,
  [CALENDAR_TYPES.PENDING]: CALENDAR_EFFECT.NONE
});

/** 一次最多写入多少天的日历（防止误填一个超大范围） */
const CALENDAR_MAX_RANGE_DAYS = 400;

/** 工作日历写接口的操作 */
const CALENDAR_OPS = Object.freeze({ ADD: 'add', REMOVE: 'remove' });

/** 变更日志里工作日历的字段名和原因 */
const CALENDAR_LOG = Object.freeze({
  FIELD: '工作日历',
  REASON_ADD: '管理员添加日历例外（§7）',
  REASON_REMOVE: '管理员删除日历例外（§7）',
  ALL_STAFF: '全员',
  DAYS_SUFFIX: ' 天',
  RANGE_JOINER: '~',
  KEY_JOINER: '|'
});

/** 工作日历提示文字 */
const CALENDAR_MESSAGES = Object.freeze({
  TYPE_UNKNOWN: '日历类型不对：',
  OP_UNKNOWN: '未知的日历操作：',
  RANGE_INVALID: '开始日期必须有，结束日期不能早于开始日期',
  RANGE_TOO_LONG: '一次最多 400 天',
  NOTHING_TO_WRITE: '这段日期按默认规则本来就是这个状态，没有需要写入的日期',
  NOT_FOUND: '没有找到要删除的日历行'
});

// ===================== 产能负载（§3.3、D8、D14，Q4、Q5） =====================

/** 80% 以上算黄色（正在占用插单预留）；超过 100% 红色 */
const LOAD_WARN_RATIO = 0.8;
const LOAD_OVER_RATIO = 1;

/** 浮点比较的容差：90% 之类的比例不会因为舍入被误判 */
const LOAD_EPSILON = 0.000001;

/** 负载级别 */
const LOAD_LEVEL = Object.freeze({ NORMAL: 'normal', WARN: 'warn', OVER: 'over', NONE: 'none' });

/** 泳道负载的显示方式：技术角色按百分比；William 这类管理员只显示天数 */
const LOAD_DISPLAY = Object.freeze({ PERCENT: 'percent', DAYS: 'days' });

/** 负载计算的周范围：本周期往前、往后各多算几周（时间轴可以滚动查看） */
const LOAD_PAST_WEEKS = 4;
const LOAD_FUTURE_WEEKS = 8;

/** 配置页没填插单预留比例时用 20%（D8） */
const DEFAULT_RESERVE_RATIO = 0.2;

/** 百分比、天数的小数处理：百分比取整，天数一位小数 */
const LOAD_PERCENT_FACTOR = 100;
const LOAD_DAYS_FACTOR = 10;

// ===================== 延期（§3.2、D12，R12、R13） =====================

/** 延期标注页表头 */
const DELAY_HEADERS = Object.freeze({
  NUMBER: '编号',
  ATTRIBUTION: '归属',
  DAYS: '顺延天数（覆盖值）',
  REASON: '原因',
  BY: '修改人',
  AT: '时间'
});

/** 延期归属 */
const DELAY_ATTRIBUTIONS = Object.freeze({
  BIZ: '业务侧',
  TECH: '技术侧',
  EXTERNAL: '外部依赖',
  NONE: '不算延期'
});

/** 脚本属性：已顺延天数按编号存（R13），值是 JSON {days, final} */
const DELAY_PROP_PREFIX = 'delay.';

/** 顺延天数的上限，防止输错 */
const DELAY_MAX_DAYS = 60;

/** 延期相关日志的字段、来源说明和原因 */
const DELAY_LOG = Object.freeze({
  SHIFT_FIELD: '确认逾期顺延',
  FINAL_FIELD: '确认逾期最终顺延',
  MANUAL_FIELD: '延期标注',
  DETAIL_FIELD: '排期明细顺延',
  REASON_SHIFT: '确认逾期，ETA 按工作日顺延（§3.2、R13）',
  REASON_FINAL: '状态已确认，停止顺延，记录最终顺延天数（§3.2）',
  REASON_DETAIL: '确认逾期顺延，排期明细同步移动（§3.2）',
  REASON_MANUAL_PREFIX: '管理员修改延期：',
  DAYS_SUFFIX: ' 个工作日',
  AUTO_TEXT: '自动'
});

/** 延期提示文字 */
const DELAY_MESSAGES = Object.freeze({
  REASON_REQUIRED: '修改延期必须填原因',
  ATTRIBUTION_UNKNOWN: '延期归属不对：',
  DAYS_INVALID: '顺延天数必须是 0 到 60 的整数，留空表示按自动计算',
  NOT_FOUND: '找不到编号：'
});

// ===================== 铃铛提醒（§8.6、D18、D20，R18） =====================

/** 提醒页表头 */
const REMINDER_HEADERS = Object.freeze({
  TIME: '时间',
  TYPE: '类型',
  NUMBER: '编号',
  CONTENT: '内容',
  STATUS: '状态',
  HANDLED_BY: '处理人',
  HANDLED_AT: '处理时间',
  SIGNATURE: '条件签名'
});

/** 提醒类型 */
const REMINDER_TYPES = Object.freeze({
  ADHOC_NEW: 'Adhoc 新增',
  POOL_IN_CYCLE: 'Waiting Pool 排进周期'
});

/** 提醒状态 */
const REMINDER_STATUS = Object.freeze({ OPEN: '未处理', DONE: '已处理' });

/** 条件签名里的分隔符 */
const REMINDER_SIGNATURE_SEPARATOR = '|';

/** 脚本属性：上次记录的 Adhoc 编号集合（JSON 数组） */
const ADHOC_KNOWN_PROP = 'adhoc.known';

/** 提醒内容里的文字 */
const REMINDER_TEXT = Object.freeze({
  ADHOC_PREFIX: 'Adhoc 区新增紧急需求：',
  POOL_PREFIX: 'Waiting Pool 里的需求排进了周期：',
  OWNER_LABEL: ' · Project Owner ',
  STATUS_LABEL: ' · 状态 ',
  PLAN_LABEL: ' · 计划 ',
  RANGE_JOINER: '~'
});

/** 提醒日志 */
const REMINDER_LOG = Object.freeze({
  FIELD: '提醒',
  REASON_ADHOC: 'Adhoc 区出现新编号（D18）',
  REASON_POOL: 'Waiting Pool 需求排进周期（D20）',
  REASON_RESOLVE: '管理员标记提醒已处理'
});

/** 提醒提示文字 */
const REMINDER_MESSAGES = Object.freeze({ NOT_FOUND: '找不到这条提醒' });

// ===================== 汇总邮件（D23、R15） =====================

/** 邮件频率 */
const MAIL_FREQUENCY = Object.freeze({ OFF: '关闭', DAILY: '每天', WEEKLY: '每周' });

/** 发送星期的写法，下标 = getUTCDay()（0 = 周日） */
const MAIL_WEEKDAYS = Object.freeze(['周日', '周一', '周二', '周三', '周四', '周五', '周六']);

/** 发送时间的合法范围（中国时间整点） */
const MAIL_HOUR_RANGE = Object.freeze({ MIN: 0, MAX: 23 });

/** 没填发送星期、发送时间时的默认值（D23：每周二 09:00） */
const MAIL_DEFAULTS = Object.freeze({ FREQUENCY: MAIL_FREQUENCY.WEEKLY, WEEKDAY: MAIL_WEEKDAYS[2], HOUR: 9 });

/** 同一时段只发一次：脚本属性记最后发送的时段，时段 = 中国时间的日期 + 小时 */
const MAIL_LAST_PERIOD_PROP = 'mail.lastPeriod';
const MAIL_PERIOD_FORMAT = 'yyyy-MM-dd HH';

/** 邮件主题里的时间格式，和取小时用的格式（H = 0–23） */
const MAIL_SUBJECT_TIME_FORMAT = 'yyyy-MM-dd HH:mm';
const MAIL_HOUR_FORMAT = 'H';

/** 每小时触发器的处理函数名 */
const TRIGGER_HANDLER_DIGEST = 'digestTick';

/** 汇总邮件触发器的间隔：每小时 */
const DIGEST_EVERY_HOURS = 1;

/** 看板链接（部署「Ops Board 测试」的 /exec，不含密钥） */
const MAIL_BOARD_URL =
  'https://script.google.com/a/macros/yamibuy.com/s/AKfycbxedk4Dl0KtwjfggtngjBr1E7lhkPPLC6-cpOYitJoMGZID91yxJtu8vuk_olkuAiKV-A/exec';

/** 未来一周要发布的需求：今天起往后多少天 */
const MAIL_RELEASE_AHEAD_DAYS = 7;

/** 邮件主题和正文文字 */
const MAIL_TEXT = Object.freeze({
  SUBJECT_PREFIX: '[Ops Board 测试] 汇总 ',
  PROD_SUBJECT_PREFIX: '[Ops Board] 汇总 ',
  TIME_SUFFIX: '（中国时间）',
  EMPTY: '本期无待处理事项',
  TITLE_REMINDERS: '未处理的提醒',
  TITLE_CONFIRM_OVERDUE: '确认逾期（业务侧）',
  TITLE_DEV_OVERDUE: '开发逾期（技术侧）',
  TITLE_RELEASE: '未来一周要发布',
  TITLE_OVERLOAD: '本周负载超过 100% 的人',
  LINK_LABEL: '打开看板：',
  OVERDUE_PREFIX: '逾期 ',
  WORKDAYS: ' 个工作日',
  ETA_LABEL: '发布 ',
  LOAD_LABEL: '负载 ',
  BULLET: '· ',
  NO_RECIPIENT: '没有符合白名单的收件人，邮件未发送'
});

/** 邮件和设置的日志 */
const MAIL_LOG = Object.freeze({
  SETTINGS_FIELD: '邮件设置',
  SETTINGS_REASON: '管理员修改汇总邮件设置（D23）',
  SENT_FIELD: '汇总邮件',
  SENT_REASON: '按配置发送汇总邮件（D23）'
});

/** 设置的提示文字 */
const SETTINGS_MESSAGES = Object.freeze({
  FREQUENCY_INVALID: '邮件频率只能是：关闭、每天、每周',
  WEEKDAY_INVALID: '发送星期只能是：周日 到 周六',
  HOUR_INVALID: '发送时间必须是 0 到 23 的整点'
});

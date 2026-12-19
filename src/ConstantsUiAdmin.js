/**
 * FEAT-005 前端用的常量和界面文字：工作日历对话框、延期对话框、铃铛、设置面板、泳道负载。
 * 和 ConstantsUi.js 一样用函数返回，运行时才引用其他文件里的常量。
 *
 * @author William.He
 * @date 2026-12-01
 */

/**
 * 在基础前端常量上加 FEAT-005 的部分，并更新「本周负载超过 100% 的人」的说明（负载计算已上线）。
 *
 * @return {Object} 完整的前端常量
 */
function boardUiConstantsWithAdmin_() {
  const ui = boardUiConstants_();
  ui.ADMIN = adminUiConstants_();
  // 第三轮体验改进（ux3）的常量和文字
  ui.UX3 = ux3UiConstants_();
  ui.RISK_TEXT[RISK_KEYS.OVERLOAD] = {
    title: '本周负载超过 100% 的人',
    hint: '本周排期天数 ÷ 可用天数 > 100%；Adhoc 先占 20% 插单预留，用完仍超出时列出会被挤后的需求（Priority 低的先挤）'
  };
  return ui;
}

/**
 * 管理员功能的前端常量。
 *
 * @return {Object} 常量和文字
 */
function adminUiConstants_() {
  const frequencies = Object.keys(MAIL_FREQUENCY).map(function (key) { return MAIL_FREQUENCY[key]; });
  const attributions = Object.keys(DELAY_ATTRIBUTIONS).map(function (key) { return DELAY_ATTRIBUTIONS[key]; });
  return {
    CALENDAR_TYPES: CALENDAR_TYPES,
    CALENDAR_TYPE_LIST: Object.keys(CALENDAR_TYPES).map(function (key) { return CALENDAR_TYPES[key]; }),
    CALENDAR_OPS: CALENDAR_OPS,
    CALENDAR_PENDING_MARK: '?',
    DELAY_ATTRIBUTIONS: attributions,
    DELAY_ATTRIBUTION_NONE: DELAY_ATTRIBUTIONS.NONE,
    DELAY_MAX_DAYS: DELAY_MAX_DAYS,
    LOAD_LEVEL: LOAD_LEVEL,
    LOAD_DISPLAY: LOAD_DISPLAY,
    LOAD_WARN_PCT: LOAD_WARN_RATIO * LOAD_PERCENT_FACTOR,
    LOAD_OVER_PCT: LOAD_OVER_RATIO * LOAD_PERCENT_FACTOR,
    REMINDER_TYPES: REMINDER_TYPES,
    REMINDER_STATUS: REMINDER_STATUS,
    MAIL_FREQUENCIES: frequencies,
    MAIL_FREQUENCY_WEEKLY: MAIL_FREQUENCY.WEEKLY,
    MAIL_FREQUENCY_OFF: MAIL_FREQUENCY.OFF,
    MAIL_WEEKDAYS: MAIL_WEEKDAYS,
    MAIL_HOUR_RANGE: MAIL_HOUR_RANGE,
    TEXT: adminUiTexts_()
  };
}

/**
 * 管理员功能的界面文字。
 *
 * @return {Object<string, string>} 文字
 */
function adminUiTexts_() {
  return {
    CAL_BUTTON: '日历', CAL_TITLE: '工作日历', CLOSE: '关闭',
    CAL_HINT: '放假、调休上班对全员生效；加班、请假要选人；待定只做标记，计算时按默认规则。人员留空 = 全员。',
    CAL_TYPE: '类型', CAL_PERSON: '人员', CAL_ALL: '全员', CAL_START: '开始日期', CAL_END: '结束日期（留空 = 只一天）',
    CAL_NOTE: '备注', CAL_NOTE_PLACEHOLDER: '例如：HR 通知 12/xx', CAL_ADD: '添加',
    CAL_LIST: '已有的例外', CAL_EMPTY: '还没有例外', CAL_DELETE: '删除', CAL_REMOVED: '已删除',
    CAL_ADDED: '已添加 ', CAL_DAYS: ' 天', CAL_SKIPPED: '，按默认规则本来就一样、跳过 ', CAL_RIGHT_CLICK: '点（或右键）日期表头可以直接标记',
    CAL_START_REQUIRED: '请选择开始日期', CAL_PENDING_TIP: '待定：等通知，计算时按默认规则', CAL_OFF_TIP: '放假',
    CAL_EXTRA_TIP: '上班：', CAL_UNKNOWN_PERSON: '人员不在配置页，不参与计算',
    DELAY_TITLE: '延期', DELAY_EDIT: '修改延期', DELAY_ATTR: '归属', DELAY_DAYS: '顺延天数',
    DELAY_DAYS_HINT: '留空 = 按自动计算；0 = 取消顺延；其他 = 以这个天数为准',
    DELAY_REASON: '原因（必填）', DELAY_SAVE: '保存', DELAY_SAVED: '延期已保存，ETA 已按差额重算',
    DELAY_REASON_REQUIRED: '请填写原因', DELAY_MANUAL: '已人工调整', DELAY_CONFIRM_OVERDUE: '确认逾期',
    DELAY_DEV_OVERDUE: '开发逾期', DELAY_WORKDAYS: ' 个工作日', DELAY_APPLIED: '已自动顺延', DELAY_BY: '修改人',
    DELAY_ATTR_LABEL: '归属：', DELAY_REASON_LABEL: '原因：', DELAY_OVERRIDE_LABEL: '顺延天数：', DELAY_AUTO: '自动',
    BELL_TITLE: '提醒', BELL_BADGE_SINGLE_MAX: 9, BELL_BADGE_MAX: 99, BELL_BADGE_OVERFLOW_TEXT: '99+',
    BELL_BADGE_ARIA_PREFIX: '待处理提醒 ', BELL_BADGE_ARIA_UNIT: ' 条', BELL_BADGE_ARIA_NONE: '提醒（无待处理）',
    BELL_EMPTY: '没有未处理的提醒', BELL_RESOLVE: '标记已处理', BELL_MOVE_BACK: '移回 Developing',
    BELL_VIEW: '查看', BELL_RESOLVED_TITLE: '已处理', BELL_RESOLVED_BY: '处理人 ', BELL_MOVE_CONFIRM: '把这条需求从 Waiting Pool 移回 Developing，并标记提醒已处理，确认吗？',
    BELL_DONE: '已标记为已处理', BELL_MOVED: '已移回 Developing',
    SETTINGS_BUTTON: '设置', SETTINGS_TITLE: '汇总邮件设置', SETTINGS_HINT: '频率改完立即生效，每小时的触发器会按这里的设置判断要不要发。时间是中国时间的整点。',
    SETTINGS_FREQUENCY: '邮件频率', SETTINGS_WEEKDAY: '发送星期（每周时）', SETTINGS_HOUR: '发送时间（整点）', SETTINGS_HOUR_SUFFIX: ' 点',
    SETTINGS_RECIPIENTS: '收件人', SETTINGS_LAST: '最后发送的时段', SETTINGS_NONE: '还没有发送过', SETTINGS_SAVE: '保存',
    SETTINGS_SAVED: '设置已保存', SETTINGS_TEST_NOTE: '汇总邮件收件人仅限白名单：' + MAIL_WHITELIST.join('、'),
    LOAD_TEAM: '团队', LOAD_FIXED: '固定产能', LOAD_TEMP: '临时投入', LOAD_DAYS_UNIT: ' 天', LOAD_AVAIL: '可用',
    LOAD_ADHOC: 'Adhoc', LOAD_RESERVE: '预留', LOAD_SQUEEZED: '会被挤后', LOAD_OVER_PREFIX: '超载 ',
    LOAD_WEEK_PREFIX: '周二 ', LOAD_NO_PERCENT: '只显示天数，不算百分比', LOAD_BAND_DAYS: ' 天',
    OVERLOAD_PERSON: '人员', OVERLOAD_WEEK: '周', OVERLOAD_LOAD: '负载', OVERLOAD_SQUEEZED: '会被挤后的需求（Priority 从低到高）',
    OVERLOAD_NONE_SQUEEZED: '没有 Adhoc 挤占', PRIORITY_SHORT: 'P',
    CAL_WORK: '上班', CAL_DATE: '日期', BELL_NOT_FOUND: '这条需求不在当前看板范围内',
    LOAD_DETAIL_TITLE: '负载明细', LOAD_SCHEDULED: '排期', LOAD_PCT: '负载', LOAD_PARTS: '本周构成'
  };
}

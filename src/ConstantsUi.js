/**
 * 看板前端用的常量：界面文字、状态颜色、视图参数。
 * 和 Constants.js 是一套常量，拆开只是为了控制文件长度（每个文件不超过 800 行）。
 * 用函数返回而不是顶层常量：Apps Script 各文件的加载顺序不保证，函数在运行时才引用 Constants.js 里的常量。
 * doGet 把它写进页面的启动 JSON，前端只从这里取常量，不写魔法数字和魔法字符串。
 *
 * @author William.He
 * @date 2026-12-01
 */

/**
 * 前端常量。
 *
 * @return {Object} 界面常量
 */
function boardUiConstants_() {
  return {
    ENV_BADGE: isProdEnv_() ? '' : '测试',
    BOARD_NAME: 'Ops × Tech 看板',
    STATUS_KIND: STATUS_KIND,
    BAR_STYLE: BAR_STYLE,
    SEGMENT_KIND: SEGMENT_KIND,
    SEGMENT_SOURCE: SEGMENT_SOURCE,
    LOAD_MODE: LOAD_MODE,
    MISSING_FIELD: MISSING_FIELD,
    RISK_KEYS: RISK_KEYS,
    DATA_ISSUE_TYPES: DATA_ISSUE_TYPES,
    DISPLAY_RULES: DISPLAY_RULES,
    LANE_KIND: LANE_KIND,
    UNASSIGNED_LANE_KEY: LANE_KEY_UNASSIGNED,
    SECTION_KEY: SECTION_KEY,
    SECTIONS: SECTIONS,
    ROLES: ROLES,
    ERROR_CODES: { CONFLICT: WRITE_ERROR_CODES.CONFLICT, INVALID: WRITE_ERROR_CODES.INVALID,
      FORBIDDEN: ERROR_CODES.FORBIDDEN, INTERNAL: ERROR_CODES.INTERNAL },
    WRITE: uiWriteConstants_(),
    WRITE_TEXT: uiWriteTexts_(),
    STATUS_COLUMNS: uiStatusColumns_(),
    STATUS_COLORS: uiStatusColors_(),
    VIEW: uiViewSettings_(),
    TEXT: uiTexts_(),
    RISK_TEXT: uiRiskTexts_(),
    ISSUE_TEXT: uiIssueTexts_(),
    WEEKDAYS: ['日', '一', '二', '三', '四', '五', '六']
  };
}

/**
 * 状态看板的列：每个状态一列，1–9（含 7.已取消，R1）。
 *
 * @return {Array<{kind: string, text: string}>} 列
 */
function uiStatusColumns_() {
  return [
    { kind: STATUS_KIND.REQUIREMENT, text: '1.需求中' },
    { kind: STATUS_KIND.CONFIRMING, text: '2.待确认' },
    { kind: STATUS_KIND.TODO, text: '3.待开发' },
    { kind: STATUS_KIND.DEVELOPING, text: '4.开发中' },
    { kind: STATUS_KIND.TESTING, text: '5.测试中' },
    { kind: STATUS_KIND.DONE, text: '6.已完成' },
    { kind: STATUS_KIND.CANCELLED, text: '7.已取消' },
    { kind: STATUS_KIND.MERGED, text: '8.已合并' },
    { kind: STATUS_KIND.HOLD, text: '9.Hold' }
  ];
}

/**
 * 状态颜色：时间轴条块和状态看板列头用。6/7/8 在时间轴上统一画灰色（§3.1），看板列头仍用各自颜色区分。
 *
 * @return {Object<string, string>} 状态类别到颜色
 */
function uiStatusColors_() {
  const colors = {};
  colors[STATUS_KIND.REQUIREMENT] = '#7c6fd6';
  colors[STATUS_KIND.CONFIRMING] = '#e08a00';
  colors[STATUS_KIND.TODO] = '#3b82f6';
  colors[STATUS_KIND.DEVELOPING] = '#1d5fd1';
  colors[STATUS_KIND.TESTING] = '#0f9488';
  colors[STATUS_KIND.DONE] = '#2f9e5b';
  colors[STATUS_KIND.CANCELLED] = '#8a94a6';
  colors[STATUS_KIND.MERGED] = '#a0a8b8';
  colors[STATUS_KIND.HOLD] = '#b8bfcc';
  colors[STATUS_KIND.UNKNOWN] = '#8a94a6';
  colors[STATUS_KIND.NONE] = '#8a94a6';
  return colors;
}

/**
 * 视图参数。
 *
 * @return {Object} 视图参数
 */
function uiViewSettings_() {
  const tab = { TIMELINE: 'timeline', KANBAN: 'kanban', RISK: 'risk', MEETING: 'meeting' };
  return {
    // 默认范围：上一周 + 本周 + 未来 3 周（§8.1）
    DEFAULT_PAST_WEEKS: 1,
    DEFAULT_TOTAL_WEEKS: 5,
    ZOOM_PRESETS: [
      { key: '2w', label: '2 周', weeks: 2 },
      { key: '4w', label: '4 周', weeks: 4 },
      { key: '8w', label: '8 周', weeks: 8 },
      { key: 'quarter', label: '季度', weeks: 13 }
    ],
    DAYS_PER_WEEK: DAYS_PER_WEEK,
    // 窗口结束放在最后一周的周日 0 点（周六结束），周日周一默认隐藏
    WEEK_END_OFFSET_DAYS: 5,
    WEEK_START_WEEKDAY: WEEK_START_WEEKDAY,
    WORK_WEEK_LAST_OFFSET: WORK_WEEK_LAST_OFFSET,
    // 实线条块的底色 = 状态色 + 透明度（8 位十六进制颜色的最后两位）
    SOLID_FILL_ALPHA: '30',
    // 按需求分组时，每个需求占的排序号区间（父行 + 子行）
    GROUP_ORDER_STEP: 1000,
    // 隐藏日期按可视范围前后各 26 周生成，滚动到离边界 4 周以内时重新生成
    HIDDEN_BUFFER_WEEKS: 26,
    HIDDEN_REGEN_MARGIN_WEEKS: 4,
    HIDDEN_WEEKDAYS: [0, 1],
    ZOOM_MIN_DAYS: 5,
    ZOOM_MAX_DAYS: 400,
    JUMP_PAD_DAYS: 2,
    // 时间轴日期表头每格至少要放下的「字宽数」：vis 的 maxMinorChars，乘以「0」的字宽（约 7px）算每格最小宽度。
    // 默认 7（约 49px）对我们「三 15」这种带中文星期的表头太宽，会在格子够放时也隔一天显示；
    // 取 4（约 28px）刚好是「三 15」的宽度，格子放不下时 vis 仍会自动隔天显示（U13）
    AXIS_MAX_MINOR_CHARS: 4,
    // 旗标、菱形、点画在当天中午，落在这一天格子的中间
    MARKER_HOUR: 12,
    // 每分钟问一次快照版本号（U4）；快照过时超过 1 分钟还没重建，就强制现读一次
    VERSION_CHECK_MS: 60000,
    STALE_REFRESH_AFTER_MS: 60000,
    TOAST_MS: 4000,
    // 时间轴悬停提示延时出现（毫秒，vis 默认 500），鼠标移上去马上拖动时不弹出
    TOOLTIP_DELAY_MS: 900,
    // 拖动松手后 vis 还会发一次 click，这段时间里的 click 不弹小卡片（R26 走查：拖完不弹任何面板）
    DRAG_CLICK_SUPPRESS_MS: 500,
    // 带「撤销」的提示显示多久；改过的字段「已保存」闪多久
    UNDO_TOAST_MS: 8000,
    SAVED_FLASH_MS: 2000,
    // 骨架加载画几条泳道、每条几个灰块
    SKELETON_LANES: 6,
    SKELETON_BARS: 3,
    // 小卡片离点击位置的距离、离窗口边缘的最小距离（像素）
    CARD_OFFSET_PX: 12,
    CARD_EDGE_PX: 8,
    STORAGE_KEY: 'opsBoard.view.v1',
    // 用户没点过周卡片开关时，窗口可视高度低于这个值（像素，1280×720 一类的小窗口）就自动折叠周卡片
    TEAM_AUTO_COLLAPSE_BELOW_PX: 760,
    TIMELINE_BOTTOM_GAP: 12,
    TIMELINE_MIN_HEIGHT: 420,
    ITEM_VERTICAL_MARGIN: 6,
    COMMENT_PREVIEW_CHARS: 140,
    DAYS_ROUNDING_FACTOR: DAYS_ROUNDING_FACTOR,
    MS_PER_DAY: 86400000,
    TAB: tab,
    TABS: [tab.TIMELINE, tab.KANBAN, tab.RISK, tab.MEETING],
    GROUP_MODES: { PERSON: 'person', REQ: 'req' },
    KIND_FILTERS: { ALL: 'all', BIZ: 'biz', TECH: 'tech' }
  };
}

/**
 * 界面文字。
 *
 * @return {Object<string, string>} 文字
 */
function uiTexts_() {
  return {
    TAB_TIMELINE: '时间轴', TAB_KANBAN: '状态看板', TAB_RISK: '风险清单', TAB_MEETING: '例会',
    TIMEZONE_CN: 'CN', TODAY: '今天', CYCLE: '周期', REFRESH: '刷新', UPDATED_AT: '更新于',
    AUTO_REFRESH: '每分钟检查是否有更新；点「刷新」立即从表格重读', UPDATING: '正在更新…', UPDATE_FAILED: '更新失败',
    LOADING: '正在读取表格…', LOAD_FAILED: '读取失败：', CONFLICT: '此需求已被他人修改，已刷新',
    MAXIMIZE: '⛶ 最大化', MAXIMIZE_SHORT: '⛶', EXIT_MAXIMIZE: '退出最大化', MAXIMIZE_HINT: '最大化：全屏查看时间轴',
    EXIT_MAXIMIZE_HINT: '退出最大化（也可以按 Esc；小卡片或信息栏开着时，第一下 Esc 先关它们）',
    LEGEND: '图例', INFO_ICON: 'ⓘ', TEAM_STRIP: '周卡片', COLLAPSED: '▸', EXPANDED: '▾', TEAM_NOW_FIXED: '本周固定产能',
    BY_PERSON: '按人', BY_REQ: '按需求', PREV_WEEK: '上一周', NEXT_WEEK: '下一周', JUMP: '跳到',
    SHOW_ALL_DATES: '显示全部日期', SHOW_ALL: '显示全部', SHOW_ALL_HINT: '管理员：临时显示 OP List 里所有需求',
    SCROLL_HINT: '拖动空白处或 Shift + 滚轮左右滚动，Ctrl + 滚轮缩放',
    FILTER_OWNER: 'Project Owner', FILTER_TECH: 'Tech Owner', FILTER_FUNC: 'Function', FILTER_KIND: '类型',
    FILTER_ALL: '全部', FILTER_BIZ: '业务需求', FILTER_TECH_WORK: '技术工作（Tech）', FILTER_ADHOC: '只看 Adhoc',
    FILTER_CLEAR: '重置筛选', FILTER_EMPTY: '没有符合筛选条件的需求',
    ADHOC: 'Adhoc', UNASSIGNED: '未分配', CAPACITY: '开发', TEMP: '临时投入', ADMIN: '管理员', UNKNOWN_PERSON: '不在配置页',
    DAYS: '天', INVEST: '投入', RELEASE: '发布', START: '开始', FROM: '起', CONFIRM_DUE: '确认截止', DONE: '完成',
    BUFFER: '缓冲', LEGEND_BUFFER: '缓冲期（不计投入）', BUFFER_NOTE: '不计入投入，拖动右端可调整发布日',
    ESTIMATED_START: '开始按人天推算', ESTIMATED_END: '结束按人天推算', CYCLE_WEEK: 'W', THIS_WEEK: '本周',
    PLAN_WINDOW: '未来 4 周计划', PENDING: '待排期',
    PENDING_HINT: '待排期 = 3.待开发但还没填有效 ETA，或 3/4/5 还没有能画上时间轴的排期日期（点卡片看详情，方便例会讨论排期）',
    PENDING_TODO_NO_ETA: '3.待开发 · 缺 ETA', PENDING_NO_DATES: '缺排期日期',
    PRIORITY: 'Priority', STATUS: '状态', OWNER: 'Project Owner', TECH: 'Tech Owner', OP: 'OP 号', NAME: 'Project Name',
    ETA: '有效 ETA', ETA_ORIGINAL: '预计发布', ETA_UPDATED: '更新发布', PLAN_START: '计划开始', MAN_DAYS: '人天',
    ADDED: '添加日期', COMMENT: 'Comment', SECTION: '分区', RULES: '显示原因', LOAD: '负载', NO_OP: '无 OP 号',
    CLOSED_TAG: '已归档', EMPTY: '暂无', NONE_TEXT: '—',
    LEGEND_UNCONFIRMED: '1/2 未确认（虚线）', LEGEND_CONFIRMED: '3/4/5 已确认（实线）', LEGEND_GREY: '6/7/8 已完成 · 已取消 · 已合并（灰）',
    LEGEND_DIAMOND: '确认截止', LEGEND_FLAG: '发布日', LEGEND_TODAY: '今天', LEGEND_ADHOC: 'Adhoc 区紧急需求，排在最前',
    KANBAN_HINT: '每个状态一列，Adhoc 在最前，其余按 Priority 从高到低；空状态列收窄成竖条，有卡片的列自动拉宽；技术组和管理员可以拖卡片改状态，点卡片看详情；已归档卡片仅管理员可拖动',
    KANBAN_OTHER: '未填状态',
    KANBAN_EMPTY_TITLE: '拖到这里可以改状态',
    KANBAN_DROP_HINT: '拖入改状态',
    KANBAN_DROP_RELEASE: '松手',
    KANBAN_DROP_TARGET_PREFIX: '松手改为 ',
    RISK_HINT: '风险组默认只列显示范围内、状态 1–5 的需求，状态未填或不准确统计全部 OP List 需求；没有风险的组收起来显示在顶部，最后一组是表格数据问题',
    RISK_ALL_CLEAR: '当前没有需要处理的风险',
    RISK_ZERO_GROUPS: '无风险项：',
    RISK_SUMMARY_PREFIX: '共 ', RISK_SUMMARY_RISK_UNIT: ' 项风险', RISK_SUMMARY_ISSUE_UNIT: ' 项数据问题',
    OVERDUE_DAYS_PREFIX: '逾期 ', WORKDAYS: ' 个工作日', DETAIL_AFTER: '明细结束 ',
    MEETING_BASELINE: '上次基线', MEETING_BASELINE_NONE: '还没有例会基线。管理员点「保存基线」后，下次例会从这里对比变化。',
    MEETING_SAVE: '保存基线', MEETING_SAVE_CONFIRM: '把 OP List 当前每条需求的状态、计划开始、预计发布、更新发布、Tech Owner 存为今天的例会基线。今天已经存过的会被覆盖。',
    MEETING_SAVED: '已保存例会基线：', MEETING_COUNT_SUFFIX: ' 条需求',
    MEETING_COMPLETED: '自上次基线以来完成了什么', MEETING_DATES: '哪些日期改了', MEETING_ADDED: '新增了哪些需求',
    MEETING_PLAN: '未来 4 周（按人）', MEETING_WHO: '谁改的', MEETING_REASON: '原因', MEETING_FIELD: '字段',
    MEETING_CHANGE: '旧值 → 新值', MEETING_PLAN_HINT: '按排期把每个需求放进它落到的周；天数按工作日平均分摊，未计入负载的只列名称',
    MEETING_EMAIL_SUFFIX: '@yamibuy.com',
    CONFIRM_OK: '确定', CONFIRM_CANCEL: '取消', ARROW: ' → ', SEPARATOR: ' · ', LIST_JOINER: '、', COLON: '：',
    EDGE_LEFT: '◀', EDGE_RIGHT: '▶', EDGE_LEFT_SOFT: '‹', EDGE_RIGHT_SOFT: '›',
    FLAG: '⚑', DIAMOND: '◆', DONE_MARK: '✓', POINT_MARK: '●', ITEMS_SUFFIX: ' 项',
    RANGE_DASH: '–', YEAR: ' 年 ', MONTH: ' 月', MONTH_SHORT: '月',
    ISSUE_TYPE: '问题', NUMBER: '编号', DETAIL: '说明', ROW_PREFIX: '第 ', ROW_SUFFIX: ' 行', PAREN_L: '（', PAREN_R: '）'
  };
}

/**
 * 风险清单各组的标题和说明（§8.3、R23）。
 *
 * @return {Object<string, {title: string, hint: string}>} 风险 key 到文字
 */
function uiRiskTexts_() {
  const texts = {};
  texts[RISK_KEYS.CONFIRM_OVERDUE] = { title: '确认逾期（业务侧）', hint: '状态 1/2，今天已过确认截止时间' };
  texts[RISK_KEYS.DEV_OVERDUE] = { title: '开发逾期（技术侧）', hint: '状态 3/4/5，今天已过有效 ETA（更新发布时间优先）' };
  texts[RISK_KEYS.NO_ETA] = { title: '没有 ETA', hint: '已确认（3/4/5）但没有预计发布时间；1/2 确认前不承诺 ETA（D10）' };
  texts[RISK_KEYS.NO_OWNER] = { title: '没有负责人', hint: 'Tech Owner 为空' };
  texts[RISK_KEYS.NO_PRIORITY] = { title: '新需求未排优先级', hint: '新增区、或上次基线之后新增的需求，Priority 不是数字' };
  texts[RISK_KEYS.STATUS_INVALID] = { title: '状态未填或不准确', hint: 'OP List 里的状态为空、或不是 1–9 可识别的状态；到状态看板「未填状态」列拖到正确状态，或点开详情补上' };
  texts[RISK_KEYS.DETAIL_AFTER_ETA] = { title: '排期明细超出发布日期', hint: '排期明细最晚的结束日晚于有效 ETA' };
  texts[RISK_KEYS.MISSING_PLAN] = { title: '缺人天或缺计划开始', hint: '没有排期明细，人天或计划开始为空；写明缺哪项、负载怎么计入（R23）' };
  texts[RISK_KEYS.OVERLOAD] = { title: '本周负载超过 100% 的人', hint: '产能负载计算上线后显示（P4）' };
  texts.DATA = { title: '数据问题', hint: '表格里需要修正的数据（R9）' };
  texts.STATUS_EMPTY = '状态为空';
  texts.STATUS_UNKNOWN = '无法识别';
  texts.MISSING = {};
  texts.MISSING[MISSING_FIELD.MAN_DAYS] = '缺人天';
  texts.MISSING[MISSING_FIELD.PLAN_START] = '缺计划开始';
  texts.MISSING[MISSING_FIELD.ETA] = '缺发布日期';
  texts.LOAD = {};
  texts.LOAD[LOAD_MODE.DETAIL] = '负载按排期明细计入';
  texts.LOAD[LOAD_MODE.DEFAULT] = '负载按默认规则计入';
  texts.LOAD[LOAD_MODE.ESTIMATED] = '负载按推算计入';
  texts.LOAD[LOAD_MODE.NONE] = '负载未计入';
  texts.RULES = {};
  texts.RULES[DISPLAY_RULES.ADHOC] = 'Adhoc';
  texts.RULES[DISPLAY_RULES.OVERLAP] = '计划与周期重叠';
  texts.RULES[DISPLAY_RULES.IN_PROGRESS] = '开发中 / 测试中';
  texts.RULES[DISPLAY_RULES.CONFIRM] = '确认截止需处理';
  texts.RULES[DISPLAY_RULES.NEW_SINCE_BASELINE] = '基线后新增';
  texts.RULES[DISPLAY_RULES.CLOSED_RECENT] = '最近归档';
  texts.RULES[DISPLAY_RULES.SHOW_ALL] = '显示全部';
  return texts;
}

/**
 * 数据问题类型的文字（R9）。
 *
 * @return {Object<string, string>} 类型到文字
 */
function uiIssueTexts_() {
  const texts = {};
  texts[DATA_ISSUE_TYPES.NO_OP_NUMBER] = '无 OP 号（OP No. 里不是 OP 号）';
  texts[DATA_ISSUE_TYPES.EMPTY_OP_NUMBER] = '无 OP 号（OP No. 为空）';
  texts[DATA_ISSUE_TYPES.DUPLICATE_OP_NUMBER] = 'OP 号重复';
  texts[DATA_ISSUE_TYPES.DUPLICATE_NUMBER] = '编号重复';
  texts[DATA_ISSUE_TYPES.UNKNOWN_PERSON] = '无法识别的人名';
  texts[DATA_ISSUE_TYPES.SAME_NAME_DEFAULT] = '同名默认';
  texts[DATA_ISSUE_TYPES.BAD_DATE] = '无法识别的日期';
  texts[DATA_ISSUE_TYPES.TEXT_PRIORITY] = 'Priority 不是数字（按没有 Priority 处理）';
  return texts;
}

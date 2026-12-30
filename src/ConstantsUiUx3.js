/**
 * 第三轮体验改进（ux3）前端用的常量和界面文字：设置弹窗（U8）、人员与权限（D26、R28）、显示范围（D27）、
 * 每周分隔线（U9）、表头标记（U10）、帮助、已归档需求（D24）、例会回顾、冲突提示（UX3-8）。
 * 和 ConstantsUi.js 一样用函数返回，运行时才引用其他文件里的常量；boardUiConstantsWithAdmin_ 把它放进 ui.UX3。
 *
 * @author William.He
 * @date 2026-12-08
 */

/**
 * 第三轮的前端常量。
 *
 * @return {Object} 常量和文字
 */
function ux3UiConstants_() {
  return {
    VIEW_DEFAULTS: VIEW_DEFAULTS,
    VIEW_RANGE: VIEW_RANGE,
    UI_DEFAULTS: UI_DEFAULTS,
    UI_VALUES: UI_VALUES,
    PEOPLE_LIMITS: PEOPLE_LIMITS,
    PEOPLE_ROLES: peopleRoleOptions_(),
    GROUP_MEMBER_ROLES: groupMemberRoles_(),
    GROUP_SEPARATOR: GROUP_SEPARATOR,
    EMAIL_PATTERN: PEOPLE_EMAIL_PATTERN.source,
    EMAIL_DOMAINS: ALLOWED_EMAIL_DOMAINS,
    // 前端检查组名是否和人名相同时，拆全名、邮箱前缀的方式（和 buildPersonLookup_ 一致）
    PERSON_WORD_PATTERN: PERSON_WORD_SEPARATOR.source,
    EMAIL_LOCAL_SEPARATOR: EMAIL_LOCAL_WORD_SEPARATOR,
    // 「＋ 添加人员」新行的默认每周天数
    NEW_PERSON_DAYS: 5,
    PEOPLE_MESSAGES: PEOPLE_MESSAGES,
    CONFIG_CONFLICT_SCOPE: CONFIG_CONFLICT_SCOPE,
    ARCHIVED_FIELD_KEYS: ARCHIVED_FIELD_KEYS,
    REOPEN_DEFAULT_STATUS: REOPEN_DEFAULT_STATUS,
    // 表头标记：哪些类型让人休息、哪些让人上班（和 CALENDAR_TYPE_EFFECT 一致），用来在本地先画出来
    CAL_OFF_TYPES: [CALENDAR_TYPES.HOLIDAY, CALENDAR_TYPES.LEAVE],
    CAL_ON_TYPES: [CALENDAR_TYPES.MAKEUP_WORK, CALENDAR_TYPES.OVERTIME],
    CAL_ALL_STAFF_TYPES: [CALENDAR_TYPES.HOLIDAY, CALENDAR_TYPES.MAKEUP_WORK, CALENDAR_TYPES.PENDING],
    CAL_PERSON_TYPES: [CALENDAR_TYPES.OVERTIME, CALENDAR_TYPES.LEAVE],
    CAL_TAGS: calendarTagTexts_(),
    // 表头状态字和下一天的日期文字之间至少留的间距（像素），不够时改用更短的写法（UX4-6）
    CAL_TAG_MIN_GAP_PX: 4,
    // 每周分隔线（U9）：可视范围前后各多算几周；周一（getDay() = 1）是表头一周的起点；底色按周序号奇偶交替
    WEEK_GRID_BUFFER_WEEKS: 1,
    WEEK_LINE_WEEKDAY: 1,
    // 「→ 计入下一周」只标在周日（getDay() = 0）：周一和后面的周二同属一个表头周和统计周（主人 12/9 答复 UX4-5 选 a）
    WEEK_NEXT_WEEKDAY: 0,
    WEEK_PARITY: 2,
    POP_EDGE_PX: 8,
    POP_OFFSET_PX: 6,
    // 交互趣味（Round 28）：冷启动第一段加载文案停留多久切第二段；完成庆祝的连击窗口、连击起点与彩屑数量
    LOADING_STAGE_SWITCH_MS: 2800,
    CELEBRATE_COMBO_WINDOW_MS: 15000,
    CELEBRATE_COMBO_MIN: 3,
    CELEBRATE_CONFETTI: 12,
    CELEBRATE_CONFETTI_COMBO: 6,
    // 开机欢迎飞行（Round 29）：按时段问候；窗口窄于该值不播放（避免遮挡小屏操作区）
    WELCOME_MIN_WIDTH: 640,
    WELCOME_GREETINGS: [
      { from: 5, to: 11, hi: '早上好', sub: '新的一天，稳稳推进' },
      { from: 11, to: 13, hi: '中午好', sub: '歇口气，再继续' },
      { from: 13, to: 18, hi: '下午好', sub: '冲刺顺利，不慌不忙' },
      { from: 18, to: 23, hi: '晚上好', sub: '辛苦啦，早点收工' },
      { from: 23, to: 5, hi: '夜深了', sub: '注意休息，明天见' }
    ],
    TAB_KEYS: { MAIL: 'mail', VIEW: 'view', UI: 'ui', PEOPLE: 'people', SOURCE: 'source' },
    TEXT: ux3UiTexts_()
  };
}

/**
 * 日期表头上的状态字（U10）：放假「假」、调休上班「班」、加班「加」、请假「请」、待定「?」。
 *
 * @return {Object<string, string>} 日历类型 → 状态字
 */
function calendarTagTexts_() {
  const tags = {};
  tags[CALENDAR_TYPES.HOLIDAY] = '假';
  tags[CALENDAR_TYPES.MAKEUP_WORK] = '班';
  tags[CALENDAR_TYPES.OVERTIME] = '加';
  tags[CALENDAR_TYPES.LEAVE] = '请';
  tags[CALENDAR_TYPES.PENDING] = '?';
  return tags;
}

/**
 * 第三轮的界面文字。
 *
 * @return {Object<string, *>} 文字
 */
function ux3UiTexts_() {
  return {
    SETTINGS_TITLE: '设置', TAB_MAIL: '汇总邮件', TAB_VIEW: '显示范围', TAB_UI: '界面', TAB_PEOPLE: '人员与权限', TAB_SOURCE: '数据源',
    LOADING_FIRST: '正在读取设置…', LOADING_FRESH: '正在读取最新设置…', READ_AT: '设置读取于 ',
    FRESH_FAILED_PREFIX: '读取失败，显示的是 ', FRESH_FAILED_SUFFIX: ' 的设置', FRESH_CHANGED: '表格里的设置有更新，这一页保留了你的输入',
    SAVE: '保存', CLOSE: '关闭', SAVING: '保存中…',
    VIEW_HINT: '打开看板、点「今天」按这里显示，全员共用。本次打开期间手动缩放、滚动的范围会保留，下次打开再按这里。',
    VIEW_DAILY: '日常（打开看板、点「今天」）', VIEW_MEETING: '例会回顾（例会页的「例会回顾」按钮）',
    VIEW_PAST: '过去', VIEW_FUTURE: '未来（本周之后）', WEEKS_SUFFIX: ' 周', VIEW_SAVED: '已保存。本页点「今天」立即生效；新打开的页面和其他人约 1 分钟后生效',
    UI_HINT: '看板打开时的动画由管理员统一开关，全员共用。关闭后新打开的看板不再播放；已打开的页面不受影响。',
    UI_WELCOME_LABEL: '看板开机欢迎动画', UI_SAVED: '已保存，新打开的看板按新设置显示',
    PEOPLE_HINT: '只有管理员能改。姓名用于排期明细和日历，已有人员的姓名不能改；邮箱只接受 @yamibuy.com、@yami.com；' +
      '分组写组名，多个用 / 隔开（例如「全组」），Tech Owner 写组名时按组员平均分配。',
    COL_NAME: '姓名', COL_FULL: '全名', COL_EMAIL: '邮箱', COL_ROLE: '角色', COL_CAP: '计入产能', COL_DAYS: '每周天数',
    COL_GROUPS: '分组', ADD_PERSON: '＋ 添加人员', DELETE: '删除', SELF_TAG: '（你）', NEW_TAG: '新',
    PEOPLE_SAVED: '已保存，看板约 1–2 分钟后按新设置显示', PEOPLE_NO_CHANGE: '没有改动', GROUPS_NOW: '现有分组：',
    GROUPS_NONE: '还没有分组', PERSONS_SUFFIX: ' 人',
    SOURCE_DATA: '数据源（需求表）', SOURCE_AUX: '辅助表格（配置、日历、排期明细、日志）', SOURCE_OPEN: '打开',
    SOURCE_HINT: '这里只显示当前连接的表格，不能切换。',
    WEEK_RANGE_SUFFIX: '（周二–周六）', WEEK_NEXT_MARK: '→', WEEK_NEXT_TIP: '周日的加班 / 调休计入下一周',
    POP_EXISTING: '这一天的标记', POP_NONE: '还没有标记', POP_ALL: '全员：', POP_PERSON_LABEL: '个人：',
    POP_PERSON: '选人', POP_NOTE: '备注（可不填）', POP_BATCH: '打开日历（批量）', POP_SAVED: '已标记：',
    POP_REMOVED: '已删除标记', POP_NOT_MATTER: '这一天按默认规则本来就是这样，不需要标记', POP_NEED_PERSON: '请先选人',
    POP_HIDDEN_HINT: '要标周日、周一：先勾「显示全部日期」，或用页头的「日历」按钮', TAG_SAVING: '保存中',
    TODAY_HIDDEN_SUFFIX: ' · 点击显示',
    TODAY_HIDDEN_TITLE: '今天所在列被隐藏（周日 / 周一默认不显示），点击展开「显示全部日期」',
    HELP_TITLE: '时间轴使用说明',
    HELP_GROUPS: [
      { title: '浏览与视图', lines: [
        '平移与缩放：拖动空白处或 Shift + 滚轮左右平移；Ctrl + 滚轮，或点 2 周 / 4 周 / 8 周 / 季度 切换范围。',
        '视角与全屏：按人 / 按需求 切换分组；点 ⛶ 最大化 进入全屏排期，Esc 逐层关闭浮窗或退出全屏。',
        '打开看板和点「今天」按设置里的显示范围展示；本次打开期间手动缩放、滚动的范围会保留。',
        '今天落在默认隐藏的周日 / 周一：红线会变成实线并加白边，底部「今天」标签变成「点击显示」，点一下直接展开今日列。'
      ] },
      { title: '条块与排期', lines: [
        '查看与拖拽：单击条块看摘要小卡片，双击条块（或点卡片「打开详情」）打开右侧信息栏；技术与管理员可拖动条块改期、跨泳道换人。'
      ] },
      { title: '产能与负载', lines: [
        '统计周口径：默认只显示周二至周六（勾「显示全部日期」可展开周日、周一）；周一加班 / 调休归当周，周日（表头带 →）归下一统计周。',
        '负载下钻：顶部「周卡片」按钮可收起 / 展开团队产能；单击左侧个人周负载块可查看当周排期构成与 ⚠ 被挤后的需求。'
      ] },
      { title: '日历标记（管理员）', lines: [
        '单击日期表头可标 假 / 班 / ? 或按人标 加 / 请；标周日、周一请先勾「显示全部日期」，或右键日期表头 / 点页头「日历」批量维护。'
      ] }
    ],
    ARCHIVED_READONLY: '已归档的需求只有管理员能修改标题、完成日期、Tech Owner、Comment，或重新打开',
    ARCHIVED_HINT: '已归档（Closed OP）：可以改标题、完成日期、Tech Owner、Comment；要继续开发请点下面的「重新打开」',
    DONE_DATE: '完成日期', DONE_REQUIRED: '完成日期必填（清空会让这条需求从看板上消失）', ARCHIVED_SAVED: '已保存到 Closed OP',
    REOPEN: '重新打开', REOPEN_TITLE: '重新打开已归档的需求', REOPEN_STATUS: '目标状态',
    REOPEN_HINT: '这条需求会从 Closed OP 移回 OP List 的 Developing，按 Priority 排序；编号不变，完成日期会清掉（变更日志里保留原值）。',
    REOPEN_OK: '确定重新打开', REOPEN_DONE: '已重新打开，放进 Developing',
    MEETING_REVIEW_PREFIX: '例会回顾：过去 ', MEETING_REVIEW_MIDDLE: ' 周 + 未来 ', MEETING_REVIEW_SUFFIX: ' 周',
    MEETING_REVIEW_HINT: '切到时间轴并最大化；周数在「设置 → 显示范围」里改',
    // 排期明细改动后发布日期跟着同步（D28，主人 12/8）：日期变了才提示
    RELEASE_SYNCED: '已保存，发布日期同步为 ', RELEASE_RESTORED: '已撤销，发布日期恢复为 ',
    CONFLICT_LOADING: '此需求已被他人修改，正在读取最新数据…',
    CONFLICT_REFRESH_FAILED: '此需求已被他人修改，读取最新数据失败，请点「刷新」',
    // 吉祥物与完成庆祝（Round 28）：值班小米的悬停提示、冷启动两段式文案、完成时轮换的轻庆祝文案
    MASCOT_IDLE: '小米值班中 · 点我跳一下 · ',
    MASCOT_SYNCING: '小米正在同步最新数据…',
    LOADING_STAGE1: '大米正在装载排期数据…',
    LOADING_STAGE2: '正在核算周产能与风险项…',
    CELEBRATE_MASCOT_TITLE: '小米为你举旗',
    CELEBRATE_ADHOC: '紧急项已完成 · 响应神速',
    CELEBRATE_COMBO: '已完成 · 今日第 {k} 项收官',
    CELEBRATE_DONE: ['已完成 · 漂亮，又落袋一项', '已完成并归档 · 稳步推进中', '已完成 · 辛苦啦，进度 +1']
  };
}

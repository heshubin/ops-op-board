/**
 * 看板写回功能（详情抽屉、排期明细编辑、新增表单、管理员按钮、拖动）用的前端常量和界面文字。
 * 和 ConstantsUi.js 一样用函数返回，运行时才引用 Constants.js 里的常量。
 *
 * @author William.He
 * @date 2026-12-01
 */

/**
 * 写回相关的前端常量。
 *
 * @return {Object} 常量：动作、可写字段、状态选项、放入区、数值上限
 */
function uiWriteConstants_() {
  const fieldKeys = {};
  Object.keys(WRITABLE_FIELDS).forEach(function (key) { fieldKeys[key] = key; });
  const zones = NEW_ITEM_ZONES.map(function (key) { return { key: key, text: SECTIONS[key] }; });
  return {
    ACTIONS: ACTIONS,
    FIELD_KEYS: fieldKeys,
    STATUS_OPTIONS: STATUS_OPTIONS,
    NEW_ITEM_STATUS_OPTIONS: NEW_ITEM_STATUS_OPTIONS,
    NEW_ITEM_DEFAULT_STATUS: NEW_ITEM_DEFAULT_STATUS,
    ZONES: zones,
    ZONE_KEYS: { ADHOC: SECTION_KEY.ADHOC, DEVELOPING: SECTION_KEY.DEVELOPING, NEW: SECTION_KEY.NEW },
    LIMITS: WRITE_LIMITS,
    ERROR_CODES: WRITE_ERROR_CODES,
    // 技术角色（含管理员）才能被排进排期明细
    SCHEDULE_ROLES: [ROLES.ADMIN, ROLES.TECH],
    ARCHIVE_KINDS: ARCHIVE_STATUS_KINDS,
    // 信息栏保存后在本地换条块颜色和线型（和 BoardData.js barStyleOf_ 同一规则）
    ACTIVE_KINDS: ACTIVE_STATUS_KINDS,
    CONFIRMED_KINDS: CONFIRMED_STATUS_KINDS,
    PERSON_SEPARATOR: PERSON_SEPARATOR,
    // 新增表单里取表格下拉规则的字段（看板数据 fieldOptions 的 key，FieldOptions.js）
    OPTION_KEYS: { FUNCTION: FIELD.FUNCTION, OWNER: FIELD.OWNER, STATUS: FIELD.STATUS },
    DAYS_DECIMAL_FACTOR: DAYS_DECIMAL_FACTOR
  };
}

/**
 * 写回相关的界面文字。
 *
 * @return {Object<string, string>} 文字
 */
function uiWriteTexts_() {
  return {
    ADD_ITEM: '＋ 新增需求', MANAGE: '管理 ▾', SORT_NOW: '手动排序', BATCH: '批量处理终态', DRAWER_CLOSE: '关闭', SAVE: '保存',
    SAVED: '已保存', NO_CHANGE: '没有改动', READ_ONLY: '你对这条需求只有查看权限', FORBIDDEN: '无权限',
    DETAIL_TITLE: '需求详情', EDIT_TITLE: '修改', RELEASE_DATE: '预计发布',
    RELEASE_HINT: '预计发布时间有值时，改动写进更新发布时间，原来的预计发布时间保留（Q2）',
    TECH_LOCKED: 'Tech Owner 由排期明细维护，请在下面的排期明细里改',
    TECH_HINT: '多人用 / 隔开，必须是配置页里的人',
    NAME_HINT: '保存后会同步更新到 OP List 的 Project Name',
    ARCHIVED_NAME_HINT: '保存后会同步更新到 Closed OP 的 Project Name',
    MAN_DAYS_LOCKED: '人天由排期明细维护，请在下面的排期明细里改',
    MAN_DAYS_HINT: '大于 0 的数字，决定负载和默认条块长度',
    MAN_DAYS_MIN: '0.1', MAN_DAYS_MAX: '1000', MAN_DAYS_STEP: '0.1',
    PRIORITY_HINT: '1–100 的数字，留空表示不设优先级；保存后按 Priority 重新排序',
    PRIORITY_STEP: 'any',
    CONFIRM_DUE_BIZ_HINT: '业务可以改自己需求的确认截止、Project Name 和 Priority',
    ARCHIVE_CONFIRM_PREFIX: '把这条需求改成「', ARCHIVE_CONFIRM_SUFFIX: '」会立即归档到 Closed OP，确认吗？',
    ARCHIVED: '已归档到 Closed OP', MOVED_POOL: '已移到 Waiting Pool', DRAG_NO_NUMBER: '这条需求还没有编号，不能拖动',
    DRAG_ARCHIVED_FORBIDDEN: '已归档的需求只有管理员能拖动调整状态',
    DRAG_ARCHIVED_HOLD: '已归档的需求不能直接拖到 9.Hold，请拖到 1–8 的状态列',
    REOPEN_CARD_CONFIRM_PREFIX: '把已归档需求重新打开并改为「', REOPEN_CARD_CONFIRM_SUFFIX: '」？会移回 OP List',
    SCHEDULE_TITLE: '排期明细', SCHEDULE_DEFAULT_HINT: '现在是按默认规则推算的结果，第一次保存会转成明细行',
    SCHEDULE_NONE_HINT: '这条需求没有可以推算的时间段，请添加人员后保存',
    SCHEDULE_ADD: '添加人员', SCHEDULE_SPLIT: '拆分时间段', SCHEDULE_AVERAGE: '平均分配', SCHEDULE_SAVE: '保存明细',
    SCHEDULE_SAVED: '排期明细已保存', SCHEDULE_TOTAL: '合计', SCHEDULE_DELETE: '删除', SCHEDULE_SPLIT_ONE: '拆分',
    SCHEDULE_NEED_PERSON: '每一行都要选人员', SCHEDULE_PERSON_PLACEHOLDER: '选择人员',
    COL_PERSON: '人员', COL_START: '开始', COL_END: '结束', COL_DAYS: '投入天数', COL_NOTE: '备注',
    SCHEDULE_CANNOT_SPLIT: '这一行只有一个工作日，不能再拆分', SCHEDULE_AVERAGE_NEED_ROWS: '先添加人员再平均分配',
    SCHEDULE_AVERAGE_TOTAL: '平均分配的总天数：', 
    MOVE_BACK: '移回 Developing', MOVE_BACK_CONFIRM: '把这条需求从 Waiting Pool 移回 Developing，并按 Priority 排序，确认吗？',
    MOVED_BACK: '已移回 Developing', 
    ADD_TITLE: '新增需求', ADD_ZONE: '放入区', ADD_ZONE_AUTO: '自动（有 Priority 进 Developing，否则进新增区）',
    ADD_SUBMIT: '添加', ADD_DONE: '已新增，编号 ', ADD_NAME_REQUIRED: 'Project Name 必填',
    ADD_OPTION_NONE: '（不填）', ADD_FUNCTION_NEEDED: '这条需求会放进 Developing，建议选择 Function（可以先不选）',
    ADD_OPTION_HINT: 'Function、Project Owner、状态的选项和 OP List 表格里的下拉选项一致',
    ADD_FUNCTION: 'Function', ADD_OP: 'OP No.', ADD_PRIORITY: 'Priority（1–100）', ADD_MAN_DAYS: '人天',
    SORT_DONE: '排序完成：移入 ', SORT_MOVED: ' 条，移动 ', SORT_SUFFIX: ' 条',
    BATCH_PREVIEW: '将处理以下需求：', BATCH_ARCHIVE: '归档到 Closed OP', BATCH_HOLD: '移到 Waiting Pool',
    BATCH_EMPTY: '没有需要处理的终态需求', BATCH_DONE: '批量处理完成：归档 ', BATCH_HELD: ' 条，移到 Waiting Pool ',
    BATCH_ERRORS: ' 条，失败 ', BATCH_CONFIRM: '确认执行吗？', DETAIL_AFTER_PREFIX: '提示：',
    OLD_VALUE: '原值', NEW_VALUE: '新值',
    SAVING: '保存中', UNDO: '撤销', UNDONE: '已撤销', DRAG_SAVED: '排期已保存', DRAG_UNCHANGED: '位置没有变化',
    ETA_DRAG_BEFORE_END: '发布日不能早于排期明细结束日',
    BUFFER_ADD_LABEL: '+缓冲', BUFFER_ADD_TIP: '加发布缓冲：向右拖到发布日',
    BUFFER_ADD_HINT: '向右拖动「+缓冲」到发布日，一次生成缓冲期',
    BUFFER_ADD_AFTER_END: '发布日需晚于工作条结束日',
    BUFFER_ADD_DONE: '已添加发布缓冲，发布日至 ',
    OPEN_DETAIL: '打开详情', SEGMENT: '这一段',
    CHANGED: '● 已改', SAVED_FIELD: '已保存', DISCARD: '放弃改动', DISCARD_CONFIRM: '有未保存的改动，确定关闭吗？',
    DISCARD_SWITCH_CONFIRM: '有未保存的改动，确定放弃这些改动并打开另一条需求吗？',
    REMOTE_CHANGED: '表格里已被他人改为 ', REMOTE_PENDING: '，保存时会提示冲突', REMOTE_REBASED: '，再点「保存」会改成你填的值',
    SCHEDULE_REMOTE_PENDING: '排期明细已被他人修改，保存时会提示冲突',
    SCHEDULE_REMOTE_REPLACED: '排期明细已被他人修改，已换成表格里的最新明细，请重新修改',
    SAVE_HINT: '改好后点「保存」一起保存', SAVE_BUSY: '保存中…',
    SAVE_PROGRESS: '时间轴已更新，正在写入表格…'
  };
}

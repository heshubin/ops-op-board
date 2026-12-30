/**
 * 看板数据（§8.0、§8.3、R2、R9、R17、R23、Q3、Q4、Q5、Q8）：
 * 读 OP List、Closed OP（只读脚本归档的行，U1）、配置、排期明细、例会基线，组装成看板条目；
 * 按 §8.0 五条规则决定显示哪些；算风险清单和数据问题。
 * 和访问者无关的部分（buildBoardBase_）存成服务端快照（Snapshot.js，D16 按 U4 改写），
 * 返回前再按访问者处理（personalizeBoard_）。
 *
 * @author William.He
 * @date 2026-12-02
 */

/**
 * 读表格并算出所有条目和显示规则命中情况。快照重建、显示全部、debugBoardSummary、邮件、每日任务共用。
 *
 * @return {Object} aux、people、model、closed、ctx（today、cycle、lookup、details、baseline）、opItems、closedItems
 */
function computeBoard_() {
  const source = openSource_();
  const aux = openAux_();
  const people = readConfigPeople_(aux);
  const params = readConfigParams_(aux);
  // 工作日历例外要先装进来：默认推算、逾期天数、负载都按它算工作日（§7）
  const calendarEntries = loadCalendar_(aux, people);
  const today = todayChinaIso_();
  const model = readOpList_(source);
  const closed = readClosedArchived_(source);
  const ctx = {
    today: today,
    cycle: buildCycle_(today, readCycleWeeks_(params)),
    lookup: buildPersonLookup_(people),
    details: readScheduleDetails_(aux),
    baseline: readLatestBaseline_(aux),
    reserveRatio: readReserveRatio_(params),
    delayNotes: readDelayNotes_(aux),
    delayStates: readAllDelayStates_()
  };
  const built = buildBoardItems_(model, closed, ctx, readOpLinks_(model), readOpLinks_(closed));
  // source、params 给设置弹窗的快照内容和显示范围用（SettingsPanel.js buildUx3Base_）
  return { source: source, aux: aux, params: params, people: people, model: model, closed: closed, ctx: ctx, opItems: built.opItems,
    closedItems: built.closedItems, calendarEntries: calendarEntries,
    // 负载用全部 OP List 需求和脚本归档的已完成项算（不只看显示出来的），滚动到别的周时数字才完整（Q4）
    load: computeLoad_(built.opItems.concat(built.closedAllItems), people, ctx),
    reminders: remindersPayload_(readReminders_(aux)) };
}

/**
 * 行记录 → 看板条目，并按显示规则标出命中的规则，再标延期。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {Object} closed readClosedArchived_ 的结果
 * @param {Object} ctx computeBoard_ 的上下文
 * @param {Object<number, Array<string>>} opLinks OP List 的 OP 号链接
 * @param {Object<number, Array<string>>} closedLinks Closed OP 的 OP 号链接
 * @return {{opItems: Array<Object>, closedAllItems: Array<Object>, closedItems: Array<Object>}} 条目
 */
function buildBoardItems_(model, closed, ctx, opLinks, closedLinks) {
  const opItems = model.requirements.map(function (record) {
    const item = buildItem_(record, ctx, false, opLinks);
    item.rules = matchDisplayRules_(item, ctx);
    return item;
  });
  const closedAllItems = closed.requirements.map(function (record) {
    const item = buildItem_(record, ctx, true, closedLinks);
    item.rules = matchClosedRules_(item, ctx);
    return item;
  });
  const closedItems = closedAllItems.filter(function (item) { return item.rules.length > 0; });
  annotateDelays_(opItems.concat(closedItems), ctx);
  return { opItems: opItems, closedAllItems: closedAllItems, closedItems: closedItems };
}

/**
 * 看板数据里和访问者无关的部分（快照存的就是它）。管理员「显示全部」时 showAll 为 true，
 * 把不满足显示规则的 OP List 需求也带上（这种不存快照，每次现读）。
 * peopleFull（带邮箱的配置页人员）只在服务端用来识别访问者，返回前端前由 personalizeBoard_ 删掉（R25）。
 *
 * @param {Object} board computeBoard_ 的结果
 * @param {boolean} showAll 是否带上不满足显示规则的需求
 * @param {number=} version 版本号（快照生成开始时间），不传时用现在
 * @return {Object} 看板数据（不含 visitor，canEditConfirmDue 未计算）
 */
function buildBoardBase_(board, showAll, version) {
  const displayed = board.opItems.filter(function (item) { return item.rules.length > 0; });
  const pending = board.opItems.filter(isPendingItem_).sort(compareItems_);
  const risks = buildRisks_(displayed, board.ctx, board.opItems);
  // 本周负载超过 100% 的人：按人列，不是按需求列（§8.3）
  risks[RISK_KEYS.OVERLOAD] = board.load.overload;
  const extra = !showAll ? [] : board.opItems.filter(function (item) { return !item.rules.length; })
    .map(function (item) {
      item.rules = [DISPLAY_RULES.SHOW_ALL];
      return item;
    });
  const items = displayed.concat(extra, board.closedItems).sort(compareItems_);
  const now = new Date();
  const ux3 = buildUx3Base_(board);
  return {
    // 第三轮：显示范围（D27）、界面设置（Round 44）、分组（D25）所有人都有；adminSettings 只留给管理员（personalizeBoard_）
    viewDefaults: ux3.viewDefaults,
    uiDefaults: ux3.uiDefaults,
    groups: ux3.groups,
    adminSettings: ux3.adminSettings,
    people: board.people.map(function (p) { return { name: p.name, fullName: p.fullName, role: p.role }; }),
    peopleFull: board.people.map(function (p) {
      return { name: p.name, fullName: p.fullName, email: p.email, role: p.role, inCapacity: p.inCapacity };
    }),
    today: board.ctx.today,
    cycle: board.ctx.cycle,
    showAll: !!showAll,
    generatedAt: Utilities.formatDate(now, CHINA_TIME_ZONE, DATETIME_FORMAT),
    version: version || now.getTime(),
    items: items,
    pending: pending,
    lanes: buildLanes_(items, board.people),
    risks: risks,
    load: board.load,
    calendar: buildCalendarPayload_(board.calendarEntries),
    reminders: board.reminders,
    dataIssues: formatDataIssues_(collectDataIssues_(board.model, board.people), board.model),
    // 新增表单的下拉选项，取 OP List 的数据验证规则，随快照缓存（FieldOptions.js）
    fieldOptions: readFieldOptions_(board.model),
    meeting: buildMeetingData_(board),
    counts: {
      requirements: board.model.requirements.length,
      displayed: displayed.length,
      closedDisplayed: board.closedItems.length
    }
  };
}

/**
 * 待排期（会议讨论用）：未归档且状态为 3/4/5，并且满足下面任一条：
 * 1) 3.待开发还没填有效 ETA（不能承诺发布日，需要会上讨论）；
 * 2) 还没有能画上时间轴的排期段（如开发中 / 测试中没填日期）。
 * 这类需求可能因为不满足显示规则而不在时间轴上，单独返回给底部「待排期」清单。
 *
 * @param {Object} item 看板条目
 * @return {boolean} 是否列入待排期
 */
function isPendingItem_(item) {
  if (item.closed || CONFIRMED_STATUS_KINDS.indexOf(item.statusKind) < 0) {
    return false;
  }
  if (item.statusKind === STATUS_KIND.TODO && !item.effectiveEta) {
    return true;
  }
  return !item.segments.length;
}

/**
 * 按访问者处理看板数据：业务只能改自己需求的确认截止时间和标题（§9），只有管理员有铃铛提醒（§8.6），
 * 带上访问者信息，删掉带邮箱的人员表。不改动传进来的 base（快照可能还要给别人用）。
 *
 * @param {Object} base buildBoardBase_ 的结果
 * @param {Object} visitor 访问者（resolveVisitor_ 同样结构）
 * @return {Object} 返回前端的看板数据
 */
function personalizeBoard_(base, visitor) {
  const lookup = buildPersonLookup_(base.peopleFull || []);
  const data = Object.assign({}, base);
  const personalizeItem = function (item) {
    const copy = Object.assign({}, item);
    copy.canEditConfirmDue = !item.closed && canActOnItem_(visitor, ACTIONS.EDIT_CONFIRM_DUE, item.owner, lookup);
    // 标题：未归档按角色（业务只能改自己的需求），已归档只有管理员能改
    copy.canEditName = item.closed ? visitor.isAdmin :
      canActOnItem_(visitor, ACTIONS.EDIT_NAME, item.owner, lookup);
    // 优先级：未归档按角色（业务只能改自己的需求），已归档不可改
    copy.canEditPriority = !item.closed &&
      canActOnItem_(visitor, ACTIONS.EDIT_PRIORITY, item.owner, lookup);
    return copy;
  };
  data.items = base.items.map(personalizeItem);
  data.pending = (base.pending || []).map(personalizeItem);
  data.reminders = visitor.isAdmin ? base.reminders : null;
  data.visitor = publicVisitor_(visitor);
  delete data.peopleFull;
  // 设置内容里有邮箱和人员表，只给管理员（D26、U8）
  if (!visitor.isAdmin) {
    delete data.adminSettings;
  }
  return data;
}

/**
 * apiGetBoardData 的返回内容。管理员勾了「显示全部」时现读表格；其他情况用快照（没有快照或 fresh 时现读并重建）。
 *
 * @param {Object} visitor 访问者
 * @param {Object} options showAll、fresh、snapshot（已经读到的快照）
 * @return {Object} 看板数据
 */
function buildBoardData_(visitor, options) {
  const opts = options || {};
  // 管理员/技术刷新或显示全部时现读表格：顺手把表格里漏补的空编号补上，避免未编号需求卡在看板上
  if (canPerform_(visitor, ACTIONS.EDIT_STATUS) && (opts.fresh || (visitor.isAdmin && opts.showAll))) {
    assignMissingNumbersSafely_(runOpts_(LOG_SOURCES.BOARD, visitor.email), '看板刷新 ');
  }
  if (visitor.isAdmin && opts.showAll) {
    return personalizeBoard_(buildBoardBase_(computeBoard_(), true), visitor);
  }
  const base = opts.fresh ? null : (opts.snapshot || readSnapshot_());
  // 旧版本生成的快照没有 pending 字段（Round 8），自动重建一次，避免上线后待排期清单空着
  const usable = base && Array.isArray(base.pending) ? base : null;
  return personalizeBoard_(usable || buildSnapshot_(), visitor);
}

/**
 * 一行记录 → 看板条目。排期明细只挂 OP List 的需求和 Closed OP 里完成日期有值的行（R17）；
 * Closed OP 脚本归档的行没有任何计划日期时，在完成日期画一个完成点。
 *
 * @param {Object} record 行记录
 * @param {Object} ctx computeBoard_ 的上下文
 * @param {boolean} isClosed 是否来自 Closed OP
 * @param {Object<number, Array<string>>} links 行号到 OP 号链接
 * @return {Object} 看板条目
 */
function buildItem_(record, ctx, isClosed, links) {
  const itemId = (isClosed ? ITEM_ID_PREFIX.CLOSED : ITEM_ID_PREFIX.OP_LIST) + record.rowNumber;
  const lanes = resolveLanes_(record.techOwner, ctx.lookup);
  const doneDate = dateIso_(record, FIELD.DONE_DATE);
  const details = record.number && (!isClosed || doneDate) ? (ctx.details[record.number] || []) : [];
  const plan = details.length ? buildDetailPlan_(details, ctx.lookup, itemId) : buildDefaultPlan_(record, lanes, itemId);
  const eta = effectiveEta_(record);
  // 发布缓冲期（D29）：只在 OP List 的、有排期明细的需求上，ETA 晚于明细最晚结束日时展示
  const buffer = !isClosed && details.length ? buildReleaseBuffer_(plan.segments, eta) : null;
  if (isClosed && doneDate && !plan.segments.length) {
    plan.segments = (lanes.length ? lanes : [unassignedLane_()]).map(function (lane, i) {
      const shape = { kind: SEGMENT_KIND.DONE, start: doneDate, end: doneDate };
      return makeSegment_(itemId, i, lane, shape, null, SEGMENT_SOURCE.DEFAULT);
    });
  }
  return {
    id: itemId,
    number: record.number,
    row: record.rowNumber,
    closed: isClosed,
    section: isClosed ? '' : record.section,
    isAdhoc: !isClosed && record.section === SECTION_KEY.ADHOC,
    name: record.name,
    func: record.func,
    isTech: record.func.toLowerCase() === TECH_FUNCTION,
    priority: record.priority,
    priorityText: record.priorityText,
    owner: record.owner,
    opNumbers: record.opNumbers,
    opRaw: record.opRaw,
    opLinks: links[record.rowNumber] || [],
    status: record.status,
    statusKind: record.statusKind,
    barStyle: barStyleOf_(record.statusKind, isClosed),
    techOwner: record.techOwner,
    lanes: lanes.map(function (lane) { return { key: lane.key, label: lane.label }; }),
    manDays: record.manDays,
    comment: record.comment,
    added: dateIso_(record, FIELD.ADDED),
    confirmDue: dateIso_(record, FIELD.CONFIRM_DUE),
    planStart: dateIso_(record, FIELD.PLAN_START),
    eta: dateIso_(record, FIELD.ETA),
    etaUpdated: dateIso_(record, FIELD.ETA_UPDATED),
    effectiveEta: eta,
    doneDate: doneDate,
    segments: plan.segments,
    buffer: buffer,
    loadMode: plan.loadMode,
    missing: plan.missing,
    hasDetails: details.length > 0,
    // 排期明细行和版本号：详情抽屉编辑明细、保存时做冲突检查用（§6.3、§11）
    details: details.map(function (detail) {
      return { person: detail.person, start: detail.start, end: detail.end, days: detail.days, note: detail.note };
    }),
    detailVersion: scheduleVersion_(details),
    canEditConfirmDue: false,
    isNew: !isClosed && isNewSinceBaseline_(record.number, ctx.baseline),
    rules: [],
    risks: []
  };
}

/**
 * OP 号格子里的链接（F 列富文本），只保留 http/https，归档和移动时保留的就是这些链接。
 *
 * @param {Object} model readOpList_ 或 readClosedOp_ 的结果
 * @return {Object<number, Array<string>>} 行号到链接列表
 */
function readOpLinks_(model) {
  const col = model.grid.fieldIndex[FIELD.OP_NO];
  const links = {};
  if (col === undefined || !model.grid.values.length) {
    return links;
  }
  // 只读了一段行时（Closed OP 只读归档行，U1），富文本也只读这一段
  const offset = model.grid.rowOffset || 0;
  const rich = model.sheet.getRange(1 + offset, col + 1, model.grid.values.length, 1).getRichTextValues();
  rich.forEach(function (cells, r) {
    const urls = [];
    (cells[0] ? cells[0].getRuns() : []).forEach(function (run) {
      const url = run.getLinkUrl();
      if (url && LINK_URL_PATTERN.test(url) && urls.indexOf(url) < 0) {
        urls.push(url);
      }
    });
    if (urls.length) {
      links[r + 1 + offset] = urls;
    }
  });
  return links;
}

/**
 * 条块样式（§3.1）：Closed OP 和 6/7/8/9 灰色；3/4/5 实线；1/2 和没填状态的虚线。
 *
 * @param {string} kind 状态类别
 * @param {boolean} isClosed 是否来自 Closed OP
 * @return {string} BAR_STYLE 之一
 */
function barStyleOf_(kind, isClosed) {
  const terminal = ACTIVE_STATUS_KINDS.indexOf(kind) < 0 && kind !== STATUS_KIND.NONE && kind !== STATUS_KIND.UNKNOWN;
  if (isClosed || terminal) {
    return BAR_STYLE.GREY;
  }
  return CONFIRMED_STATUS_KINDS.indexOf(kind) >= 0 ? BAR_STYLE.SOLID : BAR_STYLE.DASHED;
}

/**
 * §8.0 显示规则，满足任意一条就显示。9.Hold 不上看板（§3.1）。
 *
 * @param {Object} item 看板条目
 * @param {Object} ctx computeBoard_ 的上下文
 * @return {Array<string>} 命中的 DISPLAY_RULES
 */
function matchDisplayRules_(item, ctx) {
  if (item.statusKind === STATUS_KIND.HOLD) {
    return [];
  }
  const cycle = ctx.cycle;
  const rules = [];
  if (item.isAdhoc) {
    rules.push(DISPLAY_RULES.ADHOC);
  }
  // 第 2 条：计划开始到有效 ETA（含推算出来的开始或结束）和排期明细的时间段，与周期有重叠
  if (item.segments.some(function (seg) { return rangesOverlap_(seg.start, seg.end, cycle.start, cycle.end); })) {
    rules.push(DISPLAY_RULES.OVERLAP);
  }
  if (IN_PROGRESS_STATUS_KINDS.indexOf(item.statusKind) >= 0) {
    rules.push(DISPLAY_RULES.IN_PROGRESS);
  }
  // 第 4 条：确认截止落在周期内，或者已经过了确认截止还没确认（状态 1/2），都需要业务处理
  const due = item.confirmDue;
  const dueInCycle = due && rangesOverlap_(due, due, cycle.start, cycle.end);
  const dueMissed = due && due < ctx.today && UNCONFIRMED_STATUS_KINDS.indexOf(item.statusKind) >= 0;
  if (dueInCycle || dueMissed) {
    rules.push(DISPLAY_RULES.CONFIRM);
  }
  // 第 5 条：上次例会基线之后新增、还没有任何日期的需求，例会上安排；没有基线时不生效（Q8）
  if (item.isNew && !due && !item.planStart && !item.effectiveEta) {
    rules.push(DISPLAY_RULES.NEW_SINCE_BASELINE);
  }
  return rules;
}

/**
 * Closed OP 灰色项的显示规则（R2、Q4）：计划时间段和周期重叠，或者脚本归档的完成日期在上一周之后。
 *
 * @param {Object} item 看板条目
 * @param {Object} ctx computeBoard_ 的上下文
 * @return {Array<string>} 命中的 DISPLAY_RULES
 */
function matchClosedRules_(item, ctx) {
  const cycle = ctx.cycle;
  const rules = [];
  const overlap = item.segments.some(function (seg) {
    return seg.kind !== SEGMENT_KIND.DONE && rangesOverlap_(seg.start, seg.end, cycle.start, cycle.end);
  });
  if (overlap) {
    rules.push(DISPLAY_RULES.OVERLAP);
  }
  const recentFrom = addDaysIso_(cycle.start, -CLOSED_RECENT_PAST_WEEKS * DAYS_PER_WEEK);
  if (item.doneDate && item.doneDate >= recentFrom) {
    rules.push(DISPLAY_RULES.CLOSED_RECENT);
  }
  return rules;
}

/**
 * 风险清单（§8.3、R12、R23）。状态 1–5 的风险只看显示范围内的 OP List 需求；
 * 状态未填或无法识别的需求属于数据质量问题，统计全部 OP List 需求（包括不满足显示规则的）。
 * 本周负载超过 100% 由 FEAT-005 接入。
 * 同时把命中的风险 key 记到条目的 risks 上，前端卡片和条块用它标红。
 *
 * @param {Array<Object>} items 按显示规则显示的 OP List 条目
 * @param {Object} ctx computeBoard_ 的上下文
 * @param {Array<Object>=} allOpItems 全部 OP List 条目（包含未显示的需求）
 * @return {Object<string, Array<Object>>} RISK_KEYS 到风险项
 */
function buildRisks_(items, ctx, allOpItems) {
  const groups = {};
  Object.keys(RISK_KEYS).forEach(function (key) { groups[RISK_KEYS[key]] = []; });
  const seen = {};
  items.forEach(function (item) {
    item.risks = [];
    seen[item.id] = true;
    if (item.closed) {
      return;
    }
    if (isInvalidStatusItem_(item)) {
      const risk = invalidStatusRisk_(item);
      groups[RISK_KEYS.STATUS_INVALID].push(risk);
      item.risks.push(RISK_KEYS.STATUS_INVALID);
      return;
    }
    if (ACTIVE_STATUS_KINDS.indexOf(item.statusKind) < 0) {
      return;
    }
    collectItemRisks_(item, ctx).forEach(function (risk) {
      groups[risk.key].push(risk);
      item.risks.push(risk.key);
    });
  });
  // 未显示在时间轴上的 OP List 需求：状态为空或无法识别时也统计，risk.item 是给风险清单展示的快照
  (allOpItems || []).forEach(function (item) {
    if (seen[item.id] || item.closed || !isInvalidStatusItem_(item)) {
      return;
    }
    const risk = invalidStatusRisk_(item);
    risk.item = riskItemSnapshot_(item);
    item.risks = [RISK_KEYS.STATUS_INVALID];
    groups[RISK_KEYS.STATUS_INVALID].push(risk);
  });
  return groups;
}

/**
 * 条目的状态是否未填或无法识别（空、或不是 1–9 的可识别状态）。
 * @param {Object} item 看板条目
 * @return {boolean} 是否状态不准确
 */
function isInvalidStatusItem_(item) {
  return item.statusKind === STATUS_KIND.NONE || item.statusKind === STATUS_KIND.UNKNOWN;
}

/**
 * 「状态未填或不准确」风险项。
 * @param {Object} item 看板条目
 * @return {Object} 风险项
 */
function invalidStatusRisk_(item) {
  return { key: RISK_KEYS.STATUS_INVALID, itemId: item.id, empty: item.statusKind === STATUS_KIND.NONE,
    value: item.status || '' };
}

/**
 * 风险清单展示用的条目快照：只带风险表格要用的字段，避免把未显示需求的整条数据发给前端。
 * @param {Object} item 看板条目
 * @return {Object} 快照
 */
function riskItemSnapshot_(item) {
  return { id: item.id, number: item.number, opNumbers: item.opNumbers, opLinks: item.opLinks, name: item.name,
    owner: item.owner, techOwner: item.techOwner, status: item.status, statusKind: item.statusKind,
    effectiveEta: item.effectiveEta, priority: item.priority, priorityText: item.priorityText };
}

/**
 * 一条需求的风险项。
 *
 * @param {Object} item 看板条目（状态 1–5）
 * @param {Object} ctx computeBoard_ 的上下文
 * @return {Array<Object>} 风险项：key、itemId，以及 days、date、missing、loadMode 等
 */
function collectItemRisks_(item, ctx) {
  const risks = [];
  const kind = item.statusKind;
  const confirmed = CONFIRMED_STATUS_KINDS.indexOf(kind) >= 0;
  const confirmDays = UNCONFIRMED_STATUS_KINDS.indexOf(kind) >= 0 ? overdueWorkdays_(item.confirmDue, ctx.today) : 0;
  if (confirmDays > 0) {
    risks.push({ key: RISK_KEYS.CONFIRM_OVERDUE, itemId: item.id, days: confirmDays, date: item.confirmDue });
  }
  const devDays = confirmed ? overdueWorkdays_(item.effectiveEta, ctx.today) : 0;
  if (devDays > 0) {
    risks.push({ key: RISK_KEYS.DEV_OVERDUE, itemId: item.id, days: devDays, date: item.effectiveEta });
  }
  // 确认前不承诺 ETA（D10），所以「没有 ETA」只看已确认的 3/4/5
  if (confirmed && !item.effectiveEta) {
    risks.push({ key: RISK_KEYS.NO_ETA, itemId: item.id });
  }
  if (!item.lanes.length) {
    risks.push({ key: RISK_KEYS.NO_OWNER, itemId: item.id });
  }
  if (item.priority === null && !item.isAdhoc && (item.section === SECTION_KEY.NEW || item.isNew)) {
    risks.push({ key: RISK_KEYS.NO_PRIORITY, itemId: item.id });
  }
  const lastDetailEnd = item.hasDetails ? item.segments.reduce(function (max, seg) {
    return seg.end > max ? seg.end : max;
  }, '') : '';
  if (lastDetailEnd && item.effectiveEta && lastDetailEnd > item.effectiveEta) {
    risks.push({ key: RISK_KEYS.DETAIL_AFTER_ETA, itemId: item.id, date: lastDetailEnd, eta: item.effectiveEta });
  }
  // R23：没有排期明细，人天或计划开始为空；写清缺哪项、负载按推算计入还是未计入
  const missingPlan = item.missing.filter(function (field) { return field !== MISSING_FIELD.ETA; });
  if (!item.hasDetails && missingPlan.length) {
    risks.push({ key: RISK_KEYS.MISSING_PLAN, itemId: item.id, missing: missingPlan, loadMode: item.loadMode });
  }
  return risks;
}

/**
 * 数据问题（R9，风险清单最后一组）：把 collectDataIssues_ 的结果拍平成一个列表，附上需求名。
 *
 * @param {Object} issues collectDataIssues_ 的结果
 * @param {Object} model readOpList_ 的结果
 * @return {Array<Object>} type、number 或 numbers、row、name、field、value、resolvedTo
 */
function formatDataIssues_(issues, model) {
  const nameOf = {};
  model.requirements.forEach(function (row) { nameOf[row.rowNumber] = row.name; });
  const list = [];
  const push = function (type, item, extra) {
    list.push(Object.assign({ type: type, number: item.number, row: item.row, name: nameOf[item.row] || '' }, extra));
  };
  issues.noOpNumber.forEach(function (item) { push(DATA_ISSUE_TYPES.NO_OP_NUMBER, item, { value: item.raw }); });
  issues.emptyOpNumber.forEach(function (item) { push(DATA_ISSUE_TYPES.EMPTY_OP_NUMBER, item, {}); });
  Object.keys(issues.duplicateOpNumbers).forEach(function (op) {
    list.push({ type: DATA_ISSUE_TYPES.DUPLICATE_OP_NUMBER, numbers: issues.duplicateOpNumbers[op], value: op });
  });
  Object.keys(issues.duplicateNumbers).forEach(function (number) {
    list.push({ type: DATA_ISSUE_TYPES.DUPLICATE_NUMBER, number: number, rows: issues.duplicateNumbers[number] });
  });
  issues.unknownPersons.forEach(function (item) {
    push(DATA_ISSUE_TYPES.UNKNOWN_PERSON, item, { field: item.field, value: item.name });
  });
  issues.sameNameDefaults.forEach(function (item) {
    push(DATA_ISSUE_TYPES.SAME_NAME_DEFAULT, item, { field: item.field, value: item.name, resolvedTo: item.resolvedTo });
  });
  issues.badDates.forEach(function (item) { push(DATA_ISSUE_TYPES.BAD_DATE, item, { field: item.field, value: item.text }); });
  issues.textPriorities.forEach(function (item) { push(DATA_ISSUE_TYPES.TEXT_PRIORITY, item, { value: item.text }); });
  return list;
}

/**
 * 按人泳道（Q5）：计入产能的人始终有泳道；其他人（James、Aiden、William 等）和配置页以外的人名、
 * 「未分配」只在条目里有他们的段时才列出，前端再按周期或可视范围判断显示不显示。
 *
 * @param {Array<Object>} items 要显示的条目
 * @param {Array<Object>} people readConfigPeople_ 的结果
 * @return {Array<Object>} 泳道：key、label、kind、inCapacity、role
 */
function buildLanes_(items, people) {
  const used = new Map();
  const markUsed = function (key, label) {
    if (!used.has(key)) {
      used.set(key, label);
    }
  };
  items.forEach(function (item) {
    item.segments.forEach(function (seg) { markUsed(seg.lane, seg.laneLabel); });
    // 只有确认截止、没有段的需求，菱形画在它的 Tech Owner（没有就是未分配）泳道上
    if (!item.segments.length && item.confirmDue) {
      (item.lanes.length ? item.lanes : [unassignedLane_()]).forEach(function (lane) { markUsed(lane.key, lane.label); });
    }
  });
  const lanes = people.filter(function (p) { return p.inCapacity; }).map(function (p) { return personLane_(p); });
  people.forEach(function (p) {
    if (!p.inCapacity && used.has(LANE_KEY_PERSON_PREFIX + p.email)) {
      lanes.push(personLane_(p));
    }
  });
  used.forEach(function (label, key) {
    if (key.indexOf(LANE_KEY_RAW_PREFIX) === 0) {
      lanes.push({ key: key, label: label, kind: LANE_KIND.RAW, inCapacity: false, role: '' });
    }
  });
  if (used.has(LANE_KEY_UNASSIGNED)) {
    lanes.push({ key: LANE_KEY_UNASSIGNED, label: LANE_UNASSIGNED_LABEL, kind: LANE_KIND.UNASSIGNED, inCapacity: false, role: '' });
  }
  return lanes;
}

/**
 * 配置页人员的泳道。
 *
 * @param {Object} person 配置页人员
 * @return {Object} 泳道
 */
function personLane_(person) {
  return {
    key: LANE_KEY_PERSON_PREFIX + person.email,
    label: person.fullName || person.name,
    kind: LANE_KIND.PERSON,
    inCapacity: person.inCapacity,
    role: person.role
  };
}

/**
 * 条目排序：Adhoc 最前并保持业务添加时的顺序（D18、§10）；其次 Priority 从高到低，没有 Priority 的在后；
 * Closed OP 灰色项放最后。
 *
 * @param {Object} a 条目
 * @param {Object} b 条目
 * @return {number} 比较结果
 */
function compareItems_(a, b) {
  if (a.isAdhoc !== b.isAdhoc) {
    return a.isAdhoc ? -1 : 1;
  }
  if (a.closed !== b.closed) {
    return a.closed ? 1 : -1;
  }
  const pa = a.priority === null ? -Infinity : a.priority;
  const pb = b.priority === null ? -Infinity : b.priority;
  if (!a.isAdhoc && pa !== pb) {
    return pb > pa ? 1 : -1;
  }
  return a.row - b.row;
}

/**
 * 维护入口。每个函数第一行调用 requireAdmin_()（R22），只有管理员、编辑器运行或定时触发能跑通。
 * 运行方式见 FEAT-001 findings：Playwright 打开 /dev 页面用 google.script.run 调用，或在编辑器里点「运行」。
 *
 * @author William.He
 * @date 2026-11-30
 */

/**
 * 连通性检查：返回两张表的标题和时区、脚本时区、配置页人数和参数。
 *
 * @return {Object} 检查结果
 */
function ping() {
  requireAdmin_();
  const source = openSource_();
  const aux = openAux_();
  const people = readConfigPeople_(aux);
  const scriptTimeZone = Session.getScriptTimeZone();
  const roleCounts = {};
  people.forEach(function (p) {
    roleCounts[p.role] = (roleCounts[p.role] || 0) + 1;
  });
  const result = {
    sourceId: source.getId(),
    sourceTitle: source.getName(),
    sourceTimeZone: source.getSpreadsheetTimeZone(),
    auxId: aux.getId(),
    auxTitle: aux.getName(),
    auxTimeZone: aux.getSpreadsheetTimeZone(),
    scriptTimeZone: scriptTimeZone,
    chinaNow: Utilities.formatDate(new Date(), scriptTimeZone, DATETIME_FORMAT),
    activeUser: getActiveEmail_(),
    effectiveUser: String(Session.getEffectiveUser().getEmail() || ''),
    configPeopleCount: people.length,
    roleCounts: roleCounts,
    capacityPeople: people.filter(function (p) { return p.inCapacity; }).map(function (p) { return p.fullName; }),
    params: readConfigParams_(aux)
  };
  console.log(JSON.stringify(result));
  return result;
}

/**
 * 按配置页规则识别一个邮箱的身份，只读配置，不访问任何人（Q7）。
 *
 * @param {string} email 要识别的邮箱
 * @return {Object} 身份：email、name、shortName、role、inConfig
 */
function debugIdentity(email) {
  requireAdmin_();
  const identity = resolveIdentity_(email);
  console.log(JSON.stringify(identity));
  return identity;
}

/**
 * 表格模型快照（任务 5）：每个分区的行范围和需求数、被忽略的无名称行、数据问题（R9）、编号计数器、Closed OP 末行。
 *
 * @return {Object} 快照
 */
function debugSnapshot() {
  requireAdmin_();
  const source = openSource_();
  const aux = openAux_();
  const model = readOpList_(source);
  const closed = readClosedOp_(source);
  const issues = collectDataIssues_(model, readConfigPeople_(aux));
  const result = {
    sections: Object.keys(model.sections).map(function (key) { return summarizeSection_(model, key); }),
    requirementCount: model.requirements.length,
    ignoredRows: model.rows.filter(function (row) { return !row.hasName && !row.isBlank; })
      .map(function (row) { return { row: row.rowNumber, section: SECTIONS[row.section], a: row.numberText }; }),
    noOpNumber: issues.noOpNumber.map(function (item) { return item.number; }),
    noOpNumberDetail: issues.noOpNumber,
    emptyOpNumber: issues.emptyOpNumber,
    duplicateOpNumbers: issues.duplicateOpNumbers,
    duplicateNumbers: issues.duplicateNumbers,
    unknownPersons: issues.unknownPersons,
    sameNameDefaults: issues.sameNameDefaults,
    badDates: issues.badDates,
    textPriorities: issues.textPriorities,
    counter: {
      config: readNumberCounter_(aux),
      opListMax: maxNumber_(model.rows),
      closedOpMax: maxNumber_(closed.rows)
    },
    closedOp: { rows: closed.rows.length, requirements: closed.requirements.length, lastDataRow: closed.lastDataRow }
  };
  console.log(JSON.stringify(result));
  return result;
}

/**
 * 看板数据摘要（任务 10）：周期、每条显示规则命中的编号、显示的需求和它们的段、Closed OP 灰色项、
 * 「缺人天或缺计划开始」（R23）和其他风险项命中的编号，用来和表格读数手工核对。
 *
 * @return {Object} 摘要
 */
function debugBoardSummary() {
  requireAdmin_();
  const board = computeBoard_();
  const displayed = board.opItems.filter(function (item) { return item.rules.length > 0; });
  const risks = buildRisks_(displayed, board.ctx, board.opItems);
  const ruleHits = {};
  Object.keys(DISPLAY_RULES).forEach(function (key) { ruleHits[DISPLAY_RULES[key]] = []; });
  displayed.forEach(function (item) {
    item.rules.forEach(function (rule) { ruleHits[rule].push(item.number); });
  });
  const riskHits = {};
  Object.keys(risks).forEach(function (key) {
    riskHits[key] = risks[key].map(function (risk) { return describeRisk_(risk, board.opItems); });
  });
  const result = {
    today: board.ctx.today,
    cycle: { start: board.ctx.cycle.start, end: board.ctx.cycle.end, weeks: board.ctx.cycle.weeks },
    baseline: board.ctx.baseline ? { date: board.ctx.baseline.date, count: board.ctx.baseline.count } : null,
    opRequirementCount: board.model.requirements.length,
    displayedCount: displayed.length,
    ruleHits: ruleHits,
    displayed: displayed.map(describeItem_),
    closedDisplayed: board.closedItems.map(describeItem_),
    holdExcluded: board.opItems.filter(function (item) { return item.statusKind === STATUS_KIND.HOLD; })
      .map(function (item) { return item.number; }),
    risks: riskHits
  };
  console.log(JSON.stringify(result));
  return result;
}

/**
 * 一个看板条目的核对摘要：编号、状态、规则、日期、每段「泳道 开始~结束 天数」。
 *
 * @param {Object} item 看板条目
 * @return {Object} 摘要
 */
function describeItem_(item) {
  return {
    number: item.number,
    row: item.row,
    status: item.status,
    rules: item.rules,
    techOwner: item.techOwner,
    manDays: item.manDays,
    confirmDue: item.confirmDue,
    planStart: item.planStart,
    eta: item.effectiveEta,
    doneDate: item.doneDate,
    loadMode: item.loadMode,
    segments: item.segments.map(function (seg) {
      return seg.laneLabel + ' ' + seg.kind + ' ' + seg.start + '~' + seg.end + (seg.days === null ? '' : ' ' + seg.days);
    })
  };
}

/**
 * 一条风险项的核对摘要。
 *
 * @param {Object} risk 风险项
 * @param {Array<Object>} items 所有 OP List 条目
 * @return {Object} 编号和风险的附加信息
 */
function describeRisk_(risk, items) {
  const item = items.find(function (it) { return it.id === risk.itemId; }) || risk.item;
  return Object.assign({ number: item ? item.number : '' }, risk, { itemId: undefined, item: undefined });
}

/**
 * 一个分区的行范围和需求数。
 *
 * @param {Object} model readOpList_ 的结果
 * @param {string} key 分区 key
 * @return {Object} 分区摘要
 */
function summarizeSection_(model, key) {
  const section = model.sections[key];
  const rows = model.requirements.filter(function (row) { return row.section === key; });
  return {
    title: section.title,
    titleRow: section.titleRow,
    headerRow: section.headerRow || null,
    endRow: section.endRow,
    requirementCount: rows.length,
    firstRequirementRow: rows.length ? rows[0].rowNumber : null,
    lastRequirementRow: rows.length ? rows[rows.length - 1].rowNumber : null
  };
}

/**
 * 立即补编号（任务 6）。日志来源 = 维护。
 *
 * @return {{assigned: Array<Object>, counter: number}} 编号结果
 */
function runNumberingNow() {
  requireAdmin_();
  const result = assignMissingNumbers_(runOpts_(LOG_SOURCES.MAINTENANCE));
  console.log(JSON.stringify(result));
  return result;
}

/**
 * 立即排序：新增区移入 + Developing 排序（任务 7）。日志来源 = 维护。
 *
 * @return {Object} 排序结果
 */
function runSortNow() {
  requireAdmin_();
  const result = sortDevelopment_(runOpts_(LOG_SOURCES.MAINTENANCE));
  console.log(JSON.stringify(result));
  return result;
}

/**
 * 批量处理终态（任务 8）。只有明确传 false 才真正执行，其他情况一律只预览。
 *
 * @param {boolean} dryRun 是否只预览
 * @return {Object} 预览清单或处理结果
 */
function runBatchTerminal(dryRun) {
  requireAdmin_();
  const result = processBatchTerminal_(dryRun !== false, runOpts_(LOG_SOURCES.MAINTENANCE));
  console.log(JSON.stringify(result));
  return result;
}

/**
 * 重建触发器（任务 9、21，体验升级 U2、U3）：先删本项目的 onSourceEdit、dailyJob、digestTick、onSourceChange、
 * snapshotTick 触发器，再建测试副本的编辑触发器和 onChange 触发器、每天 07:00（中国时间）的定时任务、
 * 每小时一次的汇总邮件判断和每分钟一次的快照检查。
 * P5 起按当前环境的 SOURCE_SPREADSHEET_ID 安装：测试项目装在测试副本，正式项目装在正式表。
 *
 * @return {{removed: number, triggers: Array<Object>}} 删除的个数和现有触发器
 */
function installTriggers() {
  requireAdmin_();
  assertEnvSheetAllowed_(SOURCE_SPREADSHEET_ID);
  const handlers = [TRIGGER_HANDLERS.ON_EDIT, TRIGGER_HANDLERS.DAILY, TRIGGER_HANDLER_DIGEST,
    TRIGGER_HANDLER_SNAPSHOT_TICK, TRIGGER_HANDLER_SOURCE_CHANGE];
  let removed = 0;
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (handlers.indexOf(trigger.getHandlerFunction()) >= 0) {
      ScriptApp.deleteTrigger(trigger);
      removed += 1;
    }
  });
  ScriptApp.newTrigger(TRIGGER_HANDLERS.ON_EDIT).forSpreadsheet(SOURCE_SPREADSHEET_ID).onEdit().create();
  ScriptApp.newTrigger(TRIGGER_HANDLERS.DAILY).timeBased()
    .everyDays(DAILY_JOB_EVERY_DAYS).atHour(DAILY_JOB_HOUR).inTimezone(CHINA_TIME_ZONE).create();
  // 汇总邮件每小时判断一次要不要发（D23）；改频率只改配置页，不用重建触发器
  ScriptApp.newTrigger(TRIGGER_HANDLER_DIGEST).timeBased().everyHours(DIGEST_EVERY_HOURS).create();
  // 看板快照（U2、U3）：增删行这类编辑触发器发现不了的改动由 onChange 标记过时；每分钟检查一次，过时才重建
  ScriptApp.newTrigger(TRIGGER_HANDLER_SOURCE_CHANGE).forSpreadsheet(SOURCE_SPREADSHEET_ID).onChange().create();
  ScriptApp.newTrigger(TRIGGER_HANDLER_SNAPSHOT_TICK).timeBased().everyMinutes(SNAPSHOT_TICK_EVERY_MINUTES).create();
  const result = { removed: removed, triggers: describeTriggers_() };
  console.log(JSON.stringify(result));
  return result;
}

/**
 * 列出本项目的触发器，并检查有没有指向正式表的。
 *
 * @return {{triggers: Array<Object>, productionTriggerCount: number}} 触发器清单
 */
function listTriggers() {
  requireAdmin_();
  const triggers = describeTriggers_();
  const result = {
    env: ENV_CONFIG.name,
    triggers: triggers,
    productionTriggerCount: triggers.filter(function (t) { return t.sourceId === PRODUCTION_SPREADSHEET_ID; }).length
  };
  console.log(JSON.stringify(result));
  return result;
}

/**
 * 触发器描述。定时触发器的运行时刻 API 读不到，附上安装时用的配置值。
 *
 * @return {Array<Object>} 触发器列表
 */
function describeTriggers_() {
  return ScriptApp.getProjectTriggers().map(function (trigger) {
    const handler = trigger.getHandlerFunction();
    const item = {
      id: trigger.getUniqueId(),
      handler: handler,
      eventType: String(trigger.getEventType()),
      triggerSource: String(trigger.getTriggerSource()),
      sourceId: trigger.getTriggerSourceId() || ''
    };
    if (handler === TRIGGER_HANDLERS.DAILY) {
      item.configuredHour = DAILY_JOB_HOUR;
      item.configuredTimeZone = CHINA_TIME_ZONE;
    }
    if (handler === TRIGGER_HANDLER_DIGEST) {
      item.configuredEveryHours = DIGEST_EVERY_HOURS;
    }
    if (handler === TRIGGER_HANDLER_SNAPSHOT_TICK) {
      item.configuredEveryMinutes = SNAPSHOT_TICK_EVERY_MINUTES;
    }
    return item;
  });
}

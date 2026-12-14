/**
 * FEAT-005 的维护入口（都先 requireAdmin_()，R22）：看负载、看日历和延期状态、立即跑每日任务、立即发汇总邮件。
 * 运行方式同 Maintenance.js：Playwright 打开 /dev 页面用 google.script.run 调用，或在编辑器里点「运行」。
 *
 * @author William.He
 * @date 2026-12-01
 */

/** debugLoad 只列本周期前后这几周，数字多了不好核对 */
const DEBUG_LOAD_PAST_WEEKS = 1;
const DEBUG_LOAD_FUTURE_WEEKS = 3;

/**
 * 每人每周负载（任务 18）：可用天数、排期天数、百分比、级别、Adhoc 天数和预留、被挤出的需求，
 * 外加团队汇总（固定产能 / 临时投入）和本周超载的人。用来和手算对照。
 *
 * @return {Object} 负载摘要
 */
function debugLoad() {
  requireAdmin_();
  const board = computeBoard_();
  const load = board.load;
  const from = addDaysIso_(board.ctx.cycle.start, -DEBUG_LOAD_PAST_WEEKS * DAYS_PER_WEEK);
  const to = addDaysIso_(board.ctx.cycle.end, DEBUG_LOAD_FUTURE_WEEKS * DAYS_PER_WEEK);
  const weeks = load.weeks.filter(function (weekStart) { return weekStart >= from && weekStart <= to; });
  const result = {
    today: board.ctx.today,
    cycle: { start: board.ctx.cycle.start, end: board.ctx.cycle.end },
    currentWeek: load.currentWeek,
    reserveRatio: load.reserveRatio,
    weeks: weeks,
    people: load.people.map(function (lane) {
      const rows = {};
      weeks.forEach(function (weekStart) {
        const cell = lane.weeks[weekStart];
        rows[weekStart] = 'avail=' + cell.avail + ' days=' + cell.days + ' pct=' + (cell.pct === null ? '-' : cell.pct) +
          ' level=' + cell.level + ' adhoc=' + cell.adhoc + ' reserve=' + cell.reserve +
          ' parts=[' + cell.parts.map(function (p) { return p.number + ':' + p.days + (p.adhoc ? 'A' : ''); }).join(',') + ']' +
          (cell.squeezed.length ? ' squeezed=' + cell.squeezed.map(function (s) { return s.number + '(P' + s.priority + ',' + s.days + ')'; }).join(',') : '');
      });
      return { label: lane.label, role: lane.role, inCapacity: lane.inCapacity, display: lane.display, weeks: rows };
    }),
    team: weeks.reduce(function (out, weekStart) { out[weekStart] = load.team[weekStart]; return out; }, {}),
    overload: load.overload.map(function (o) {
      return o.label + ' ' + o.weekStart + ' ' + o.days + '/' + o.avail + ' ' + o.pct + '%';
    })
  };
  console.log(JSON.stringify(result));
  return result;
}

/**
 * 工作日历和每人当周可用天数（任务 17）：日历页读到的例外，和本周期每周每个技术人员的可用天数。
 *
 * @return {Object} 日历摘要
 */
function debugCalendar() {
  requireAdmin_();
  const aux = openAux_();
  const people = readConfigPeople_(aux);
  const entries = loadCalendar_(aux, people);
  const cycle = buildCycle_(todayChinaIso_(), readCycleWeeks_(readConfigParams_(aux)));
  const available = {};
  people.filter(function (p) { return p.role === ROLES.TECH || p.role === ROLES.ADMIN; }).forEach(function (person) {
    available[person.fullName || person.name] = cycle.weekList.map(function (week) {
      return week.start + '=' + availableDays_(person.email, week.start);
    });
  });
  const result = {
    entries: entries.map(function (e) {
      return e.date + ' ' + e.type + ' ' + (e.person || CALENDAR_LOG.ALL_STAFF) + (e.unknown ? ' (人员不认识)' : '') + (e.note ? ' ' + e.note : '');
    }),
    payload: buildCalendarPayload_(entries),
    cycle: { start: cycle.start, end: cycle.end },
    available: available
  };
  console.log(JSON.stringify(result));
  return result;
}

/**
 * 延期状态（任务 19）：延期标注页最近一次修改，和脚本属性里每个需求已顺延的天数。
 *
 * @return {Object} 延期摘要
 */
function debugDelay() {
  requireAdmin_();
  const result = { notes: readDelayNotes_(openAux_()), states: readAllDelayStates_(), today: todayChinaIso_() };
  console.log(JSON.stringify(result));
  return result;
}

/**
 * 立即跑每日任务（任务 19、20）：补编号、排序、确认逾期顺延、Adhoc 兜底扫描、Waiting Pool 提醒。
 *
 * @return {Object} dailyJob 的结果
 */
function runDailyJobNow() {
  requireAdmin_();
  return dailyJob();
}

/**
 * 立即发汇总邮件（任务 21 补证）。force 为 true 时不看频率、星期、小时，收件人仍然只能是白名单里的 William。
 *
 * @param {boolean} force 是否忽略发送计划
 * @return {Object} 发送结果
 */
function runDigestNow(force) {
  requireAdmin_();
  const result = sendDigest_(runOpts_(LOG_SOURCES.MAINTENANCE), force === true);
  console.log(JSON.stringify(result));
  return result;
}

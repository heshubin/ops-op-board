/**
 * 工作日历（§7、D13、D22、R10、R12）：周期计算、默认工作日判断、工作日计数和加减。
 * 日期一律是 yyyy-MM-dd 纯日期，按 UTC 日历做加减，不受脚本时区和表格时区影响。
 * 默认规则是周二到周六上班；FEAT-005 接入工作日历页的例外（放假、调休上班、加班、请假，待定按默认）。
 *
 * @author William.He
 * @date 2026-12-01
 */

/**
 * 纯日期 → UTC 0 点的 Date，只用于日历加减。
 *
 * @param {string} iso yyyy-MM-dd
 * @return {Date} UTC 0 点
 */
function isoToUtcDate_(iso) {
  const parts = String(iso).split('-').map(Number);
  return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
}

/**
 * UTC 0 点的 Date → 纯日期。
 *
 * @param {Date} date 日期
 * @return {string} yyyy-MM-dd
 */
function utcDateToIso_(date) {
  return Utilities.formatDate(date, 'UTC', ISO_DATE_FORMAT);
}

/**
 * 纯日期加减天数。
 *
 * @param {string} iso yyyy-MM-dd
 * @param {number} days 天数，可以是负数
 * @return {string} yyyy-MM-dd
 */
function addDaysIso_(iso, days) {
  const date = isoToUtcDate_(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return utcDateToIso_(date);
}

/**
 * 星期几，0 = 周日。
 *
 * @param {string} iso yyyy-MM-dd
 * @return {number} 0–6
 */
function weekdayOfIso_(iso) {
  return isoToUtcDate_(iso).getUTCDay();
}

/**
 * 默认规则下是不是工作日（周二到周六，D13）。放假、调休上班等例外在 isWorkday_ 里叠加。
 *
 * @param {string} iso yyyy-MM-dd
 * @return {boolean} 是工作日时为 true
 */
function isDefaultWorkday_(iso) {
  return DEFAULT_WORK_WEEKDAYS.indexOf(weekdayOfIso_(iso)) >= 0;
}

/**
 * 本次执行用的工作日历例外（§7）。computeBoard_ 和 dailyJob 读完工作日历页后调用 setCalendar_ 装进来；
 * 没装时只有默认规则（周二到周六上班）。global 是全员例外，personal 是某个人（邮箱）的例外，
 * 值为 true 表示当天上班、false 表示休息；待定不影响计算，所以不进来。
 */
const CALENDAR_STATE_ = { global: {}, personal: {} };

/**
 * 装入工作日历例外。同一天多条时后写的覆盖先写的；个人例外优先于全员例外。
 *
 * @param {Array<{date: string, type: string, email: string}>} entries readCalendarEntries_ 的结果
 * @return {void}
 */
function setCalendar_(entries) {
  CALENDAR_STATE_.global = {};
  CALENDAR_STATE_.personal = {};
  (entries || []).forEach(function (entry) {
    const effect = CALENDAR_TYPE_EFFECT[entry.type];
    if (effect !== CALENDAR_EFFECT.ON && effect !== CALENDAR_EFFECT.OFF) {
      return;
    }
    const works = effect === CALENDAR_EFFECT.ON;
    if (!entry.email) {
      CALENDAR_STATE_.global[entry.date] = works;
      return;
    }
    CALENDAR_STATE_.personal[entry.email] = CALENDAR_STATE_.personal[entry.email] || {};
    CALENDAR_STATE_.personal[entry.email][entry.date] = works;
  });
}

/**
 * 当天上班吗：默认规则 → 全员例外（放假、调休上班）→ 个人例外（加班、请假）。
 *
 * @param {string} iso yyyy-MM-dd
 * @param {string=} email 看某个人时传邮箱，不传表示全员日历
 * @return {boolean} 上班时为 true
 */
function isWorkday_(iso, email) {
  let works = isDefaultWorkday_(iso);
  if (CALENDAR_STATE_.global[iso] !== undefined) {
    works = CALENDAR_STATE_.global[iso];
  }
  const own = email ? CALENDAR_STATE_.personal[email] : null;
  if (own && own[iso] !== undefined) {
    works = own[iso];
  }
  return works;
}

/**
 * 一周的全部日子：周二到周六，加上归到这一周的前面的周日、周一（R10）。
 * 周日、周一默认休息，只有调休上班或加班时才会算上班。
 *
 * @param {string} weekStart 这一周的周二
 * @return {Array<string>} 7 天，按日期升序
 */
function weekDaysOf_(weekStart) {
  const days = [];
  // 周日 = 周二往前 WEEK_START_WEEKDAY 天（周二是 2，周日是 0），一直到周六 = 周二往后 4 天
  for (let offset = -WEEK_START_WEEKDAY; offset <= WORK_WEEK_LAST_OFFSET; offset++) {
    days.push(addDaysIso_(weekStart, offset));
  }
  return days;
}

/**
 * 每人可用天数 = 当周工作日 + 加班 − 放假 − 请假（§3.3）。
 *
 * @param {string} email 人员邮箱，传空表示全员日历
 * @param {string} weekStart 这一周的周二
 * @return {number} 可用天数
 */
function availableDays_(email, weekStart) {
  return weekDaysOf_(weekStart).filter(function (day) { return isWorkday_(day, email); }).length;
}

/**
 * 某天所属那一周的周二（R10）：周二到周六往前找本周二；周日、周一算到下一个周二那周。
 *
 * @param {string} iso yyyy-MM-dd
 * @return {string} 那一周的周二
 */
function weekStartIso_(iso) {
  // 相对周二的偏移：周二 0 … 周六 4，周日 5，周一 6
  const offset = (weekdayOfIso_(iso) - WEEK_START_WEEKDAY + DAYS_PER_WEEK) % DAYS_PER_WEEK;
  return offset > WORK_WEEK_LAST_OFFSET ? addDaysIso_(iso, DAYS_PER_WEEK - offset) : addDaysIso_(iso, -offset);
}

/**
 * 周期（D22、R10）：本周二起若干周，每周周二到周六。
 *
 * @param {string} todayIso 中国时间今天
 * @param {number} weeks 周数
 * @return {{start: string, end: string, weeks: number, weekList: Array<Object>}} 周期
 */
function buildCycle_(todayIso, weeks) {
  const start = weekStartIso_(todayIso);
  const weekList = [];
  for (let i = 0; i < weeks; i++) {
    const weekStart = addDaysIso_(start, i * DAYS_PER_WEEK);
    weekList.push({ index: i + 1, start: weekStart, end: addDaysIso_(weekStart, WORK_WEEK_LAST_OFFSET) });
  }
  return { start: start, end: weekList[weekList.length - 1].end, weeks: weeks, weekList: weekList };
}

/**
 * 配置页「周期周数」，不是正整数时用默认 4 周。
 *
 * @param {Object<string, *>} params readConfigParams_ 的结果
 * @return {number} 周数
 */
function readCycleWeeks_(params) {
  const weeks = Number(params[CONFIG_PARAMS.CYCLE_WEEKS]);
  return Number.isInteger(weeks) && weeks > 0 ? weeks : DEFAULT_CYCLE_WEEKS;
}

/**
 * 两个日期之间（含首尾）的工作日数。结束早于开始时为 0。
 *
 * @param {string} startIso 开始
 * @param {string} endIso 结束
 * @return {number} 工作日数
 */
function countWorkdays_(startIso, endIso) {
  let count = 0;
  let day = startIso;
  for (let i = 0; day <= endIso && i < MAX_DAY_SPAN; i++) {
    if (isWorkday_(day)) {
      count += 1;
    }
    day = addDaysIso_(day, 1);
  }
  return count;
}

/**
 * 从某天起前进或后退 n 个工作日（不含起点）。n = 0 时原样返回。
 *
 * @param {string} iso 起点
 * @param {number} n 工作日数，负数表示往前
 * @return {string} 结果日期
 */
function addWorkdays_(iso, n) {
  const step = n < 0 ? -1 : 1;
  let remaining = Math.abs(n);
  let day = iso;
  for (let i = 0; remaining > 0 && i < MAX_DAY_SPAN; i++) {
    day = addDaysIso_(day, step);
    if (isWorkday_(day)) {
      remaining -= 1;
    }
  }
  return day;
}

/**
 * 当天是工作日就返回当天，否则往前或往后找最近的工作日。
 *
 * @param {string} iso 日期
 * @param {number} direction -1 往前，1 往后
 * @return {string} 工作日
 */
function nearestWorkday_(iso, direction) {
  return isWorkday_(iso) ? iso : addWorkdays_(iso, direction);
}

/**
 * 逾期工作日数（R12）：截止日次日到今天（含）之间的工作日数，截止日没过时为 0。
 *
 * @param {string} dueIso 截止日
 * @param {string} todayIso 今天
 * @return {number} 逾期工作日数
 */
function overdueWorkdays_(dueIso, todayIso) {
  if (!dueIso || dueIso >= todayIso) {
    return 0;
  }
  return countWorkdays_(addDaysIso_(dueIso, 1), todayIso);
}

/**
 * 两个时间段有没有重叠（含首尾）。
 *
 * @param {string} aStart 第一段开始
 * @param {string} aEnd 第一段结束
 * @param {string} bStart 第二段开始
 * @param {string} bEnd 第二段结束
 * @return {boolean} 有重叠时为 true
 */
function rangesOverlap_(aStart, aEnd, bStart, bEnd) {
  return aStart <= bEnd && bStart <= aEnd;
}

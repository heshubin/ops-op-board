/**
 * 产能负载（§3.3、D8、D14，Q3、Q4、Q5）：
 * - 每人每周负载 = 当周排期天数 ÷ 可用天数。排期天数 = 每段（排期明细或默认推算）的投入天数按这个人的工作日平均分布；
 *   只画旗标或点的段没有天数，不计入（Q3）；已完成（含脚本归档的）照算（Q4）；已合并、已取消、Hold 不算。
 * - 可用天数 = 当周工作日 + 加班 − 放假 − 请假（WorkCalendar.js）。
 * - 80% 以下正常，80%–100% 黄，超过 100% 红。
 * - Adhoc 的天数先占插单预留（可用天数 × 配置比例）；预留用完且总量超过可用天数时，
 *   按 Priority 从低到高列出会被挤后的已排需求。
 * - Q5：技术角色按百分比；管理员（William）只显示天数；团队汇总分「固定产能」（计入产能 = Y）和「临时投入」（其他技术角色）。
 *
 * @author William.He
 * @date 2026-12-01
 */

/**
 * 这个条目的段算不算负载（Q4）：OP List 里状态 1–5 和 6.已完成（还没归档）；Closed OP 里脚本归档（有完成日期）的已完成项。
 *
 * @param {Object} item 看板条目
 * @return {boolean} 计入时为 true
 */
function loadEligible_(item) {
  if (item.closed) {
    return !!item.doneDate && item.statusKind === STATUS_KIND.DONE;
  }
  return ACTIVE_STATUS_KINDS.indexOf(item.statusKind) >= 0 || item.statusKind === STATUS_KIND.DONE;
}

/**
 * 配置页「插单预留比例」（D8），没填或不在 0–1 之间时用默认 20%。
 *
 * @param {Object<string, *>} params readConfigParams_ 的结果
 * @return {number} 比例
 */
function readReserveRatio_(params) {
  const text = String(params[CONFIG_PARAMS.RESERVE_RATIO] === undefined ? '' : params[CONFIG_PARAMS.RESERVE_RATIO]).trim();
  const ratio = Number(text);
  return text !== '' && isFinite(ratio) && ratio >= 0 && ratio <= 1 ? ratio : DEFAULT_RESERVE_RATIO;
}

/**
 * 泳道 key → 人员邮箱，不是配置页里的人（原样人名、未分配）返回空串。
 *
 * @param {string} laneKey 泳道 key
 * @return {string} 邮箱或空串
 */
function laneEmail_(laneKey) {
  return laneKey.indexOf(LANE_KEY_PERSON_PREFIX) === 0 ? laneKey.slice(LANE_KEY_PERSON_PREFIX.length) : '';
}

/**
 * 负载计算覆盖的每一周的周二：本周期前 LOAD_PAST_WEEKS 周到后 LOAD_FUTURE_WEEKS 周。
 *
 * @param {Object} cycle buildCycle_ 的结果
 * @return {Array<string>} 周二日期列表
 */
function loadWeekStarts_(cycle) {
  const total = LOAD_PAST_WEEKS + cycle.weeks + LOAD_FUTURE_WEEKS;
  const first = addDaysIso_(cycle.start, -LOAD_PAST_WEEKS * DAYS_PER_WEEK);
  const starts = [];
  for (let i = 0; i < total; i++) {
    starts.push(addDaysIso_(first, i * DAYS_PER_WEEK));
  }
  return starts;
}

/**
 * 把一段的投入天数按这个人的工作日平均分布；这段里一天工作日也没有（比如全在假期）时，全部记在开始日。
 *
 * @param {Object} seg 时间段（start、end、days）
 * @param {string} email 人员邮箱
 * @return {Array<{date: string, amount: number}>} 每天的天数
 */
function spreadSegment_(seg, email) {
  const workdays = [];
  for (let day = seg.start, i = 0; day <= seg.end && i < MAX_DAY_SPAN; day = addDaysIso_(day, 1), i++) {
    if (isWorkday_(day, email)) {
      workdays.push(day);
    }
  }
  if (!workdays.length) {
    return [{ date: seg.start, amount: seg.days }];
  }
  const each = seg.days / workdays.length;
  return workdays.map(function (day) { return { date: day, amount: each }; });
}

/**
 * 累加每人每周的排期天数，并记下每个需求贡献了多少（挤出需求时要用）。
 *
 * @param {Array<Object>} items 看板条目（OP List 全部，加上 Closed OP 里脚本归档的）
 * @param {Object<string, boolean>} weekSet 计算范围内的周二集合
 * @return {Object<string, Object<string, {total: number, adhoc: number, byItem: Object}>>} 邮箱 → 周二 → 累加结果
 */
function accumulateLoad_(items, weekSet) {
  const acc = {};
  items.filter(loadEligible_).forEach(function (item) {
    item.segments.forEach(function (seg) {
      const email = laneEmail_(seg.lane);
      if (!email || seg.kind !== SEGMENT_KIND.RANGE || isNil_(seg.days) || seg.days <= 0) {
        return;
      }
      spreadSegment_(seg, email).forEach(function (part) {
        const weekStart = weekStartIso_(part.date);
        if (!weekSet[weekStart]) {
          return;
        }
        acc[email] = acc[email] || {};
        const cell = acc[email][weekStart] = acc[email][weekStart] || { total: 0, adhoc: 0, byItem: {} };
        cell.total += part.amount;
        cell.adhoc += item.isAdhoc ? part.amount : 0;
        cell.byItem[item.id] = cell.byItem[item.id] || { item: item, days: 0 };
        cell.byItem[item.id].days += part.amount;
      });
    });
  });
  return acc;
}

/**
 * 负载级别（§3.3）：<80% 正常，80%–100% 黄，>100% 红。
 *
 * @param {number} days 排期天数
 * @param {number} avail 可用天数
 * @return {string} LOAD_LEVEL 之一
 */
function loadLevel_(days, avail) {
  if (days <= LOAD_EPSILON) {
    return LOAD_LEVEL.NORMAL;
  }
  // 可用天数为 0（整周请假）但还有排期，按超载处理
  if (avail <= 0 || days > avail * LOAD_OVER_RATIO + LOAD_EPSILON) {
    return LOAD_LEVEL.OVER;
  }
  return days >= avail * LOAD_WARN_RATIO - LOAD_EPSILON ? LOAD_LEVEL.WARN : LOAD_LEVEL.NORMAL;
}

/**
 * 被挤后的需求（D8）：Adhoc 用完预留、总量超过可用天数时，从 Priority 最低的已排需求开始，
 * 累加到够抵掉超出的天数为止。没有 Priority 的算最低；同样低时后加的（行号大的）先挤。
 *
 * @param {{total: number, adhoc: number, byItem: Object}} cell 这个人这一周的累加
 * @param {number} avail 可用天数
 * @param {number} reserve 插单预留天数
 * @return {Array<Object>} 被挤后的需求：itemId、number、name、priority、days
 */
function squeezedItems_(cell, avail, reserve) {
  const reserveUsedUp = cell.adhoc > 0 && cell.adhoc >= reserve - LOAD_EPSILON;
  const overflow = cell.total - avail;
  if (!reserveUsedUp || overflow <= LOAD_EPSILON) {
    return [];
  }
  const regular = Object.keys(cell.byItem).map(function (id) { return cell.byItem[id]; })
    .filter(function (entry) { return !entry.item.isAdhoc; })
    .sort(function (a, b) {
      const pa = isNil_(a.item.priority) ? -Infinity : a.item.priority;
      const pb = isNil_(b.item.priority) ? -Infinity : b.item.priority;
      return pa !== pb ? pa - pb : b.item.row - a.item.row;
    });
  const picked = [];
  let covered = 0;
  regular.forEach(function (entry) {
    if (covered >= overflow - LOAD_EPSILON) {
      return;
    }
    covered += entry.days;
    picked.push({ itemId: entry.item.id, number: entry.item.number, name: entry.item.name,
      opNumbers: entry.item.opNumbers || [], opLinks: entry.item.opLinks || [],
      priority: isNil_(entry.item.priority) ? null : entry.item.priority, days: roundLoadDays_(entry.days) });
  });
  return picked;
}

/**
 * 天数保留一位小数。
 *
 * @param {number} days 天数
 * @return {number} 四舍五入后的天数
 */
function roundLoadDays_(days) {
  return Math.round(days * LOAD_DAYS_FACTOR) / LOAD_DAYS_FACTOR;
}

/**
 * 一个人一周的负载。
 *
 * @param {Object} person 配置页人员
 * @param {string} weekStart 这一周的周二
 * @param {?Object} cell 累加结果，这周没有排期时为空
 * @param {number} reserveRatio 插单预留比例
 * @param {string} display LOAD_DISPLAY 之一
 * @return {Object} avail、days、pct、level、adhoc、reserve、squeezed、parts
 */
function personWeekLoad_(person, weekStart, cell, reserveRatio, display) {
  const avail = availableDays_(person.email, weekStart);
  const data = cell || { total: 0, adhoc: 0, byItem: {} };
  const reserve = avail * reserveRatio;
  const isPercent = display === LOAD_DISPLAY.PERCENT;
  return {
    avail: avail,
    days: roundLoadDays_(data.total),
    pct: isPercent && avail > 0 ? Math.round(data.total / avail * LOAD_PERCENT_FACTOR) : null,
    level: isPercent ? loadLevel_(data.total, avail) : LOAD_LEVEL.NONE,
    adhoc: roundLoadDays_(data.adhoc),
    reserve: roundLoadDays_(reserve),
    squeezed: isPercent ? squeezedItems_(data, avail, reserve) : [],
    parts: loadParts_(data)
  };
}

/**
 * 这一周的构成：每个需求占了多少天（天数从多到少），泳道头悬停和核对手算时用。
 *
 * @param {{byItem: Object}} data 这个人这一周的累加
 * @return {Array<{number: string, name: string, opNumbers: Array<string>, opLinks: Array<string>, days: number, adhoc: boolean}>} 构成
 */
function loadParts_(data) {
  return Object.keys(data.byItem).map(function (id) {
    const entry = data.byItem[id];
    return { number: entry.item.number, name: entry.item.name, opNumbers: entry.item.opNumbers || [],
      opLinks: entry.item.opLinks || [], days: roundLoadDays_(entry.days), adhoc: !!entry.item.isAdhoc };
  }).sort(function (a, b) { return b.days - a.days; });
}

/**
 * 全部负载（泳道头、风险清单、邮件、debugLoad 共用）。
 *
 * @param {Array<Object>} items 用来算负载的条目
 * @param {Array<Object>} people readConfigPeople_ 的结果
 * @param {Object} ctx computeBoard_ 的上下文：today、cycle、reserveRatio
 * @return {{weeks: Array<string>, currentWeek: string, reserveRatio: number, people: Array<Object>, team: Object, overload: Array<Object>}} 负载
 */
function computeLoad_(items, people, ctx) {
  const weeks = loadWeekStarts_(ctx.cycle);
  const weekSet = {};
  weeks.forEach(function (weekStart) { weekSet[weekStart] = true; });
  const acc = accumulateLoad_(items, weekSet);
  const currentWeek = weekStartIso_(ctx.today);
  const result = [];
  people.filter(function (p) { return p.role === ROLES.ADMIN || p.role === ROLES.TECH; }).forEach(function (person) {
    const own = acc[person.email] || {};
    if (!person.inCapacity && !Object.keys(own).length) {
      return;
    }
    // 技术角色按百分比；管理员（William）只显示天数（Q5、D14）
    const display = person.role === ROLES.TECH ? LOAD_DISPLAY.PERCENT : LOAD_DISPLAY.DAYS;
    const byWeek = {};
    weeks.forEach(function (weekStart) {
      byWeek[weekStart] = personWeekLoad_(person, weekStart, own[weekStart], ctx.reserveRatio, display);
    });
    result.push({ key: LANE_KEY_PERSON_PREFIX + person.email, label: person.fullName || person.name, email: person.email,
      role: person.role, inCapacity: person.inCapacity, display: display, weeks: byWeek });
  });
  return { weeks: weeks, currentWeek: currentWeek, reserveRatio: ctx.reserveRatio, people: result,
    team: buildTeamLoad_(result, weeks), overload: collectOverload_(result, currentWeek) };
}

/**
 * 团队汇总（Q5）：固定产能 = 计入产能 = Y 的人；临时投入 = 其他技术角色的实际投入天数，不含管理员。
 *
 * @param {Array<Object>} lanes computeLoad_ 里的人员负载
 * @param {Array<string>} weeks 周二列表
 * @return {Object<string, Object>} 周二 → 固定产能和临时投入
 */
function buildTeamLoad_(lanes, weeks) {
  const team = {};
  weeks.forEach(function (weekStart) {
    const row = { fixedDays: 0, fixedAvail: 0, fixedPct: null, tempDays: 0, tempPeople: [], adhocDays: 0 };
    lanes.forEach(function (lane) {
      const cell = lane.weeks[weekStart];
      if (lane.inCapacity) {
        row.fixedDays += cell.days;
        row.fixedAvail += cell.avail;
        row.adhocDays += cell.adhoc;
      } else if (lane.role === ROLES.TECH && cell.days > 0) {
        row.tempDays += cell.days;
        row.tempPeople.push(lane.label);
      }
    });
    row.fixedDays = roundLoadDays_(row.fixedDays);
    row.tempDays = roundLoadDays_(row.tempDays);
    row.adhocDays = roundLoadDays_(row.adhocDays);
    row.fixedPct = row.fixedAvail > 0 ? Math.round(row.fixedDays / row.fixedAvail * LOAD_PERCENT_FACTOR) : null;
    team[weekStart] = row;
  });
  return team;
}

/**
 * 本周负载超过 100% 的人（风险清单、邮件用）。
 *
 * @param {Array<Object>} lanes computeLoad_ 里的人员负载
 * @param {string} currentWeek 本周的周二
 * @return {Array<Object>} 超载的人：key、label、weekStart、days、avail、pct、squeezed
 */
function collectOverload_(lanes, currentWeek) {
  const list = [];
  lanes.forEach(function (lane) {
    const cell = lane.weeks[currentWeek];
    if (cell && cell.level === LOAD_LEVEL.OVER) {
      list.push({ key: RISK_KEYS.OVERLOAD, laneKey: lane.key, label: lane.label, weekStart: currentWeek, days: cell.days,
        avail: cell.avail, pct: cell.pct, squeezed: cell.squeezed });
    }
  });
  return list;
}

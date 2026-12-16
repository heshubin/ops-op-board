/**
 * 排期（§6、Q3、R8、R17）：
 * - 默认推算（没有排期明细时，§6.1）：Tech Owner 按 / 拆成泳道；时间段 = 计划开始到有效 ETA；
 *   没有计划开始时按人天往前推算 ceil(人天 ÷ 人数) 个工作日；每人天数 = 人天 ÷ 人数。缺开始或结束按 Q3。
 * - 排期明细（§6.2）：辅助表格「排期明细」页，一个需求可以有多行，每行一个人的一段。
 * 段只记日期和天数；按工作日平均分布、算每周负载在 FEAT-005 的 Load.js 做。
 *
 * @author William.He
 * @date 2026-12-01
 */

/**
 * 取一个日期字段的纯日期，没有或读不出时为空串。
 *
 * @param {Object} record 行记录
 * @param {string} key FIELD 之一
 * @return {string} yyyy-MM-dd 或空串
 */
function dateIso_(record, key) {
  const cell = record.dates[key];
  return cell && cell.iso ? cell.iso : '';
}

/**
 * 有效 ETA（§3.2）：更新发布时间有值取它，否则取预计发布时间。
 *
 * @param {Object} record 行记录
 * @return {string} yyyy-MM-dd 或空串
 */
function effectiveEta_(record) {
  return dateIso_(record, FIELD.ETA_UPDATED) || dateIso_(record, FIELD.ETA);
}

/**
 * 人天：大于 0 的数字才算，空或文字都按没有人天。
 *
 * @param {string} text 单元格文字
 * @return {?number} 人天
 */
function parseManDays_(text) {
  const trimmed = String(text === undefined || text === null ? '' : text).trim();
  const value = Number(trimmed);
  return trimmed !== '' && isFinite(value) && value > 0 ? value : null;
}

/**
 * 一格人名 → 泳道列表（R8）：认得出的按配置页的人，认不出的原样单独成泳道；同一个人只算一次。
 * 名字是分组名（例如「全组」，D25）时展开成组员，每人一条泳道，和人名混写时去重（R27）；人名优先于组名。
 *
 * @param {string} text Tech Owner 或排期明细的人员
 * @param {Object<string, Array<Object>>} lookup buildPersonLookup_ 的结果
 * @return {Array<{key: string, label: string, email: string, matched: boolean}>} 泳道
 */
function resolveLanes_(text, lookup) {
  const seen = new Set();
  const lanes = [];
  const push = function (lane) {
    if (!seen.has(lane.key)) {
      seen.add(lane.key);
      lanes.push(lane);
    }
  };
  splitPersonNames_(text).forEach(function (name) {
    const matched = matchPersonName_(name, lookup);
    const group = matched.person ? null : matchGroupName_(name, lookup);
    if (group) {
      group.members.forEach(function (person) { push(personLaneOf_(person)); });
      return;
    }
    push(matched.person ? personLaneOf_(matched.person) :
      { key: LANE_KEY_RAW_PREFIX + name.toLowerCase(), label: name, email: '', matched: false });
  });
  return lanes;
}

/**
 * 配置页里一个人的泳道（resolveLanes_ 用）。
 *
 * @param {Object} person 配置页人员
 * @return {{key: string, label: string, email: string, matched: boolean}} 泳道
 */
function personLaneOf_(person) {
  return { key: LANE_KEY_PERSON_PREFIX + person.email, label: person.fullName || person.name, email: person.email, matched: true };
}

/**
 * 没有 Tech Owner 时的「未分配」泳道。
 *
 * @return {{key: string, label: string, email: string, matched: boolean}} 泳道
 */
function unassignedLane_() {
  return { key: LANE_KEY_UNASSIGNED, label: LANE_UNASSIGNED_LABEL, email: '', matched: false };
}

/**
 * 默认推算（§6.1、Q3）。
 *
 * @param {Object} record 行记录
 * @param {Array<Object>} lanes resolveLanes_ 的结果
 * @param {string} itemId 看板条目 id
 * @return {{segments: Array<Object>, loadMode: string, missing: Array<string>}} 段、负载计入方式、缺的字段
 */
function buildDefaultPlan_(record, lanes, itemId) {
  const start = dateIso_(record, FIELD.PLAN_START);
  const eta = effectiveEta_(record);
  const manDays = parseManDays_(record.manDays);
  const perPerson = manDays === null ? null : manDays / Math.max(lanes.length, 1);
  const shape = defaultShape_(start, eta, perPerson === null ? 0 : Math.ceil(perPerson));
  const targets = lanes.length ? lanes : [unassignedLane_()];
  const segments = !shape ? [] : targets.map(function (lane, i) {
    return makeSegment_(itemId, i, lane, shape, shape.loadMode === LOAD_MODE.NONE ? null : perPerson, SEGMENT_SOURCE.DEFAULT);
  });
  const missing = [];
  if (manDays === null) {
    missing.push(MISSING_FIELD.MAN_DAYS);
  }
  if (!start) {
    missing.push(MISSING_FIELD.PLAN_START);
  }
  if (!eta) {
    missing.push(MISSING_FIELD.ETA);
  }
  return { segments: segments, loadMode: shape ? shape.loadMode : LOAD_MODE.NONE, missing: missing };
}

/**
 * 默认推算的形状（Q3）：
 * 开始 + ETA → 时间段；只有 ETA + 人天 → 往前推算开始；只有 ETA → 发布日旗标，不计负载；
 * 只有开始 + 人天 → 往后推算结束；只有开始 → 开始日一个点，不计负载；都没有 → 不上时间轴。
 *
 * @param {string} start 计划开始
 * @param {string} eta 有效 ETA
 * @param {number} span 每人工作日数 ceil(人天 ÷ 人数)，没有人天时为 0
 * @return {?Object} kind、start、end、estimatedStart、estimatedEnd、loadMode
 */
function defaultShape_(start, eta, span) {
  if (start && eta) {
    // ETA 早于开始属于表格填错，按开始日画，避免出现倒着的条块
    return { kind: SEGMENT_KIND.RANGE, start: start, end: eta < start ? start : eta,
      loadMode: span ? LOAD_MODE.DEFAULT : LOAD_MODE.NONE };
  }
  if (eta && span) {
    const lastWorkday = nearestWorkday_(eta, -1);
    return { kind: SEGMENT_KIND.RANGE, start: addWorkdays_(lastWorkday, 1 - span), end: eta,
      estimatedStart: true, loadMode: LOAD_MODE.ESTIMATED };
  }
  if (eta) {
    return { kind: SEGMENT_KIND.FLAG, start: eta, end: eta, loadMode: LOAD_MODE.NONE };
  }
  if (start && span) {
    const firstWorkday = nearestWorkday_(start, 1);
    return { kind: SEGMENT_KIND.RANGE, start: start, end: addWorkdays_(firstWorkday, span - 1),
      estimatedEnd: true, loadMode: LOAD_MODE.ESTIMATED };
  }
  if (start) {
    return { kind: SEGMENT_KIND.POINT, start: start, end: start, loadMode: LOAD_MODE.NONE };
  }
  return null;
}

/**
 * 组装一段。
 *
 * @param {string} itemId 看板条目 id
 * @param {number} index 同一条目里的序号
 * @param {Object} lane 泳道
 * @param {Object} shape 形状：kind、start、end、estimatedStart、estimatedEnd
 * @param {?number} days 投入天数，不计负载时为 null
 * @param {string} source SEGMENT_SOURCE 之一
 * @return {Object} 段
 */
function makeSegment_(itemId, index, lane, shape, days, source) {
  return {
    id: itemId + ':' + source + ':' + index,
    itemId: itemId,
    lane: lane.key,
    laneLabel: lane.label,
    kind: shape.kind,
    start: shape.start,
    end: shape.end,
    days: days === null || days === undefined ? null : Math.round(days * DAYS_ROUNDING_FACTOR) / DAYS_ROUNDING_FACTOR,
    estimatedStart: !!shape.estimatedStart,
    estimatedEnd: !!shape.estimatedEnd,
    source: source
  };
}

/**
 * 读排期明细页（§5.2），按编号分组。没有编号、没有开始或结束的行跳过。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 已打开的辅助表格
 * @return {Object<string, Array<Object>>} 编号到明细行：row、person、start、end、days、note
 */
function readScheduleDetails_(aux) {
  const table = readAuxTable_(aux, AUX_SHEETS.SCHEDULE);
  const col = table.col;
  const byNumber = {};
  table.values.forEach(function (values, i) {
    const display = table.display[i];
    const number = cellText_(display, col[SCHEDULE_HEADERS.NUMBER]);
    const start = auxDate_(values, display, col[SCHEDULE_HEADERS.START], table.timeZone);
    const end = auxDate_(values, display, col[SCHEDULE_HEADERS.END], table.timeZone);
    if (!number || !start || !end) {
      return;
    }
    byNumber[number] = byNumber[number] || [];
    byNumber[number].push({
      row: i + CONFIG_HEADER_ROW + 1,
      person: cellText_(display, col[SCHEDULE_HEADERS.PERSON]),
      start: start,
      end: end < start ? start : end,
      days: parseManDays_(cellText_(display, col[SCHEDULE_HEADERS.DAYS])),
      note: cellText_(display, col[SCHEDULE_HEADERS.NOTE])
    });
  });
  return byNumber;
}

/**
 * 辅助表格里一格日期 → 纯日期（R14），读不出为空串。
 *
 * @param {Array<*>} values 行原值
 * @param {Array<string>} display 行显示文字
 * @param {number|undefined} colIndex 列下标
 * @param {string} timeZone 辅助表格时区
 * @return {string} yyyy-MM-dd 或空串
 */
function auxDate_(values, display, colIndex, timeZone) {
  if (colIndex === undefined) {
    return '';
  }
  return readDateCell_(values[colIndex], cellText_(display, colIndex), timeZone).iso;
}

/**
 * 有排期明细时的段（§6.2）：每行一段，人员按 R8 识别，负载按明细计入。
 *
 * @param {Array<Object>} details readScheduleDetails_ 里这个编号的行
 * @param {Object<string, Array<Object>>} lookup buildPersonLookup_ 的结果
 * @param {string} itemId 看板条目 id
 * @return {{segments: Array<Object>, loadMode: string, missing: Array<string>}} 段、负载计入方式、缺的字段（明细不提示）
 */
function buildDetailPlan_(details, lookup, itemId) {
  const segments = details.map(function (detail, i) {
    const lane = resolveLanes_(detail.person, lookup)[0] || unassignedLane_();
    const shape = { kind: SEGMENT_KIND.RANGE, start: detail.start, end: detail.end };
    return makeSegment_(itemId, i, lane, shape, detail.days, SEGMENT_SOURCE.DETAIL);
  });
  return { segments: segments, loadMode: LOAD_MODE.DETAIL, missing: [] };
}

/**
 * 发布缓冲期（D29）：有排期明细且有效 ETA 晚于明细最晚结束日时，晚的这段只展示、不计入投入和负载。
 * 只算工作日；缓冲天数按全员工作日历算（周二到周六 + 放假/调休）。至少有 1 个工作日才显示。
 * 按人视图画在「最晚结束者」的泳道，所以这里记下最晚结束那段所在的泳道 key。
 *
 * @param {Array<Object>} segments 明细段
 * @param {string} eta 有效 ETA
 * @return {?{start: string, end: string, workdays: number, lane: string}} 缓冲期，没有时 null
 */
function buildReleaseBuffer_(segments, eta) {
  if (!eta || !segments.length) {
    return null;
  }
  let lastEnd = '';
  let lane = '';
  segments.forEach(function (seg) {
    if (seg.kind !== SEGMENT_KIND.RANGE || seg.end <= lastEnd) {
      return;
    }
    lastEnd = seg.end;
    lane = seg.lane;
  });
  if (!lastEnd || lastEnd >= eta) {
    return null;
  }
  const start = addDaysIso_(lastEnd, 1);
  const workdays = countWorkdays_(start, eta);
  if (workdays < 1) {
    return null;
  }
  return { start: start, end: eta, workdays: workdays, lane: lane };
}

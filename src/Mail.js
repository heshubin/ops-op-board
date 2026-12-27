/**
 * 汇总邮件（D23、§8.6、R15）：
 * - digestTick 由每小时触发器调用（先 requireAdmin_()），读配置页「邮件频率 / 发送星期 / 发送时间」判断这一小时要不要发；
 *   同一时段（中国时间的日期 + 小时）只发一次，最后发送的时段记在脚本属性里。
 * - 内容：未处理提醒、确认逾期、开发逾期、未来一周发布、本周负载超过 100% 的人、看板链接；没有内容只写一句「本期无待处理事项」。
 * - 收件人 = 配置页里的管理员，再经 MAIL_WHITELIST 过滤（测试期间只能是 william.he@yamibuy.com）。
 * - 管理员在设置面板改频率（apiSaveSettings），写配置页参数块并记日志，立即生效；不需要重建触发器。
 *
 * @author William.He
 * @date 2026-12-01
 */

/**
 * 读配置页里的邮件设置，填错或没填时回到默认（每周二 9 点）。
 *
 * @param {Object<string, *>} params readConfigParams_ 的结果
 * @return {{frequency: string, weekday: string, hour: number}} 设置
 */
function readMailSettings_(params) {
  const frequencies = Object.keys(MAIL_FREQUENCY).map(function (key) { return MAIL_FREQUENCY[key]; });
  const frequency = String(params[CONFIG_PARAMS.MAIL_FREQUENCY] || '').trim();
  const weekday = String(params[CONFIG_PARAMS.MAIL_WEEKDAY] || '').trim();
  const hourText = String(params[CONFIG_PARAMS.MAIL_HOUR] === undefined ? '' : params[CONFIG_PARAMS.MAIL_HOUR]).trim();
  const hour = Number(hourText);
  return {
    frequency: frequencies.indexOf(frequency) >= 0 ? frequency : MAIL_DEFAULTS.FREQUENCY,
    weekday: MAIL_WEEKDAYS.indexOf(weekday) >= 0 ? weekday : MAIL_DEFAULTS.WEEKDAY,
    hour: hourText !== '' && Number.isInteger(hour) && hour >= MAIL_HOUR_RANGE.MIN && hour <= MAIL_HOUR_RANGE.MAX ?
      hour : MAIL_DEFAULTS.HOUR
  };
}

/**
 * 这一小时要不要发（同一时段只发一次）。
 *
 * @param {{frequency: string, weekday: string, hour: number}} settings 邮件设置
 * @param {Date} now 现在
 * @return {{send: boolean, reason: string, period: string}} 结论、不发的原因、本时段
 */
function digestDecision_(settings, now) {
  const period = Utilities.formatDate(now, CHINA_TIME_ZONE, MAIL_PERIOD_FORMAT);
  const chinaHour = Number(Utilities.formatDate(now, CHINA_TIME_ZONE, MAIL_HOUR_FORMAT));
  const chinaWeekday = MAIL_WEEKDAYS[weekdayOfIso_(Utilities.formatDate(now, CHINA_TIME_ZONE, ISO_DATE_FORMAT))];
  if (settings.frequency === MAIL_FREQUENCY.OFF) {
    return { send: false, reason: 'off', period: period };
  }
  if (chinaHour !== settings.hour) {
    return { send: false, reason: 'not-send-hour', period: period };
  }
  if (settings.frequency === MAIL_FREQUENCY.WEEKLY && chinaWeekday !== settings.weekday) {
    return { send: false, reason: 'not-send-weekday', period: period };
  }
  if (PropertiesService.getScriptProperties().getProperty(MAIL_LAST_PERIOD_PROP) === period) {
    return { send: false, reason: 'already-sent', period: period };
  }
  return { send: true, reason: '', period: period };
}

/**
 * 看板链接：优先读脚本属性 MAIL_BOARD_URL；测试环境没配时用测试部署链接，正式环境必须配置。
 *
 * @return {string} 看板链接
 */
function mailBoardUrl_() {
  const configured = envProperty_(ENV_PROP_KEYS.MAIL_BOARD_URL);
  if (configured) {
    return configured;
  }
  if (isProdEnv_()) {
    const deployedUrl = ScriptApp.getService().getUrl();
    if (deployedUrl) {
      return deployedUrl;
    }
    throw new Error('正式环境缺少脚本属性 MAIL_BOARD_URL，且 Web 应用尚未部署');
  }
  return MAIL_BOARD_URL;
}

/**
 * 收件人：配置页里的管理员，再经白名单过滤（R15）。
 *
 * @param {Array<Object>} people readConfigPeople_ 的结果
 * @return {Array<string>} 邮箱
 */
function digestRecipients_(people) {
  return people.filter(function (p) { return p.role === ROLES.ADMIN; })
    .map(function (p) { return p.email; })
    .filter(function (email) { return MAIL_WHITELIST.indexOf(email) >= 0; });
}

/**
 * 汇总内容：每一块是标题 + 若干行；全部为空时 empty = true。
 *
 * @param {Object} board computeBoard_ 的结果（含 load）
 * @return {{sections: Array<{title: string, lines: Array<string>}>, empty: boolean}} 内容
 */
function buildDigestContent_(board) {
  const ctx = board.ctx;
  const displayed = board.opItems.filter(function (item) { return item.rules.length > 0; });
  const risks = buildRisks_(displayed, ctx, board.opItems);
  const byId = {};
  board.opItems.forEach(function (item) { byId[item.id] = item; });
  const name = function (item) { return item.number + ' ' + item.name; };
  const overdueLine = function (risk, label) {
    return name(byId[risk.itemId]) + ' · ' + label + ' ' + risk.date + ' · ' + MAIL_TEXT.OVERDUE_PREFIX + risk.days + MAIL_TEXT.WORKDAYS;
  };
  const releaseEnd = addDaysIso_(ctx.today, MAIL_RELEASE_AHEAD_DAYS);
  const releases = board.opItems.filter(function (item) {
    return ACTIVE_STATUS_KINDS.indexOf(item.statusKind) >= 0 && item.effectiveEta >= ctx.today && item.effectiveEta <= releaseEnd;
  }).sort(function (a, b) { return a.effectiveEta < b.effectiveEta ? -1 : 1; });
  const sections = [
    { title: MAIL_TEXT.TITLE_REMINDERS, lines: board.reminders.items.filter(function (r) { return r.status !== REMINDER_STATUS.DONE; })
      .map(function (r) { return r.content; }) },
    { title: MAIL_TEXT.TITLE_CONFIRM_OVERDUE, lines: risks[RISK_KEYS.CONFIRM_OVERDUE].map(function (r) { return overdueLine(r, FIELD_LABELS.CONFIRM_DUE); }) },
    { title: MAIL_TEXT.TITLE_DEV_OVERDUE, lines: risks[RISK_KEYS.DEV_OVERDUE].map(function (r) { return overdueLine(r, FIELD_LABELS.ETA); }) },
    { title: MAIL_TEXT.TITLE_RELEASE, lines: releases.map(function (item) {
      return name(item) + ' · ' + MAIL_TEXT.ETA_LABEL + item.effectiveEta + (item.techOwner ? ' · ' + item.techOwner : '');
    }) },
    { title: MAIL_TEXT.TITLE_OVERLOAD, lines: board.load.overload.map(function (o) {
      return o.label + ' · ' + MAIL_TEXT.LOAD_LABEL + o.pct + '%（' + o.days + ' / ' + o.avail + CALENDAR_LOG.DAYS_SUFFIX + '）';
    }) }
  ].filter(function (section) { return section.lines.length > 0; });
  return { sections: sections, empty: sections.length === 0 };
}

/**
 * 把汇总内容排成纯文本和 HTML 两份（表格里的文字都转义，不会当成标签）。
 *
 * @param {{sections: Array<Object>, empty: boolean}} content buildDigestContent_ 的结果
 * @return {{text: string, html: string}} 正文
 */
function renderDigestBody_(content) {
  const textLines = [];
  const htmlParts = [];
  if (content.empty) {
    textLines.push(MAIL_TEXT.EMPTY);
    htmlParts.push('<p>' + escapeHtml_(MAIL_TEXT.EMPTY) + '</p>');
  }
  content.sections.forEach(function (section) {
    textLines.push('', section.title + '（' + section.lines.length + '）');
    htmlParts.push('<h3 style="margin:16px 0 6px">' + escapeHtml_(section.title) + '（' + section.lines.length + '）</h3><ul>');
    section.lines.forEach(function (line) {
      textLines.push(MAIL_TEXT.BULLET + line);
      htmlParts.push('<li>' + escapeHtml_(line) + '</li>');
    });
    htmlParts.push('</ul>');
  });
  const boardUrl = mailBoardUrl_();
  textLines.push('', MAIL_TEXT.LINK_LABEL + boardUrl);
  htmlParts.push('<p><a href="' + escapeHtml_(boardUrl) + '">' + escapeHtml_(MAIL_TEXT.LINK_LABEL) + '看板</a></p>');
  return { text: textLines.join('\n'), html: htmlParts.join('') };
}

/**
 * 发汇总邮件。force 为 true 时不看频率、星期、小时和「同一时段只发一次」（手动补证用），也不改最后发送时段。
 *
 * @param {{logSource: string, operator: string}} opts 日志来源和操作人
 * @param {boolean} force 是否忽略发送计划
 * @return {Object} 结果：sent、reason、to、subject、period、sections
 */
function sendDigest_(opts, force) {
  const aux = openAux_();
  const people = readConfigPeople_(aux);
  const settings = readMailSettings_(readConfigParams_(aux));
  const decision = force ? { send: true, reason: '', period: Utilities.formatDate(new Date(), CHINA_TIME_ZONE, MAIL_PERIOD_FORMAT) } :
    digestDecision_(settings, new Date());
  if (!decision.send) {
    return { sent: false, reason: decision.reason, period: decision.period, settings: settings };
  }
  const recipients = digestRecipients_(people);
  if (!recipients.length) {
    return { sent: false, reason: MAIL_TEXT.NO_RECIPIENT, period: decision.period, settings: settings };
  }
  const board = computeBoard_();
  const content = buildDigestContent_(board);
  const body = renderDigestBody_(content);
  const prefix = isProdEnv_() ? MAIL_TEXT.PROD_SUBJECT_PREFIX : MAIL_TEXT.SUBJECT_PREFIX;
  const subject = prefix + Utilities.formatDate(new Date(), CHINA_TIME_ZONE, MAIL_SUBJECT_TIME_FORMAT) +
    MAIL_TEXT.TIME_SUFFIX;
  MailApp.sendEmail({ to: recipients.join(','), subject: subject, body: body.text, htmlBody: body.html });
  if (!force) {
    PropertiesService.getScriptProperties().setProperty(MAIL_LAST_PERIOD_PROP, decision.period);
  }
  appendChangeLog_(aux, [logEntry_(opts, '', MAIL_LOG.SENT_FIELD, '', subject + ' → ' + recipients.join(','), MAIL_LOG.SENT_REASON)]);
  return { sent: true, to: recipients, subject: subject, period: decision.period, empty: content.empty,
    sections: content.sections.map(function (s) { return s.title + '：' + s.lines.length; }), settings: settings };
}

/**
 * 每小时触发器入口：按配置判断这一小时要不要发汇总邮件。
 *
 * @return {Object} sendDigest_ 的结果
 */
function digestTick() {
  requireAdmin_();
  const result = sendDigest_(runOpts_(LOG_SOURCES.SCHEDULED), false);
  console.log(JSON.stringify(result));
  return result;
}

/**
 * 设置面板「汇总邮件」页需要的内容：当前设置、收件人、最后发送的时段、可选项。
 * apiGetSettings 已移到 SettingsPanel.js（第三轮 U8），在这些字段上再加显示范围、人员表、数据源。
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} aux 辅助表格
 * @return {Object} 设置
 */
function settingsPayload_(aux) {
  const settings = readMailSettings_(readConfigParams_(aux));
  return {
    frequency: settings.frequency,
    weekday: settings.weekday,
    hour: settings.hour,
    recipients: digestRecipients_(readConfigPeople_(aux)),
    lastPeriod: PropertiesService.getScriptProperties().getProperty(MAIL_LAST_PERIOD_PROP) || '',
    options: { frequencies: MAIL_FREQUENCY, weekdays: MAIL_WEEKDAYS, hours: MAIL_HOUR_RANGE }
  };
}

/**
 * 管理员保存邮件设置：写配置页参数块并记日志，立即生效。
 *
 * @param {{frequency: string, weekday: string, hour: (number|string)}} input 新设置
 * @return {Object} {ok, data} 或 {ok: false, error}
 */
function apiSaveSettings(input) {
  return runApi_('apiSaveSettings', function (visitor) {
    requireAction_(visitor, ACTIONS.EDIT_CONFIG);
    const next = normalizeMailSettings_(input || {});
    return withScriptLock_(function () {
      const aux = openAux_();
      const before = readMailSettings_(readConfigParams_(aux));
      const opts = runOpts_(LOG_SOURCES.BOARD, visitor.email);
      const changes = [
        { param: CONFIG_PARAMS.MAIL_FREQUENCY, old: before.frequency, now: next.frequency },
        { param: CONFIG_PARAMS.MAIL_WEEKDAY, old: before.weekday, now: next.weekday },
        { param: CONFIG_PARAMS.MAIL_HOUR, old: before.hour, now: next.hour }
      ].filter(function (change) { return String(change.old) !== String(change.now); });
      changes.forEach(function (change) { writeConfigParam_(aux, change.param, change.now); });
      appendChangeLog_(aux, changes.map(function (change) {
        return logEntry_(opts, '', MAIL_LOG.SETTINGS_FIELD + '：' + change.param, change.old, change.now, MAIL_LOG.SETTINGS_REASON);
      }));
      return settingsPayload_(aux);
    });
  });
}

/**
 * 校验设置面板传来的值。
 *
 * @param {Object} input 前端输入
 * @return {{frequency: string, weekday: string, hour: number}} 整理后的设置
 */
function normalizeMailSettings_(input) {
  const frequencies = Object.keys(MAIL_FREQUENCY).map(function (key) { return MAIL_FREQUENCY[key]; });
  if (frequencies.indexOf(input.frequency) < 0) {
    throw invalidError_(SETTINGS_MESSAGES.FREQUENCY_INVALID);
  }
  if (MAIL_WEEKDAYS.indexOf(input.weekday) < 0) {
    throw invalidError_(SETTINGS_MESSAGES.WEEKDAY_INVALID);
  }
  const hour = Number(input.hour);
  if (String(input.hour).trim() === '' || !Number.isInteger(hour) || hour < MAIL_HOUR_RANGE.MIN || hour > MAIL_HOUR_RANGE.MAX) {
    throw invalidError_(SETTINGS_MESSAGES.HOUR_INVALID);
  }
  return { frequency: input.frequency, weekday: input.weekday, hour: hour };
}

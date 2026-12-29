/**
 * 看板快照（体验升级 U2、U3、U4、R24、R25）：
 * 把看板数据里和访问者无关的部分（buildBoardBase_）压缩后分块存进 CacheService，状态存在脚本属性。
 * - 所有走脚本锁的写入、编辑触发器、onChange 触发器把快照标记为过时；
 * - 每分钟的 snapshotTick 先只看脚本属性和一个缓存键判断是否过时，没过时直接返回，过时才读表格重建；
 * - 打开页面（doGet）和 apiGetBoardData 读快照，按访问者处理后返回；「刷新」按钮强制现读重建。
 * 写接口一律不用快照，仍然现读表格、现查权限（D9、R22）。
 *
 * @author William.He
 * @date 2026-12-02
 */

/**
 * 标记快照过时：只写一个脚本属性，很快，可以放进编辑触发器和写入接口。
 *
 * @return {void}
 */
function markSnapshotDirty_() {
  PropertiesService.getScriptProperties().setProperty(SNAP_PROPS.DIRTY_AT, String(Date.now()));
}

/**
 * 读快照状态（一次读完全部脚本属性）。
 *
 * @return {{dirtyAt: number, builtFrom: number, builtAt: number, buildStarted: number, date: string, chunks: number}} 状态
 */
function snapshotState_() {
  const props = PropertiesService.getScriptProperties().getProperties();
  const num = function (key) { return Number(props[key]) || 0; };
  return {
    dirtyAt: num(SNAP_PROPS.DIRTY_AT),
    builtFrom: num(SNAP_PROPS.BUILT_FROM),
    builtAt: num(SNAP_PROPS.BUILT_AT),
    buildStarted: num(SNAP_PROPS.BUILD_STARTED),
    date: props[SNAP_PROPS.DATE] || '',
    chunks: num(SNAP_PROPS.CHUNKS)
  };
}

/**
 * 快照第 index 块的缓存键。键里带生成开始时间，新旧两次重建不会互相覆盖。
 *
 * @param {number} builtFrom 生成开始时间
 * @param {number} index 块序号
 * @return {string} 缓存键
 */
function snapshotChunkKey_(builtFrom, index) {
  return SNAP_CACHE_KEY_PREFIX + builtFrom + ':' + index;
}

/**
 * 快照是否过时（U3）。以下任一情况算过时：生成之后又有改动；还没生成过或缓存丢了；跨过了中国时间零点；
 * 离上次生成超过 10 分钟。只读脚本属性和一个缓存键，不打开任何表格。
 *
 * @param {Object=} state snapshotState_ 的结果，不传时自己读
 * @return {boolean} 过时为 true
 */
function snapshotIsStale_(state) {
  const s = state || snapshotState_();
  if (!s.chunks || s.dirtyAt > s.builtFrom || s.date !== todayChinaIso_() || Date.now() - s.builtAt > SNAP_FORCE_REBUILD_MS) {
    return true;
  }
  return CacheService.getScriptCache().get(snapshotChunkKey_(s.builtFrom, 0)) === null;
}

/**
 * 现读表格重建快照：算出和访问者无关的看板数据 → JSON → gzip → base64 → 分块存进缓存，再更新状态。
 * 只有比现在发布的快照更新时才更新状态，慢的旧重建不会盖掉新的。
 *
 * @return {Object} buildBoardBase_ 的结果
 */
function buildSnapshot_() {
  const startedAt = Date.now();
  const base = buildBoardBase_(computeBoard_(), false, startedAt);
  const json = JSON.stringify(base);
  const gz = Utilities.gzip(Utilities.newBlob(json, SNAP_BLOB.JSON_TYPE, SNAP_BLOB.NAME));
  const text = Utilities.base64Encode(gz.getBytes());
  const entries = {};
  let count = 0;
  for (let offset = 0; offset < text.length; offset += SNAP_CHUNK_CHARS) {
    entries[snapshotChunkKey_(startedAt, count)] = text.slice(offset, offset + SNAP_CHUNK_CHARS);
    count += 1;
  }
  entries[SNAP_PEOPLE_KEY] = JSON.stringify(base.peopleFull);
  const cache = CacheService.getScriptCache();
  cache.putAll(entries, SNAP_CACHE_TTL_SECONDS);
  if (startedAt > snapshotState_().builtFrom) {
    const props = {};
    props[SNAP_PROPS.BUILT_FROM] = String(startedAt);
    props[SNAP_PROPS.BUILT_AT] = String(Date.now());
    props[SNAP_PROPS.DATE] = base.today;
    props[SNAP_PROPS.CHUNKS] = String(count);
    PropertiesService.getScriptProperties().setProperties(props);
  }
  return base;
}

/**
 * 读快照：取全部块、拼起来、解压、解析。没有快照或缺块时返回 null。
 *
 * @return {?Object} buildBoardBase_ 的结果
 */
function readSnapshot_() {
  const s = snapshotState_();
  if (!s.chunks) {
    return null;
  }
  const keys = [];
  for (let i = 0; i < s.chunks; i++) {
    keys.push(snapshotChunkKey_(s.builtFrom, i));
  }
  const got = CacheService.getScriptCache().getAll(keys);
  if (keys.some(function (key) { return !got[key]; })) {
    return null;
  }
  const text = keys.map(function (key) { return got[key]; }).join('');
  const blob = Utilities.newBlob(Utilities.base64Decode(text), SNAP_BLOB.GZIP_TYPE, SNAP_BLOB.NAME);
  return JSON.parse(Utilities.ungzip(blob).getDataAsString(SNAP_BLOB.CHARSET));
}

/**
 * 快照里存的配置页人员表（R25：读路径的身份识别用它，不再每次打开辅助表格）。没有时返回 null。
 *
 * @return {?Array<Object>} 人员表
 */
function readSnapshotPeople_() {
  const text = CacheService.getScriptCache().get(SNAP_PEOPLE_KEY);
  return text ? JSON.parse(text) : null;
}

/**
 * 读路径的访问者：快照里有人员表就用它识别，没有就现读配置页（R25）。
 *
 * @param {Array<Object>=} people 已经拿到的人员表
 * @return {Object} resolveVisitor_ 同样结构的访问者
 */
function resolveSnapshotVisitor_(people) {
  const list = people || readSnapshotPeople_();
  return list ? resolveVisitorFromPeople_(list) : resolveVisitor_();
}

/**
 * 当前快照的版本号（生成开始时间）。
 *
 * @return {number} 版本号，没有快照时为 0
 */
function snapshotVersion_() {
  return snapshotState_().builtFrom;
}

/**
 * 每分钟的定时任务（U3、R24）。第一步只读脚本属性和一个缓存键判断是否过时，没过时直接返回，
 * 不读表格、不重建，节省每天的触发器时长配额。过时才查管理员并重建。
 *
 * @return {void}
 */
function snapshotTick() {
  const state = snapshotState_();
  if (!snapshotIsStale_(state)) {
    return;
  }
  requireAdmin_();
  // 上一次重建还没结束（重建要 8–17 秒，下一分钟的任务可能已经开始）时不重复重建
  if (Date.now() - state.buildStarted < SNAP_BUILD_GUARD_MS) {
    return;
  }
  PropertiesService.getScriptProperties().setProperty(SNAP_PROPS.BUILD_STARTED, String(Date.now()));
  // 重建前把表格里漏补的空编号补上（例如历史行、触发器漏掉的编辑），补完再读表格生成快照
  const numbered = assignMissingNumbersSafely_(runOpts_(LOG_SOURCES.SCHEDULED), 'snapshotTick ');
  const startedAt = Date.now();
  buildSnapshot_();
  console.log(JSON.stringify({ rebuilt: true, numbered: numbered ? numbered.assigned.length : 0, ms: Date.now() - startedAt }));
}

/**
 * 测试副本的 onChange 触发器：插入、删除、移动行这类编辑触发器发现不了的改动，把快照标记为过时。
 * 只认测试副本的事件，其他来源直接返回。
 *
 * @param {Object} e 变更事件
 * @return {void}
 */
function onSourceChange(e) {
  if (!e || !e.source || typeof e.source.getId !== 'function' || e.source.getId() !== SOURCE_SPREADSHEET_ID) {
    return;
  }
  markSnapshotDirty_();
  numberRowsAfterStructureChange_(e);
}

/**
 * 维护函数：快照状态（各脚本属性、块数、是否过时）。clear 为 true 时先清掉缓存，用来制造冷启动。
 *
 * @param {boolean=} clear 是否清缓存
 * @return {Object} 状态
 */
function debugSnapshotState(clear) {
  requireAdmin_();
  const before = snapshotState_();
  if (clear === true) {
    const keys = [SNAP_PEOPLE_KEY];
    for (let i = 0; i < before.chunks; i++) {
      keys.push(snapshotChunkKey_(before.builtFrom, i));
    }
    CacheService.getScriptCache().removeAll(keys);
  }
  const state = snapshotState_();
  const result = Object.assign({ stale: snapshotIsStale_(state), cleared: clear === true, now: Date.now(),
    hasChunk0: CacheService.getScriptCache().get(snapshotChunkKey_(state.builtFrom, 0)) !== null }, state);
  console.log(JSON.stringify(result));
  return result;
}

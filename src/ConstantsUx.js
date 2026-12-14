/**
 * 体验升级（2026-12-02）的服务端常量：看板快照（U2、U3、R24）的缓存键、分块大小、有效期、重建间隔、
 * 脚本属性名和触发器函数名。和 Constants.js 是一套常量，拆开只是为了控制文件长度。
 *
 * @author William.He
 * @date 2026-12-02
 */

/** 快照存在 CacheService 里的键前缀：snap:<生成开始时间>:<块序号>；人员表单独一个键 */
const SNAP_CACHE_KEY_PREFIX = 'opsBoard.snap:';
const SNAP_PEOPLE_KEY = 'opsBoard.snapPeople';

/** 每块最多多少字符：CacheService 单个值上限 100 KB，留出余量 */
const SNAP_CHUNK_CHARS = 90000;

/** 缓存有效期（秒）：CacheService 最长 6 小时 */
const SNAP_CACHE_TTL_SECONDS = 21600;

/** 离上次重建超过这么久就无条件重建（毫秒）：发现不了的改动（Sheets API、辅助表格）最长等这么久 */
const SNAP_FORCE_REBUILD_MS = 10 * 60 * 1000;

/** 每分钟任务的「正在重建」保护时长（毫秒）：上一次重建还没结束时不重复重建 */
const SNAP_BUILD_GUARD_MS = 90 * 1000;

/** 快照状态的脚本属性名 */
const SNAP_PROPS = Object.freeze({
  DIRTY_AT: 'SNAP_DIRTY_AT',
  BUILT_FROM: 'SNAP_BUILT_FROM',
  BUILT_AT: 'SNAP_BUILT_AT',
  BUILD_STARTED: 'SNAP_BUILD_STARTED',
  DATE: 'SNAP_DATE',
  CHUNKS: 'SNAP_CHUNKS'
});

/** 快照压缩用的内容类型和字符集 */
const SNAP_BLOB = Object.freeze({ JSON_TYPE: 'application/json', GZIP_TYPE: 'application/x-gzip', NAME: 'board.json', CHARSET: 'UTF-8' });

/** 新加的两个触发器：每分钟检查快照、测试副本的 onChange（增删行） */
const TRIGGER_HANDLER_SNAPSHOT_TICK = 'snapshotTick';
const TRIGGER_HANDLER_SOURCE_CHANGE = 'onSourceChange';

/** snapshotTick 的间隔（分钟） */
const SNAPSHOT_TICK_EVERY_MINUTES = 1;

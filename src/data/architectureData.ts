export type NodeId = "api" | "redis" | "kafka" | "mysql" | "es" | "oss" | "kibana";

export type ScenarioId = "read" | "write_cdc" | "mq_peak" | "cache_defense" | "observability";
export type CacheSubId = "penetration" | "breakdown" | "avalanche";
export type ScenarioKey = Exclude<ScenarioId, "cache_defense"> | `cache_defense_${CacheSubId}`;

export type ChapterId =
  | "mod-basics"
  | "mod-physics"
  | "mod-timeline"
  | "mod-sandbox"
  | "mod-matrix"
  | "mod-pitfalls"
  | "mod-quiz";

export interface Chapter {
  id: ChapterId;
  num: string;
  nav: string;
  title: string;
  question: string;
  /** 本章结尾的承接语，引出下一章要回答的问题 */
  bridge?: string;
}

/**
 * 全文叙事主线：每一章回答上一章结尾抛出的问题。
 * 贯穿案例：一个从零成长起来的电商平台（商品详情、下单、搜索、图片上传）。
 */
export const CHAPTERS: Chapter[] = [
  {
    id: "mod-basics",
    num: "01",
    nav: "起点",
    title: "起点：一个请求是怎么被处理的",
    question: "后端系统由哪几层组成？用什么指标衡量它好不好？",
    bridge:
      "应用层无状态，加机器就能水平扩展；数据层有状态，没法简单地靠加机器分担压力。所以系统的瓶颈几乎总是先出现在数据库上——那么，一个数据库到底能扛多少？",
  },
  {
    id: "mod-physics",
    num: "02",
    nav: "约束",
    title: "物理约束：为什么必须分层存储",
    question: "流量上来之后，单个数据库为什么扛不住？",
    bridge:
      "这四条原则不需要一开始就全部落地——在流量还小的时候引入分布式组件，只会徒增复杂度。下一章按流量规模，看这些组件是在什么时候、因为什么瓶颈被逐个引入的。",
  },
  {
    id: "mod-timeline",
    num: "03",
    nav: "演进",
    title: "架构演进：组件按瓶颈逐个登场",
    question: "每个组件在什么规模、为了解决什么问题被引入？又带来了什么代价？",
    bridge:
      "走完四个阶段，系统里已经有了缓存、消息队列、搜索引擎、对象存储和可观测平台。下一章把它们放进同一张拓扑图，逐步推演一次读、一次写、一次秒杀时数据具体怎么流动。",
  },
  {
    id: "mod-sandbox",
    num: "04",
    nav: "全景",
    title: "全景拓扑：数据在系统中如何流动",
    question: "组件齐了之后，读路径、写路径和异步链路是怎么串起来的？",
    bridge:
      "拓扑图里每个位置放的都是最常见的组件，但它们都有替代品，适用边界也各不相同。下一章横向对比主流组件，给出选型依据。",
  },
  {
    id: "mod-matrix",
    num: "05",
    nav: "选型",
    title: "组件选型：每个位置有哪些替代品",
    question: "MySQL 还是 PostgreSQL？Kafka 还是 RabbitMQ？什么时候需要 MongoDB 或 ClickHouse？",
    bridge:
      "选对组件只是开始。为了讲清主线，前面的章节简化了很多细节，而生产事故往往就出在这些细节里。",
  },
  {
    id: "mod-pitfalls",
    num: "06",
    nav: "避坑",
    title: "生产深水区：最容易出事故的关键问题",
    question: "主线之外，哪些细节最容易导致数据错乱、丢失或系统雪崩？",
    bridge: "最后，用几个真实生产场景检验一下：先自己设计方案，再对照参考拆解。",
  },
  {
    id: "mod-quiz",
    num: "07",
    nav: "自测",
    title: "实战自测：用真实场景检验理解",
    question: "学完之后，你能独立设计这些场景吗？",
  },
];

export const CHAPTER_MAP = Object.fromEntries(CHAPTERS.map((c) => [c.id, c])) as Record<
  ChapterId,
  Chapter
>;

export interface ArchNode {
  id: NodeId;
  shortName: string;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub: string;
  badge: string;
  color: string;
  role: string;
  latency: string;
  consistency: string;
  ds: string;
  duty: string;
  bestPractice: string;
  codeSnippet: string;
  anti: string;
  relatedScenarios: { id: ScenarioId; label: string }[];
}

export interface ScenarioEdge {
  from: NodeId;
  to: NodeId;
  color: string;
  marker: "arr-primary" | "arr-secondary" | "arr-tertiary" | "arr-error";
  label: string;
  curve: number;
}

export interface ScenarioStep {
  title: string;
  desc: string;
  callout?: string;
  edges: ScenarioEdge[];
}

export interface ScenarioDef {
  tag: string;
  steps: ScenarioStep[];
}

export interface MatrixComponent {
  id: string;
  name: string;
  cat: "oltp" | "nosql" | "cache" | "search" | "mq" | "storage";
  catLabel: string;
  ds: string;
  consistency: string;
  useCases: string;
  pitfalls: string;
}

export interface BusinessTrait {
  id: string;
  label: string;
  rec: string[];
}

export interface ScalingStage {
  num: string;
  title: string;
  qps: string;
  scale: string;
  form: string;
  stack: { n: string; add: boolean }[];
  bottlenecks: string[];
  actions: string[];
  tradeoffs: string[];
}

export interface PitfallItem {
  id: string;
  title: string;
  lead?: string;
  bullets: { label: string; text: string }[];
  code?: string;
}

export interface QuizItem {
  id: string;
  tag: string;
  q: string;
  hint: string;
  points: { title: string; detail: string }[];
}

/* ==========================================================================
   Chapter 01 · 起点：一个请求是怎么被处理的
   ========================================================================== */

export const REQUEST_LIFECYCLE = [
  {
    step: "01",
    layer: "接入层",
    title: "负载均衡",
    cost: "~1 ms",
    desc: "请求经 DNS 解析到负载均衡（Nginx / 云 SLB），完成 TLS 解密后，按轮询或最少连接数等策略转发给某一个应用实例。",
  },
  {
    step: "02",
    layer: "应用层",
    title: "业务逻辑",
    cost: "1 - 5 ms",
    desc: "应用进程解析请求，做鉴权、参数校验和限流，然后执行业务逻辑。这一层只负责计算，不在本机保存需要长期留存的数据。",
  },
  {
    step: "03",
    layer: "数据层",
    title: "读写数据库",
    cost: "1 - 10 ms / 条 SQL",
    desc: "从连接池取出一个数据库连接执行 SQL：网络往返、SQL 解析、索引查找；数据不在内存时还要读磁盘，写入时还要等日志落盘。",
  },
  {
    step: "04",
    layer: "返回",
    title: "组装响应",
    cost: "~1 ms",
    desc: "把查询结果组装成 JSON 返回并归还连接。一个页面级接口通常要执行多条 SQL，数据层耗时往往占整个请求的大头。",
  },
];

export const CORE_METRICS = [
  {
    term: "QPS / TPS",
    def: "每秒处理的请求数 / 事务数，衡量系统承载的流量规模。",
    example: "日活百万级的电商，平时几百 QPS；大促峰值可能是平时的 10 倍以上。",
  },
  {
    term: "延迟与 P99",
    def: "单个请求的耗时。平均值会掩盖慢请求，所以用分位数衡量：P99 = 50 ms 表示 99% 的请求在 50 ms 内完成。",
    example: "一个页面并发调用 10 个接口，只要有一个落在最慢的 1%，整个页面就慢。",
  },
  {
    term: "并发数（Little 定律）",
    def: "同时处于处理中的请求数 = QPS × 平均耗时。它直接决定需要多少线程和数据库连接。",
    example: "5,000 QPS × 20 ms = 同时有 100 个请求在处理。",
  },
  {
    term: "可用性",
    def: "系统能正常提供服务的时间占比，通常用“几个 9”表示。",
    example: "99.9% ≈ 每月最多停机 43 分钟；99.99% ≈ 每月 4.3 分钟。",
  },
  {
    term: "持久性",
    def: "已经向用户返回“成功”的写入，即使机器宕机、断电也不能丢失。",
    example: "支付成功后服务器立刻断电重启，订单和扣款记录必须还在。",
  },
  {
    term: "一致性",
    def: "多份数据副本之间是否相同。强一致：写入完成后任何地方立刻读到新值；最终一致：允许短暂不同，但一段时间后会收敛。",
    example: "库存扣减必须强一致；新商品晚 1 秒出现在搜索结果里可以接受。",
  },
];

export const STATE_CONTRAST = [
  {
    kind: "stateless" as const,
    title: "应用层：无状态（Stateless）",
    points: [
      "不在本机保存需要长期留存的数据：登录会话放 Redis，上传文件放对象存储，业务数据放数据库。",
      "任意一台实例宕机，负载均衡把请求转给其他实例即可，用户无感知。",
      "扩容就是加机器：流量翻倍，实例数翻倍，几乎是线性的。",
    ],
  },
  {
    kind: "stateful" as const,
    title: "数据层：有状态（Stateful）",
    points: [
      "数据只存在特定的几台机器上，每次写入都要落盘，并复制到副本才算安全。",
      "加机器不能直接分担写压力：所有写入仍要汇总到主库；拆分数据（分库分表）代价极高。",
      "因此系统的扩展瓶颈几乎总是先出现在数据层，后面所有架构演进都围绕它展开。",
    ],
  },
];

/* ==========================================================================
   Chapter 02 · 物理约束：为什么必须分层存储
   ========================================================================== */

export const CAPACITY_HOOK = {
  scenario:
    "大促期间，商品详情页接口峰值 5,000 QPS，要求 P99 < 50 ms。如果每个请求都直接查 MySQL，会发生什么？",
  steps: [
    {
      label: "一次请求要查几次库",
      calc: "6 条 SQL × 平均 4 ms ≈ 24 ms",
      note: "详情页要查商品、SKU、价格、库存、店铺、评价数。单条索引查询在数据位于内存时约 1 ms，冷数据需要读磁盘时到 5 - 10 ms。",
    },
    {
      label: "同时要占用多少连接",
      calc: "5,000 QPS × 24 ms ≈ 120 个并发连接",
      note: "由 Little 定律得出。MySQL 单实例的活跃连接数超过一两百后，线程切换和锁竞争会让每条 SQL 都变慢。",
    },
    {
      label: "越过拐点后的恶性循环",
      calc: "SQL 变慢 → 连接占用更久 → 连接池耗尽 → 请求排队超时",
      note: "延迟不是线性增长的：一旦越过拐点就会急剧恶化，最终整个接口不可用，还会拖垮共用这个库的其他业务。",
    },
    {
      label: "而大部分查询都是重复的",
      calc: "约 1% 的热门商品 ≈ 80% 以上的流量",
      note: "热门商品的数据几分钟才变一次，却每秒被重复查询上千次。这些重复查询完全可以由更快的存储来回答。",
    },
  ],
  conclusion:
    "所以问题的本质不是 MySQL 不够快，而是让最慢、最贵、最难扩展的那一层承担了全部流量。解决思路是按访问特征分层：高频读放进内存，大文件放到离用户最近的边缘节点，不紧急的写延后处理。要做好分层，先要知道每一层到底有多快。",
};

export const LATENCY_STEPS = [
  {
    val: "~100 ns",
    name: "进程内存",
    note: "应用进程自己的本地缓存（如 Caffeine / Map）。没有网络和序列化开销，但每个实例各存一份，数据更新后难以同步。",
  },
  {
    val: "0.3 - 1 ms",
    name: "Redis（含内网往返）",
    note: "数据本身在内存里，耗时主要花在一次内网 TCP 往返上；Pipeline 批量发送命令可以摊薄往返开销。",
  },
  {
    val: "1 - 10 ms",
    name: "MySQL 索引查询 / 事务写入",
    note: "数据页在内存（Buffer Pool）中约 1 ms；需要随机读磁盘、等待行锁或事务提交刷盘时升至 5 - 10 ms 以上。",
  },
  {
    val: "10 - 50 ms",
    name: "Elasticsearch 全文检索",
    note: "查询要广播到多个分片并行执行，再汇总、排序、打分。换来的是数据库做不到的分词搜索和任意条件组合过滤。",
  },
  {
    val: "15 - 120 ms",
    name: "用户 → CDN / 源站（公网）",
    note: "由物理距离和公网握手决定，服务端优化不了。图片、视频等静态资源必须放到离用户最近的 CDN 边缘节点。",
  },
];

export const DESIGN_PRINCIPLES = [
  {
    tone: "teal",
    title: "高频读放进内存",
    body: "读多写少的热点数据放 Redis，由它挡住绝大部分读请求；数据库只处理缓存未命中和写入。",
  },
  {
    tone: "",
    title: "只有一份权威数据",
    body: "数据库是唯一的事实来源（Single Source of Truth）。缓存、搜索索引都是从它派生的副本，丢了可以随时重建。",
  },
  {
    tone: "",
    title: "不紧急的写异步化",
    body: "发通知、更新搜索索引、发积分这类不需要当场完成的操作，交给消息队列异步处理，同时削平流量峰值。",
  },
  {
    tone: "coral",
    title: "大文件不经过应用",
    body: "图片、视频存对象存储，由客户端直传直取并经 CDN 分发；应用服务器只签发上传凭证、只存文件 URL。",
  },
];

export const NODES: Record<NodeId, ArchNode> = {
  api: {
    id: "api",
    shortName: "API 业务层",
    x: 380,
    y: 56,
    w: 640,
    h: 92,
    title: "API 业务层 (Docker / K8s)",
    sub: "Stateless Compute · Gateway · HPA",
    badge: "1 - 5 ms",
    color: "var(--svg-primary)",
    role: "无状态接入与计算层",
    latency: "1 - 5 ms",
    consistency: "无状态 (Stateless)",
    ds: "路由前缀树、令牌桶限流计数器、数据库/Redis 长连接池（Connection Pool）。",
    duty: "承接客户端流量，负责鉴权、限流与业务编排；本地不保存任何持久化业务状态，由 K8s HPA 按 CPU/QPS 指标秒级弹性扩缩容。",
    bestPractice:
      "配置 K8s readinessProbe 就绪探针与 SIGTERM 优雅停机（先摘除网关流量，等待存量请求与连接池归还后再退出进程）。",
    codeSnippet: `// 优雅停机示意：收到 SIGTERM 停止接收新请求，等待飞行中事务完成
process.on('SIGTERM', async () => {
  server.close();
  await Promise.all([dbPool.end(), redis.quit()]);
  process.exit(0);
});`,
    anti: "严禁将用户上传文件存放在容器本地磁盘，或在进程全局变量中保存不可丢失的核心会话/交易状态。",
    relatedScenarios: [
      { id: "read", label: "1. 读路径 (Cache-Aside)" },
      { id: "mq_peak", label: "3. 高并发削峰" },
    ],
  },
  redis: {
    id: "redis",
    shortName: "Redis 缓存",
    x: 76,
    y: 234,
    w: 556,
    h: 98,
    title: "Redis 缓存层",
    sub: "In-Memory Cache · Lock · Bloom Filter",
    badge: "< 1 ms",
    color: "var(--svg-secondary)",
    role: "高速缓存与临时状态层",
    latency: "< 1 ms",
    consistency: "最终一致 / 异步主从",
    ds: "SDS 动态字符串、Hash、跳表 (ZSet)、Bitmap、布隆过滤器、Stream。",
    duty: "拦截 90%+ 高频读流量保护关系型主库；承接分布式互斥锁、滑动窗口限流、秒杀库存原子预扣减与实时排行榜。",
    bestPractice:
      "所有缓存 Key 必须设置基础 TTL + 随机抖动值防雪崩；分布式锁必须原子设置 NX PX 过期并用 Lua 脚本校验唯一 Token 解锁。",
    codeSnippet: `-- Redis 分布式锁安全释放 Lua 脚本（校验锁归属防误删）
if redis.call("GET", KEYS[1]) == ARGV[1] then
  return redis.call("DEL", KEYS[1])
else
  return 0
end`,
    anti: "严禁当作唯一持久化主库；严禁生产环境执行 KEYS * 阻塞事件循环单线程；严防 >10KB 的 BigKey 与单分片热 Key。",
    relatedScenarios: [
      { id: "read", label: "1. 读路径 (Cache-Aside)" },
      { id: "cache_defense", label: "4. 缓存异常推演" },
    ],
  },
  kafka: {
    id: "kafka",
    shortName: "Kafka / CDC",
    x: 768,
    y: 234,
    w: 556,
    h: 98,
    title: "Kafka / CDC 事件总线",
    sub: "Binlog Capture · Peak Shaving · MQ",
    badge: "2 - 15 ms",
    color: "var(--svg-tertiary)",
    role: "异步解耦与变更事件总线",
    latency: "2 - 15 ms",
    consistency: "单分区严格有序 / 至少一次投递",
    ds: "分区顺序追加日志 (Append-Only Segment) + 稀疏索引 + OS PageCache + 零拷贝 (sendfile)。",
    duty: "一方面承接秒杀突发写入削峰填谷与跨服务解耦；另一方面配合 Canal/Debezium 订阅 MySQL Binlog 实时分发数据变更流。",
    bestPractice:
      "核心业务 Topic 配置 replication.factor=3 + min.insync.replicas=2，生产端 acks=all 并开启 enable.idempotence=true 防丢、防重复写入；同一实体的事件按业务主键（如 order_id）做 Partition Key 保证局部顺序。",
    codeSnippet: `// 按 orderId 哈希路由到固定 Partition，确保同一订单创建->支付->关单严格有序
await producer.send({
  topic: 'order-events',
  messages: [{ key: order.orderId, value: JSON.stringify(event) }],
});`,
    anti: "消费端未做幂等性防重导致重复扣款或双倍发券；将消息队列当作长期存储数据库进行随机检索。",
    relatedScenarios: [
      { id: "write_cdc", label: "2. 写与异构同步 (CDC)" },
      { id: "mq_peak", label: "3. 高并发削峰" },
    ],
  },
  mysql: {
    id: "mysql",
    shortName: "MySQL 主库",
    x: 36,
    y: 424,
    w: 426,
    h: 104,
    title: "MySQL 主库 (OLTP)",
    sub: "Source of Truth · ACID · Binlog",
    badge: "ACID",
    color: "var(--svg-primary)",
    role: "单一事实来源 (主库)",
    latency: "1 - 10 ms",
    consistency: "强一致 (ACID)",
    ds: "InnoDB 聚簇 B+ 树索引、Undo Log (MVCC 多版本并发控制)、Redo Log (WAL) 与 Binlog。",
    duty: "作为全系统唯一权威数据源，持久化订单、资金账本、库存与权限状态，通过本地事务保证强一致，借助主从复制扩展读能力。",
    bestPractice:
      "核心交易库开启“双 1 配置”（innodb_flush_log_at_trx_commit=1 & sync_binlog=1）确保崩溃零丢数；高频查询优先设计联合覆盖索引。",
    codeSnippet: `-- 条件原子更新防超卖：库存校验与扣减在同一条语句内完成，依赖 InnoDB 行锁保证原子性
UPDATE sku_stock
SET available = available - 1
WHERE sku_id = 10086 AND available >= 1;
-- 影响行数为 0 即库存不足

-- 乐观锁（版本号）：适用于“先读出整行、在应用层计算、再写回”的场景
UPDATE sku_stock
SET available = 99, version = version + 1
WHERE sku_id = 10086 AND version = 7;  -- 7 为读取时的版本号，影响行数为 0 则重试`,
    anti: '严禁执行 LIKE "%关键词%" 触发全表扫描、严禁存入大体积二进制 BLOB 文件、严禁在 OLTP 主库直接跑跨千万行离线统计。',
    relatedScenarios: [
      { id: "write_cdc", label: "2. 写与异构同步 (CDC)" },
      { id: "read", label: "1. 读路径 (Cache-Aside)" },
    ],
  },
  es: {
    id: "es",
    shortName: "Elasticsearch",
    x: 487,
    y: 424,
    w: 426,
    h: 104,
    title: "Elasticsearch 检索层",
    sub: "Inverted Index · Full-Text · Logs",
    badge: "NRT ~1s",
    color: "var(--svg-primary)",
    role: "全文检索与多维分析引擎",
    latency: "10 - 50 ms",
    consistency: "近实时 (NRT ~1s refresh)",
    ds: "Lucene 倒排索引 (Posting List)、FST 词典前缀树、Doc Values 列式存储与 BKD 数值/地理树。",
    duty: "作为主库的派生只读搜索视图，承接多条件任意组合过滤、中文分词相关性搜索、高亮打分及海量日志实时检索。",
    bestPractice:
      "写入端统一通过 Bulk API 批量索引；深度翻页禁用 from + size，改用 search_after + PIT (Point in Time) 游标翻页。",
    codeSnippet: `// 使用 search_after 替代深分页 from+size，避免协调节点内存 OOM
POST /orders_read/_search
{
  "size": 20,
  "query": { "match": { "title": "机械键盘" } },
  "sort": [{ "created_at": "desc" }, { "order_id": "desc" }],
  "search_after": [1732950000000, "ORD_99281"]
}`,
    anti: "严禁将 ES 当作唯一主库：它没有跨文档事务，写入约 1 秒后才可被搜到，修改字段类型（Mapping）需要全量重建索引；也要避免高频的单字段局部更新（底层是“标记删除 + 整篇重写”）。",
    relatedScenarios: [
      { id: "write_cdc", label: "2. 写与异构同步 (CDC)" },
      { id: "observability", label: "5. 旁路可观测链路" },
    ],
  },
  oss: {
    id: "oss",
    shortName: "S3 / OSS",
    x: 938,
    y: 424,
    w: 426,
    h: 104,
    title: "S3 / OSS 对象存储",
    sub: "Presigned Upload · CDN Origin",
    badge: "CDN <15ms",
    color: "var(--svg-secondary)",
    role: "非结构化大文件存储层",
    latency: "源站 20-80ms / CDN <15ms",
    consistency: "对象级强读写一致",
    ds: "分布式对象存储集群 + 纠删码 (Erasure Coding) 跨机架冗余，扁平 Bucket + Key 命名空间。",
    duty: "存储图片、音视频、PDF、导出报表与前端静态构建产物。上传走 API 签发短期预签名 URL 客户端直传；下载走客户端直连边缘 CDN。",
    bestPractice:
      "文件名采用内容 Hash 或不可变版本号（如 avatar_8f3a2c.webp），配合 CDN 长期强缓存（Cache-Control: max-age=31536000, immutable）。",
    codeSnippet: `// AWS SDK v3：后端仅签发 5 分钟有效的直传地址，50MB 视频由客户端直接 PUT 到对象存储
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const uploadUrl = await getSignedUrl(
  s3Client,
  new PutObjectCommand({
    Bucket: 'prod-user-media',
    Key: \`uploads/\${userId}/\${hash}.mp4\`,
    ContentType: 'video/mp4',
  }),
  { expiresIn: 300 },
);`,
    anti: "严禁将图片/视频存入 MySQL BLOB；严禁让业务 API 服务器代理中转大文件上传或下载字节流。",
    relatedScenarios: [{ id: "read", label: "1. 读路径 (Cache-Aside)" }],
  },
  kibana: {
    id: "kibana",
    shortName: "可观测平台",
    x: 380,
    y: 610,
    w: 640,
    h: 82,
    title: "Kibana / Grafana 可观测层",
    sub: "Metrics · OpenTelemetry Traces · ELK Logs",
    badge: "三大支柱",
    color: "var(--svg-tertiary)",
    role: "可观测性可视化与告警层",
    latency: "旁路异步 (零业务阻塞)",
    consistency: "近实时监控与日志视图",
    ds: "时序数据库 (Prometheus TSDB) + 分布式追踪 Span 有向无环图 + ES 日志倒排索引。",
    duty: "通过三大支柱闭环排障：Prometheus + Grafana 秒级监控 QPS/P99 触发告警 -> OpenTelemetry 定位慢在哪个微服务 -> Kibana 按 TraceID 查完整报错堆栈。",
    bestPractice:
      "全链路遵循 W3C TraceContext 规范透传 traceparent 请求头，所有结构化 JSON 日志自动注入 trace_id 与 span_id。",
    codeSnippet: `{
  "ts": "2026-11-30T10:12:04.182Z",
  "level": "ERROR",
  "service": "order-service",
  "trace_id": "4bf92f3577b34da6a3ce929d0e0e4736",
  "msg": "Inventory lock timeout",
  "sku_id": 10086
}`,
    anti: "误把 Kibana 查日志当成唯一监控手段（缺少秒级 Metrics 告警）；或在业务主线程同步 HTTP 上报日志阻塞核心接口。",
    relatedScenarios: [{ id: "observability", label: "5. 旁路可观测链路" }],
  },
};

export const NODE_LIST: ArchNode[] = Object.values(NODES);

export const BASE_EDGES: [NodeId, NodeId][] = [
  ["api", "redis"],
  ["api", "kafka"],
  ["api", "mysql"],
  ["api", "es"],
  ["api", "oss"],
  ["mysql", "kafka"],
  ["kafka", "es"],
  ["kafka", "mysql"],
  ["es", "kibana"],
];

export const SCENARIO_TABS: { id: ScenarioId; label: string }[] = [
  { id: "read", label: "1. 读路径 (Cache-Aside)" },
  { id: "write_cdc", label: "2. 写与异构同步 (CDC)" },
  { id: "mq_peak", label: "3. 高并发削峰 (MQ 异步)" },
  { id: "cache_defense", label: "4. 缓存异常推演" },
  { id: "observability", label: "5. 旁路可观测链路" },
];

export const CACHE_SUB_OPTIONS: { id: CacheSubId; label: string }[] = [
  { id: "penetration", label: "缓存穿透 (布隆过滤器)" },
  { id: "breakdown", label: "缓存击穿 (互斥锁 / 逻辑过期)" },
  { id: "avalanche", label: "缓存雪崩 (随机 TTL + 降级)" },
];

export const SCENARIOS: Record<ScenarioKey, ScenarioDef> = {
  read: {
    tag: "READ PATH · CACHE-ASIDE",
    steps: [
      {
        title: "步骤 1：优先查询 Redis 缓存",
        desc: "API 业务层收到读请求后，优先按主键构造 Key 查询 Redis。命中（Cache Hit）则在 1ms 内直接返回，拦截 90% 以上高频读流量。",
        edges: [
          {
            from: "api",
            to: "redis",
            color: "var(--svg-secondary)",
            marker: "arr-secondary",
            label: "1. 优先查缓存 (<1ms)",
            curve: 54,
          },
        ],
      },
      {
        title: "步骤 2：缓存未命中，回源查询 MySQL（大文件旁路直连 CDN）",
        desc: "仅在 Cache Miss 时回源查询 MySQL（生产中通常走只读从库），取回结构化字段和图片的 CDN URL。图片、音视频的字节流由客户端直接向 CDN 拉取（CDN 未命中时再回源 OSS），不经过 API 服务器中转；API 与 OSS 之间只有签发预签名 URL 这一种交互。",
        callout:
          "常见误区纠正：API 只返回 JSON 元数据（含文件 URL），大文件流量必须旁路业务服务器！若要求“写后立刻读最新值”，该查询应强制路由至 MySQL 主库规避主从延迟。",
        edges: [
          {
            from: "api",
            to: "mysql",
            color: "var(--svg-primary)",
            marker: "arr-primary",
            label: "2. Cache Miss 回源 DB",
            curve: 26,
          },
          {
            from: "api",
            to: "oss",
            color: "var(--svg-secondary)",
            marker: "arr-secondary",
            label: "仅签发签名 URL (下载走客户端->CDN)",
            curve: -32,
          },
        ],
      },
      {
        title: "步骤 3：回填 Redis 缓存并设置随机抖动 TTL",
        desc: "数据库返回数据后，业务层将其序列化写入 Redis 并设置过期时间（基础 TTL + 随机抖动值防雪崩），供后续并发读请求直接命中。",
        callout:
          "Cache-Aside 是最经典、故障面最小的读缓存模式，由应用层按需惰性加载并掌控缓存回填节奏。",
        edges: [
          {
            from: "api",
            to: "redis",
            color: "var(--svg-secondary)",
            marker: "arr-secondary",
            label: "3. 回填缓存 + 随机 TTL",
            curve: -54,
          },
        ],
      },
    ],
  },
  write_cdc: {
    tag: "WRITE PATH · BINLOG CDC",
    steps: [
      {
        title: "步骤 1：强一致 ACID 事务写入 MySQL 主库",
        desc: "订单创建、改价等核心写操作直接落盘 MySQL 主库，在本地事务内确保强一致，同时 MySQL 自动记录顺序追加的 Binlog。",
        edges: [
          {
            from: "api",
            to: "mysql",
            color: "var(--svg-primary)",
            marker: "arr-primary",
            label: "1. ACID 强一致写主库",
            curve: 32,
          },
        ],
      },
      {
        title: "步骤 2：删除（而非更新）Redis 旧缓存",
        desc: "主库事务提交后立即执行 DEL 删除旧缓存 Key，下次读请求再按需回填。相比直接更新缓存，这种做法大幅降低了并发写入时旧值覆盖新值的概率（极端时序见“生产深水区”第 1 条）。",
        callout: "核心原则：先更新 DB，再删缓存，配合合理 TTL 与 Binlog 异步重试删缓存兜底。",
        edges: [
          {
            from: "api",
            to: "redis",
            color: "var(--svg-secondary)",
            marker: "arr-secondary",
            label: "2. 删除旧缓存 (DEL)",
            curve: 46,
          },
        ],
      },
      {
        title: "步骤 3：CDC 监听 Binlog 推送变更至 Kafka",
        desc: "Canal / Debezium 伪装为 MySQL 从节点订阅 Binlog，将行级变更事件按主键分区顺序写入 Kafka，彻底消除业务代码中的同步双写耦合。",
        callout:
          "对比“业务双写反模式”：代码里写完 DB 再调 ES 一旦超时将造成永久不一致；CDC 从底层日志层保障可靠最终一致。",
        edges: [
          {
            from: "mysql",
            to: "kafka",
            color: "var(--svg-tertiary)",
            marker: "arr-tertiary",
            label: "3. CDC 订阅 Binlog 入队",
            curve: -28,
          },
        ],
      },
      {
        title: "步骤 4：消费者异步批量更新 Elasticsearch",
        desc: "下游搜索同步服务从 Kafka 拉取变更事件，组装宽表文档后通过 Bulk API 异步写入 Elasticsearch，实现 CQRS 读写模型分离。",
        callout:
          "即使 ES 集群索引损毁，也可随时从 MySQL 主库重放全量重建，因为 MySQL 始终是单一事实来源。",
        edges: [
          {
            from: "kafka",
            to: "es",
            color: "var(--svg-primary)",
            marker: "arr-primary",
            label: "4. 异步更新搜索索引",
            curve: 30,
          },
        ],
      },
    ],
  },
  mq_peak: {
    tag: "HIGH CONCURRENCY · MQ BUFFER",
    steps: [
      {
        title: "步骤 1：Redis Lua 脚本原子限流、防重与库存预扣减",
        desc: "面对秒杀突发流量，API 层在单次 Redis Lua 脚本中原子完成“用户防重校验 + 库存余量判断 + 预扣减”，耗时 < 2ms，把 99% 超额请求挡在内存层。",
        callout:
          "为什么必须用 Lua？因为先 GET 判断库存再 DECR 扣减不是原子的，并发下必超卖；Lua 在 Redis 单线程内原子执行。",
        edges: [
          {
            from: "api",
            to: "redis",
            color: "var(--svg-secondary)",
            marker: "arr-secondary",
            label: "1. Lua 原子防重与预扣减",
            curve: 30,
          },
        ],
      },
      {
        title: "步骤 2：下单指令可靠写入 Kafka 并立即响应 202",
        desc: "预扣减成功后记录预扣流水并投递 Kafka，立刻向客户端返回“排队抢购中（HTTP 202 Accepted）”，客户端轮询订单状态或等待 WebSocket 推送结果。",
        callout:
          "生产闭环思考：若 Redis 预扣成功但进程崩溃未发 MQ 怎么办？需配合预扣流水对账任务自动回补 Redis 库存，防止“少卖”。",
        edges: [
          {
            from: "api",
            to: "kafka",
            color: "var(--svg-tertiary)",
            marker: "arr-tertiary",
            label: "2. 突发写入高速入队",
            curve: -30,
          },
        ],
      },
      {
        title: "步骤 3：后台 Worker 匀速幂等落库 + 超时未支付回补",
        desc: "消费端 Worker 按 MySQL 承受上限匀速拉取消息，凭借订单唯一号幂等创建订单并真实扣减 DB 库存；同时登记一个 15 分钟后的超时检查，超时未支付则自动关单并回补库存。注意 Kafka 原生不支持延迟消息，这一步通常借助 RocketMQ 延时消息、RabbitMQ 死信队列 + TTL、Redis ZSet 延时队列或定时扫表实现。",
        callout:
          "本质权衡：用百毫秒至秒级的排队最终一致，换取核心交易数据库在十万级流量洪峰下的绝对存活。",
        edges: [
          {
            from: "kafka",
            to: "mysql",
            color: "var(--svg-primary)",
            marker: "arr-primary",
            label: "3. 匀速消费 + 幂等落库",
            curve: 34,
          },
        ],
      },
    ],
  },
  cache_defense_penetration: {
    tag: "ANOMALY · 缓存穿透",
    steps: [
      {
        title: "故障：高频查询绝对不存在的 ID",
        desc: "恶意爬虫或攻击请求高频查询根本不存在的数据（如 id = -999），Redis 与 MySQL 均无此记录无法回填缓存，每次请求都穿透直击主库。",
        callout: "风险：大量无效随机主键查询瞬间打满 MySQL 连接池与磁盘 IOPS。",
        edges: [
          {
            from: "api",
            to: "redis",
            color: "var(--svg-error)",
            marker: "arr-error",
            label: "1. 不存在 Key (Miss)",
            curve: 48,
          },
          {
            from: "api",
            to: "mysql",
            color: "var(--svg-error)",
            marker: "arr-error",
            label: "2. 穿透直击主库",
            curve: 26,
          },
        ],
      },
      {
        title: "防护：布隆过滤器前置拦截 + 短 TTL 空值缓存",
        desc: "在 Redis 层维护合法 ID 布隆过滤器，判定“一定不存在”直接返回 404；若极小概率哈希碰撞穿透到 DB 查无结果，则回填短过期时间（如 60s）的 NULL 占位符。",
        callout:
          "布隆过滤器利用位数组与多哈希函数，极小内存即可零数据库开销拦截 99%+ 恶意穿透请求。",
        edges: [
          {
            from: "api",
            to: "redis",
            color: "var(--svg-secondary)",
            marker: "arr-secondary",
            label: "布隆过滤器拦截 / 空值占位",
            curve: -48,
          },
        ],
      },
    ],
  },
  cache_defense_breakdown: {
    tag: "ANOMALY · 缓存击穿",
    steps: [
      {
        title: "故障：单一超级热点 Key 过期瞬间遭遇高并发",
        desc: "顶流爆款商品 Key 恰好到期失效，同一毫秒内数千并发读请求同时触发 Cache Miss 并涌向 MySQL 重建缓存，瞬间压垮主库。",
        callout: "核心区分：穿透是“查根本不存在的数据”，击穿是“单个超级热点 Key 到期失效”。",
        edges: [
          {
            from: "api",
            to: "redis",
            color: "var(--svg-error)",
            marker: "arr-error",
            label: "热点 Key 过期",
            curve: 52,
          },
          {
            from: "api",
            to: "mysql",
            color: "var(--svg-error)",
            marker: "arr-error",
            label: "数千并发瞬间回源",
            curve: 64,
          },
        ],
      },
      {
        title: "防护：分布式互斥锁（含 Double-Check）或逻辑过期重建",
        desc: "方案 A（强一致）：用 SET lock uuid NX PX 5000 仅放行 1 个线程查 DB 重建（获锁后须二次检查缓存，解锁用 Lua 校验 uuid）；方案 B（高可用）：物理永不过期 + Value 存逻辑过期字段，发现过期先返旧值并异步单线程刷新。",
        callout:
          "分布式锁三大铁律：原子带过期防死锁、Lua 校验唯一 token 防误删别人锁、获锁后 Double-Check 缓存防重复回源。",
        edges: [
          {
            from: "api",
            to: "redis",
            color: "var(--svg-secondary)",
            marker: "arr-secondary",
            label: "1. NX PX 抢锁 / 逻辑过期返旧值",
            curve: -52,
          },
          {
            from: "api",
            to: "mysql",
            color: "var(--svg-primary)",
            marker: "arr-primary",
            label: "2. 仅单线程回源重建",
            curve: -64,
          },
        ],
      },
    ],
  },
  cache_defense_avalanche: {
    tag: "ANOMALY · 缓存雪崩",
    steps: [
      {
        title: "故障：大面积 Key 同一时刻集体过期或 Redis 集群宕机",
        desc: "预热任务给几十万商品设置了完全相同的固定 TTL，或缓存集群整体不可用，导致全站读流量在某一秒同时倾泻到 MySQL。",
        callout: "雪崩属于全站级灾难故障，影响范围远大于单点击穿。",
        edges: [
          {
            from: "api",
            to: "redis",
            color: "var(--svg-error)",
            marker: "arr-error",
            label: "大面积失效 / 宕机",
            curve: 48,
          },
          {
            from: "api",
            to: "mysql",
            color: "var(--svg-error)",
            marker: "arr-error",
            label: "全站流量打垮主库",
            curve: 28,
          },
        ],
      },
      {
        title: "防护：随机抖动 TTL + 本地二级缓存 + 熔断降级",
        desc: "1）所有 TTL 附加随机偏移（base + random）打散失效峰值；2）Redis 跨可用区哨兵/Cluster 高可用；3）API 进程内置本地缓存（Caffeine）并配限流熔断保护主库。",
        callout: "底线原则：宁可非核心模块降级返回静态兜底数据，也绝不允许核心交易数据库宕机。",
        edges: [
          {
            from: "api",
            to: "redis",
            color: "var(--svg-secondary)",
            marker: "arr-secondary",
            label: "随机 TTL + 多级缓存 + 熔断",
            curve: -48,
          },
        ],
      },
    ],
  },
  observability: {
    tag: "OBSERVABILITY · 三大支柱旁路",
    steps: [
      {
        title: "步骤 1：容器输出带 TraceID 结构化日志，旁路采集入 Kafka",
        desc: "入口网关生成全局 TraceID 透传各服务；业务容器仅将 JSON 日志写至 stdout，宿主机 Agent（Filebeat/Vector）旁路采集推送至 Kafka 削峰，零业务阻塞。",
        callout:
          "计算平面与观测平面彻底解耦：即使观测集群宕机或磁盘写满，核心交易接口依然 100% 可用。",
        edges: [
          {
            from: "api",
            to: "kafka",
            color: "var(--svg-tertiary)",
            marker: "arr-tertiary",
            label: "1. Agent 旁路异步采集",
            curve: -30,
          },
        ],
      },
      {
        title: "步骤 2：日志清洗脱敏后批量索引至 Elasticsearch",
        desc: "消费端从 Kafka 拉取海量日志流，执行手机号/Token 脱敏与结构化解析后，按天滚动索引（Rollover）批量写入 Elasticsearch。",
        callout:
          "为什么中间要加 Kafka？大促报错风暴时日志量可瞬间翻 20 倍，无 Kafka 缓冲会直接把 ES 写挂。",
        edges: [
          {
            from: "kafka",
            to: "es",
            color: "var(--svg-primary)",
            marker: "arr-primary",
            label: "2. 脱敏清洗 + 批量写入 ES",
            curve: 26,
          },
        ],
      },
      {
        title: "步骤 3：Metrics 告警 -> Traces 定位慢跳 -> Kibana 查日志根因",
        desc: "生产标准排障流：Prometheus+Grafana 秒级监控指标触发 P99/5xx 告警 -> OpenTelemetry 链路图定位慢在哪个下游 -> 复制 TraceID 到 Kibana 检索完整上下文堆栈。",
        callout:
          "认知升级：日志（Logs）只是可观测性三支柱之一，必须配合指标（Metrics）与链路追踪（Traces）才能构成完整闭环。",
        edges: [
          {
            from: "es",
            to: "kibana",
            color: "var(--svg-tertiary)",
            marker: "arr-tertiary",
            label: "3. TraceID 联动检索与大盘",
            curve: 0,
          },
        ],
      },
    ],
  },
};

export const MATRIX_CATEGORIES = [
  { id: "all", label: "全部组件" },
  { id: "oltp", label: "关系型 OLTP" },
  { id: "nosql", label: "文档型 NoSQL" },
  { id: "cache", label: "内存缓存" },
  { id: "search", label: "全文检索" },
  { id: "mq", label: "消息队列" },
  { id: "storage", label: "存储与分析" },
] as const;

export const MATRIX_DATA: MatrixComponent[] = [
  {
    id: "mysql",
    name: "MySQL",
    cat: "oltp",
    catLabel: "关系型 OLTP",
    ds: "InnoDB 聚簇 B+ 树、Undo/Redo/Binlog",
    consistency: "强一致 ACID",
    useCases: "订单、账户资金、库存、用户权限等核心交易主库。",
    pitfalls: "严禁存大体积 BLOB；避免千万级单表全表扫描与 LIKE 模糊搜索。",
  },
  {
    id: "postgres",
    name: "PostgreSQL",
    cat: "oltp",
    catLabel: "关系型 OLTP",
    ds: "堆表 + B-Tree / GIN / GiST、JSONB",
    consistency: "强一致 ACID",
    useCases: "复杂 SQL 关联、地理空间 (PostGIS)、JSONB 混合查询、pgvector 向量检索。",
    pitfalls: "高频原地更新需关注 MVCC 膨胀与 VACUUM；高并发连接需配 PgBouncer。",
  },
  {
    id: "mongodb",
    name: "MongoDB",
    cat: "nosql",
    catLabel: "文档型 NoSQL",
    ds: "BSON 文档 + WiredTiger B+ 树",
    consistency: "单文档原子 / 可调读写关注级",
    useCases: "Schema 多变的商品 SKU 扩展属性、CMS 内容草稿、表单引擎、游戏存档。",
    pitfalls: "切忌当作强事务资金账本；避免重型跨集合 $lookup 与无上限嵌套数组。",
  },
  {
    id: "redis",
    name: "Redis",
    cat: "cache",
    catLabel: "内存缓存",
    ds: "SDS、Hash、跳表 (ZSet)、Bitmap",
    consistency: "单命令/Lua 原子 / 主从最终一致",
    useCases: "高频热点缓存、分布式锁、滑动窗口限流、实时排行榜、布隆过滤器。",
    pitfalls: "严禁当作唯一持久化主库；禁止生产执行 KEYS *；严防 BigKey 与单点热 Key。",
  },
  {
    id: "es",
    name: "Elasticsearch",
    cat: "search",
    catLabel: "全文检索",
    ds: "Lucene 倒排索引、FST、Doc Values",
    consistency: "近实时 (NRT ~1s)",
    useCases: "中文分词模糊搜索、多条件组合筛选、相关性权重打分、ELK 日志检索。",
    pitfalls: "严禁作为交易主库；禁止深分页 (from+size 过大导致 OOM)；高频局部更新代价高。",
  },
  {
    id: "kafka",
    name: "Kafka",
    cat: "mq",
    catLabel: "消息队列",
    ds: "分区顺序追加写日志 + PageCache 零拷贝",
    consistency: "单分区严格有序 / 至少一次",
    useCases: "十万级 TPS 写入削峰、CDC Binlog 变更流广播、海量日志与埋点管道。",
    pitfalls: "消费端必须自行实现幂等防重；原生不支持任意精度的海量延迟消息。",
  },
  {
    id: "rabbitmq",
    name: "RabbitMQ",
    cat: "mq",
    catLabel: "消息队列",
    ds: "Exchange 路由交换机 + 内存/磁盘队列",
    consistency: "Publisher Confirm + 手动 ACK",
    useCases: "复杂路由匹配、死信队列 (DLQ)、订单超时关单等中小吞吐业务异步任务。",
    pitfalls: "队列消息大量积压时性能断崖下降，不适合海量日志流缓冲。",
  },
  {
    id: "oss",
    name: "S3 / OSS",
    cat: "storage",
    catLabel: "存储与分析",
    ds: "分布式对象存储 + 纠删码多副本冗余",
    consistency: "对象级强读写一致",
    useCases: "图片、音视频、导出报表、前端静态构建产物 (配 CDN 分发)、冷数据归档。",
    pitfalls: "不支持文件内部字节原地修改；切勿经业务服务器中转大文件流。",
  },
  {
    id: "clickhouse",
    name: "ClickHouse",
    cat: "storage",
    catLabel: "存储与分析",
    ds: "MergeTree 列式存储 + SIMD 向量化执行",
    consistency: "最终一致 (异步合并追加)",
    useCases: "十亿级埋点行为漏斗、BI 实时多维聚合报表、冷热分离历史归档分析。",
    pitfalls: "严禁高并发单条 INSERT/UPDATE/DELETE（须攒批写入）；不适合高并发主键点查。",
  },
];

export const TRAITS: BusinessTrait[] = [
  { id: "acid", label: "强一致 ACID 事务", rec: ["mysql", "postgres"] },
  { id: "fast_read", label: "亚毫秒热点读 / 分布式锁", rec: ["redis"] },
  { id: "search", label: "全文模糊搜索 / 多维筛选", rec: ["es"] },
  { id: "peak", label: "突发流量削峰 / 异步解耦", rec: ["kafka", "rabbitmq"] },
  { id: "doc", label: "无固定 Schema 嵌套文档", rec: ["mongodb"] },
  { id: "blob", label: "大文件静态存储与分发", rec: ["oss"] },
  { id: "olap", label: "海量日志 / 埋点分析聚合", rec: ["clickhouse", "kafka"] },
];

export const STAGES: ScalingStage[] = [
  {
    num: "STAGE 01",
    title: "单体与单库",
    qps: "< 500 QPS",
    scale: "百万行以内 (< 5GB)",
    form: "单体服务 + 单机托管 MySQL",
    stack: [
      { n: "Nginx", add: true },
      { n: "单体应用", add: true },
      { n: "MySQL 单库", add: true },
    ],
    bottlenecks: [
      "初期无明显性能瓶颈，研发迭代最快、本地事务天然强一致。",
      "读流量与用户上传图片增长后，单机 DB 连接池与出口带宽首先吃紧。",
    ],
    actions: [
      "专注核心表结构范式与联合 B+ 树索引设计，切忌过早引入分布式复杂度。",
      "开启慢查询日志监控与每日自动全量 + Binlog 增量备份。",
    ],
    tradeoffs: ["存在单点故障风险，但工程认知与运维成本最低，最适合 MVP 业务验证。"],
  },
  {
    num: "STAGE 02",
    title: "缓存 + 读写分离 + OSS",
    qps: "500 - 5k QPS",
    scale: "千万行以内 (5 - 50GB)",
    form: "无状态多实例 + Redis + 主从 DB",
    stack: [
      { n: "SLB 负载均衡", add: false },
      { n: "Docker 无状态集群", add: true },
      { n: "Redis 缓存", add: true },
      { n: "MySQL 主从", add: true },
      { n: "OSS + CDN", add: true },
    ],
    bottlenecks: [
      "80%+ 重复热点读打满 MySQL CPU；大体积图片/附件挤占应用服务器带宽。",
      "单实例部署无法做到零停机滚动发布与故障自愈。",
    ],
    actions: [
      "引入 Redis 落地 Cache-Aside；静态大文件全部直传 OSS 并挂载边缘 CDN。",
      "MySQL 开启一主多从读写分离；应用剥离本地会话状态实现多副本水平扩展。",
    ],
    tradeoffs: [
      "引入缓存双写一致性与穿透/击穿/雪崩治理成本。",
      "主从复制存在数毫秒至数十毫秒延迟，“写后立即读”需显式路由主库。",
    ],
  },
  {
    num: "STAGE 03",
    title: "MQ 异步 + ES + CDC",
    qps: "5k - 30k QPS",
    scale: "数千万 - 亿级 (50 - 500GB)",
    form: "事件驱动解耦 + CQRS 异构同步",
    stack: [
      { n: "K8s 业务集群", add: false },
      { n: "Redis 集群", add: false },
      { n: "MySQL 主从", add: false },
      { n: "Kafka / MQ", add: true },
      { n: "CDC (Canal)", add: true },
      { n: "Elasticsearch", add: true },
      { n: "OTel + ELK", add: true },
    ],
    bottlenecks: [
      "大促秒杀突发写入直接打穿主库连接池；跨模块同步 RPC 级联超时。",
      "MySQL 多条件模糊检索缓慢；多容器实例日志分散难以追踪排障。",
    ],
    actions: [
      "引入 MQ + 本地消息表实现写入削峰与非核心下游（积分/通知）异步解耦。",
      "通过 CDC 订阅 Binlog 经 Kafka 异步构建 Elasticsearch 搜索读视图。",
      "搭建旁路 Metrics + Traces + Logs 可观测体系，全链路透传 TraceID。",
    ],
    tradeoffs: [
      "系统演进为“核心链路强一致 + 派生视图最终一致”，前端交互需适配排队/近实时态。",
      "必须建设消费者幂等防重、消息积压告警与死信队列人工补偿机制。",
    ],
  },
  {
    num: "STAGE 04",
    title: "分库分表 + 冷热分离",
    qps: "30k - 100k+ QPS",
    scale: "十亿级以上 (TB 级)",
    form: "微服务垂直拆分 + 水平分片 + OLAP 归档",
    stack: [
      { n: "K8s HPA 弹性计算", add: true },
      { n: "Redis Cluster", add: false },
      { n: "Kafka 集群", add: false },
      { n: "MySQL 分库分表", add: true },
      { n: "ClickHouse OLAP", add: true },
      { n: "Prometheus + ES", add: false },
    ],
    bottlenecks: [
      "单表突破 2000 万 - 5000 万行，B+ 树层级加深、Buffer Pool 命中率下降、DDL 锁表困难。",
      "单主库磁盘写入 IOPS 见顶，全站业务共用单库易引发级联雪崩。",
    ],
    actions: [
      "先按业务域垂直拆库（用户库/订单库/库存库），再对超大表按 user_id 哈希水平分片。",
      "实施冷热分离：MySQL 仅保留近 3-6 个月热订单，历史冷数据归档至 ClickHouse / OSS。",
      "计算层全面依托 K8s HPA 自动扩缩容与灰度金丝雀发布。",
    ],
    tradeoffs: [
      "彻底失去跨分片 JOIN、跨库本地 ACID 事务与单库自增 ID（需改用雪花算法/号段发号器）。",
      "非分片键查询需走 ES 异构索引表，分布式事务（Saga/TCC）与分片扩容迁移成本极高。",
    ],
  },
];

export const PITFALLS: PitfallItem[] = [
  {
    id: "pitfall-1",
    title: "1. 缓存双写一致性：为什么“先更新 DB 再删缓存”仍可能脏读？如何兜底？",
    lead: "写操作工业界标准范式为“先更新数据库，再删除缓存（Cache-Aside）”：",
    bullets: [
      {
        label: "为何删缓存而非更新缓存：",
        text: "写多读少时频繁算缓存纯属浪费；更致命的是并发写场景下（线程 A 写 DB -> 线程 B 写 DB -> 线程 B 更缓存 -> 线程 A 更缓存），网络乱序会让旧值永久覆盖新值。",
      },
      {
        label: "为何不先删缓存再更新 DB：",
        text: "A 刚删完缓存但 DB 事务尚未提交，B 并发读触发 Miss 从主库读出旧值并写回 Redis，从此缓存长期停留在脏数据。",
      },
      {
        label: "仍然可能出现的经典不一致时序：",
        text: "即使“先更 DB 再删缓存”，若线程 A 恰好缓存未命中从 DB 读出旧值 v1（此时 A 发生 Full GC 卡顿），期间线程 B 完成更新 DB 为 v2 并删掉缓存，随后 A 恢复执行把旧值 v1 写回缓存。为何概率极低？因为磁盘事务写 DB（毫秒级）远慢于内存写缓存（微秒级），该条件极难触发。",
      },
      {
        label: "生产兜底方案：",
        text: "常规业务靠所有 Key 强制设合理 TTL 自愈；若删缓存偶发失败，通过 Canal 订阅 Binlog 投递 MQ 异步重试删缓存（优于硬编码 sleep 时间的“延迟双删”）。主从读写分离下，写后立即读须强制路由主库。",
      },
    ],
  },
  {
    id: "pitfall-2",
    title: "2. CAP 与 BASE 理论在组件选型中的工程取舍",
    lead: "分布式系统中网络分区（P，跨机房/节点断连）客观必然存在，工程设计本质是在网络异常瞬间选择保 CP（强一致）还是保 AP（高可用）：",
    bullets: [
      {
        label: "CP 倾向：",
        text: "etcd / ZooKeeper，以及 MySQL 半同步复制 / MGR（Group Replication）。网络分裂或得不到多数派确认时宁可拒绝写入报错，也不产生双主脑裂或错乱的资金账本。注意 MySQL 默认是异步复制，主库宕机切换时可能丢失最后一批未同步的数据。",
      },
      {
        label: "AP 倾向：",
        text: "Redis 异步主从复制（主节点写完即返，主挂未同步至从节点的那几毫秒数据可能丢失，故 Redlock 存在争议）、Elasticsearch 近实时索引。",
      },
      {
        label: "BASE 核心分段设计：",
        text: "同一笔下单链路内实行分级策略——扣库存/记账走 CP（MySQL ACID），搜索索引同步、发券与通知走 AP + BASE（通过 MQ 重试保证最终一致）。",
      },
    ],
  },
  {
    id: "pitfall-3",
    title: "3. MySQL B+ 树索引、覆盖索引底层真相与深分页优化",
    bullets: [
      {
        label: "3 层 B+ 树千万级估算逻辑：",
        text: "InnoDB 页大小默认 16KB。非叶子节点仅存“主键(8B) + 页指针(6B) ≈ 14B”，单页可扇出约 1,170 个子节点；假设单行数据 1KB（单叶存 16 行），3 层树约承载 1170 × 1170 × 16 ≈ 2,190 万行，仅需 1-3 次磁盘 I/O（根节点常驻内存）。单表过大后 Buffer Pool 内存无法兜住热页，随机 I/O 飙升。",
      },
      {
        label: "聚簇索引、回表与隐藏主键细节：",
        text: "主键索引（聚簇索引）叶子存整行数据；二级索引叶子存的是“索引列 + 主键 ID”。因此建联合索引 (user_id, status) 时，查 id, user_id, status 全部命中该二级索引（覆盖索引），免去回主键树二次查找（回表）。",
      },
      {
        label: "最左前缀与深分页陷阱：",
        text: "LIMIT 1000000, 20 会让 MySQL 先回表扫描并丢弃前 100 万行完整记录！应改用游标分页（记录上一页最大 last_id）或延迟关联（先在二级覆盖索引子查询定位 20 个主键 ID，再 JOIN 主表取整行）。",
      },
    ],
    code: `-- 联合索引 idx_uid_id (user_id, id)
-- 反模式：扫描并回表丢弃 100 万行，耗时数秒
SELECT * FROM orders WHERE user_id = 1001 ORDER BY id LIMIT 1000000, 20;

-- 正解 A（游标分页，列表下拉加载首选，恒定 < 5ms）：
SELECT * FROM orders WHERE user_id = 1001 AND id > 985420 ORDER BY id LIMIT 20;

-- 正解 B（延迟关联，必须支持跳页时使用，子查询走覆盖索引免回表）：
SELECT o.* FROM orders o
INNER JOIN (SELECT id FROM orders WHERE user_id = 1001 ORDER BY id LIMIT 1000000, 20) t
ON o.id = t.id;`,
  },
  {
    id: "pitfall-4",
    title: "4. MQ 核心工程保障：幂等防重、顺序保证、积压急救与死信队列",
    bullets: [
      {
        label: "幂等性是生命线：",
        text: '网络超时重试决定了 MQ 普遍为 At-Least-Once（至少一次投递）。消费代码必须天然幂等：1）落库利用业务唯一键约束（Unique Index）；2）状态流转附带前置状态条件（WHERE order_no=? AND status="UNPAID"）；3）前置 Redis 去重表辅助拦截。',
      },
      {
        label: "局部有序性保证：",
        text: "Kafka 全局无序但单 Partition 内严格有序。同一订单的“创建 -> 支付 -> 发货”事件必须以 order_id 作为 Partition Key 哈希路由到同一分区，且消费端单线程按序处理该 Key。",
      },
      {
        label: "消息积压急救与死信队列（DLQ）：",
        text: "若下游恢复后积压数千万消息，原分区数限制了最大消费者并发数——应急时新建 10 倍分区的临时 Topic，将原消费者改为纯转发搬运工，同时横向扩容 10 倍消费 Pod 消化新 Topic。反复报错的毒丸消息达重试上限后转入 DLQ 隔离告警。",
      },
    ],
  },
  {
    id: "pitfall-5",
    title: "5. 无状态 K8s 计算平面与有状态托管 RDS 的生产边界",
    bullets: [
      {
        label: "什么叫真正的无状态（Stateless）：",
        text: "任意时刻拔掉某台业务 Pod 电源，用户的登录态（JWT / Redis Session）、上传中的附件（直传 OSS）、定时任务锁（Redis / 调度中心）均不受影响，负载均衡器切流至其余副本即可无感恢复。",
      },
      {
        label: "有状态存储为何慎放自建 K8s：",
        text: "数据库与消息队列极度依赖本地 NVMe 磁盘低延迟 I/O、固定网络拓扑与防脑裂高可用切换。中小团队自维护 K8s StatefulSet 跑主库极易在节点漂移、网络抖动时引发数据损坏。",
      },
      {
        label: "黄金分工：",
        text: "无状态 API / SSR / Worker 全部上 K8s 享受秒级弹性扩缩容；有状态存储（RDS、Redis、Kafka、ES）优先采用云托管服务，开启跨可用区容灾与自动 PITR（按时间点恢复）。",
      },
    ],
  },
  {
    id: "pitfall-6",
    title: "6. 分布式一致性必考：为什么严禁“写完 DB 直接发 MQ”？（本地消息表 Outbox）",
    lead: "最常见的一类生产事故代码，是在业务函数里“先提交数据库事务，紧接着调用发 MQ 接口”：",
    bullets: [
      {
        label: "两种必现故障：",
        text: "1）若 DB 提交成功，发 MQ 时网络闪断或进程 OOM 重启，下游永远收不到消息（账单/积分漏发）；2）若把发 MQ 塞进 DB 事务块内部，MQ 网络卡顿 3 秒会导致 DB 行锁与连接被死死占住 3 秒，瞬间拖垮整个连接池，甚至 MQ 发出去了但 DB 最终回滚（产生幽灵消息）！",
      },
      {
        label: "标准解法一（Transactional Outbox 本地消息表）：",
        text: "借用同一个关系型数据库的本地 ACID 事务，将“插入业务订单”和“插入一条待发送事件（outbox_events 表）”原子提交；随后由后台异步 Relay Worker 轮询未发送记录投递至 MQ，收到 Broker ACK 后标记 SENT。",
      },
      {
        label: "标准解法二（CDC 监听 Binlog）：",
        text: "直接用 Debezium / Canal 监听业务表或 Outbox 表的 Binlog 实时转发 Kafka，业务代码无需关心投递，也省去了轮询 Outbox 表的开销。",
      },
      {
        label: "标准解法三（RocketMQ 事务消息）：",
        text: "先发送对消费者不可见的“半消息”，再执行本地数据库事务，根据结果向 Broker 提交 Commit 或 Rollback；若应用在此期间崩溃，Broker 会主动回查本地事务状态再决定是否投递。代价是绑定特定 MQ 产品，Kafka 不支持这一模型。",
      },
    ],
    code: `// 反模式：非原子操作，随时出现“库写了但消息丢了”
await db.orders.create(orderData);
await kafkaProducer.send({ topic: 'order_created', value: orderData }); // 若此处崩溃则永久不一致！

// 正解：Transactional Outbox（本地消息表，借用本地 DB ACID 保证 100% 原子落盘）
await db.transaction(async (tx) => {
  await tx.orders.create(orderData);
  await tx.outboxEvents.create({
    bizId: orderData.orderNo,
    topic: 'order_created',
    payload: JSON.stringify(orderData),
    status: 'PENDING' // 异步 Worker 轮询或 CDC 订阅投递，投递成功改 SENT，下游做幂等消费
  });
});`,
  },
];

export const QUIZ_DATA: QuizItem[] = [
  {
    id: "quiz-1",
    tag: "SCENARIO 01 · 多维搜索与百万导出",
    q: "运营后台要求按“商品名模糊词 + 时间区间 + 多状态 + 价格段”毫秒级筛选数千万订单，并支持一键导出 50 万条 Excel，怎么设计？",
    hint: "思考：能在 MySQL 主库直接跑多条件 LIKE 和大查询吗？导出能同步返回 HTTP 文件流吗？",
    points: [
      {
        title: "1. 读写与异构分离：",
        detail:
          "核心交易写 MySQL；通过 Canal/Debezium 订阅 Binlog 经 Kafka 异步同步至 Elasticsearch，多维组合筛选与分词查询全部打在 ES 上。",
      },
      {
        title: "2. 异步流式导出：",
        detail:
          "导出绝不能同步阻塞 HTTP 接口！点击导出后写入“导出任务表”并投递 MQ 立即返回任务 ID；后台 Worker 用游标 / search_after 分批流式拉取数据生成文件直传 OSS，完成后通知前端下载 CDN 链接。",
      },
    ],
  },
  {
    id: "quiz-2",
    tag: "SCENARIO 02 · 全链路缓存排查",
    q: "用户修改了个人昵称与头像并提示保存成功，但立刻刷新个人主页看到的仍是旧昵称和旧头像，可能卡在哪几层？如何根治？",
    hint: "思考：从浏览器 -> CDN -> Redis -> MySQL 主从，每一层都可能缓存或延迟！",
    points: [
      {
        title: "1. 头像旧图（静态资源层）：",
        detail:
          "若覆盖上传同名 OSS Key，浏览器强缓存与 CDN 边缘节点均未失效。正解：文件名带内容 Hash 或版本号（如 avatar_v2.webp），数据库存新 URL，天然绕过旧缓存。",
      },
      {
        title: "2. 昵称旧值（动态数据层）：",
        detail:
          "可能是写完 DB 忘了 DEL Redis 缓存，或刚删完缓存但读请求路由到了尚未同步完成的 MySQL 只读从库。正解：先更主库再删 Redis，且用户“写后短时间内的自读”强制路由主库。",
      },
    ],
  },
  {
    id: "quiz-3",
    tag: "SCENARIO 03 · 热点防护辨析",
    q: "顶流明星官宣瞬间，同一条动态 ID 每秒涌入 50 万次读请求；此时若该 Redis Key 恰好到期会发生什么？应该用互斥锁还是逻辑过期？",
    hint: "思考：穿透、击穿、雪崩三者中这属于哪一种？如果 50 万请求抢一把互斥锁等待会发生什么？",
    points: [
      {
        title: "1. 故障定性：",
        detail:
          "属于典型的缓存击穿（单个超级热 Key 过期瞬间高并发回源），同时 50 万 QPS 还会打满单个 Redis 分片网卡（热 Key 问题）。",
      },
      {
        title: "2. 方案选型：",
        detail:
          "优先采用“逻辑过期”（物理不设 TTL，Value 内嵌过期时间戳，发现过期立即返回旧值并由单线程异步刷新）+ API 进程本地二级缓存（Caffeine，短 TTL 2-5s）分担 Redis 单分片压力，避免互斥锁造成海量请求阻塞超时。",
      },
    ],
  },
  {
    id: "quiz-4",
    tag: "SCENARIO 04 · 积分发放一致性",
    q: "用户支付订单成功后需要增加会员积分。如果订单服务在 MySQL 提交支付状态后，调积分服务 RPC 超时失败了，怎么保证积分不漏发且不重复发？",
    hint: "思考：同步 RPC 强耦合有什么问题？网络重试会导致双倍积分吗？",
    points: [
      {
        title: "1. 异步解耦 + 本地消息表：",
        detail:
          "订单服务在更新订单为“已支付”的同一个本地数据库事务内写入一条 Outbox 待发事件，确保支付成功则事件 100% 落盘，随后可靠投递至 Kafka。",
      },
      {
        title: "2. 消费端唯一键幂等：",
        detail:
          "积分服务消费消息时，在积分流水表对 (order_no, biz_type) 建立唯一索引，并且必须在同一个本地事务内完成“插入积分流水 + 增加积分余额”：流水插入因唯一键冲突失败，说明已处理过，直接确认消息即可。这样即使 MQ 重复投递，也不会重复加分，也不会出现“流水写了、余额没加”的半成品状态。",
      },
    ],
  },
  {
    id: "quiz-5",
    tag: "SCENARIO 05 · 计数与排行榜设计",
    q: "文章阅读量每秒产生上万次 +1 更新，同时首页要实时展示“全站热度 Top 100 排行榜”，直接 UPDATE MySQL 行得通吗？",
    hint: "思考：同一行每秒上万次 UPDATE articles SET views = views + 1 在 InnoDB 上会发生什么？",
    points: [
      {
        title: "1. 行锁瓶颈：",
        detail:
          "直接高频 UPDATE MySQL 热点行会引发严重的行级排他锁排队与大量 Redo/Binlog 磁盘刷盘，拖垮主库。",
      },
      {
        title: "2. 正确架构（Write-Behind + ZSet）：",
        detail:
          "阅读计数在 Redis String/Hash 中用 INCR 内存原子累加，同时用 Redis ZSet（跳表）的 ZINCRBY 实时维护 Top 100 榜单（毫秒级 ZREVRANGE 读取）；后台定时任务每分钟批量将增量合并写回 MySQL 持久化。代价是 Redis 宕机时可能丢失最近一分钟的计数——阅读量可以接受，资金、库存类数据绝不能这样做。",
      },
    ],
  },
  {
    id: "quiz-6",
    tag: "SCENARIO 06 · 架构演进克制力",
    q: "新创业项目刚上线，日活 2,000 人、峰值 30 QPS、总数据量 20 万行。团队有人提议直接上 K8s 微服务 + Kafka + ES + MySQL 分库分表，你怎么看？",
    hint: "思考：分布式组件解决什么问题，又带来什么代价？",
    points: [
      {
        title: "1. 坚决反对（典型过度设计）：",
        detail:
          "单机托管 MySQL 配好 B+ 树索引即可轻松支撑数千读 QPS 与千万行以内数据，本地 ACID 事务零分布式心智负担、JOIN 查询极度灵活。",
      },
      {
        title: "2. 阶段一最佳实践：",
        detail:
          "过早引入分库分表、ES 异构同步与微服务会让排障成本与一致性 Bug 指数级膨胀。初期采用“无状态双实例 + 托管主从 MySQL + OSS 存静态文件（按需加轻量 Redis）”即可稳健起步。",
      },
    ],
  },
];

export type NodeId = "api" | "redis" | "kafka" | "mysql" | "es" | "oss" | "kibana";

export type ScenarioId = "read" | "write_cdc" | "mq_peak" | "cache_defense" | "observability";
export type CacheSubId = "penetration" | "breakdown" | "avalanche";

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

export interface MentalMappingItem {
  code: string;
  fe: string;
  be: string;
  diff: string;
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

export const LATENCY_STEPS = [
  {
    val: "~100 ns",
    name: "进程本地内存读取",
    note: "Caffeine / Map 二级缓存，无网络与序列化开销，抵御单点极端热 Key。",
  },
  {
    val: "0.3 - 1 ms",
    name: "Redis 内存缓存 (含内网 RTT)",
    note: "耗时主要在一次 TCP 网络往返；Pipeline 批量命令可大幅摊薄 RTT。",
  },
  {
    val: "3 - 15 ms",
    name: "MySQL 索引事务读写",
    note: "受限于 NVMe SSD 随机 I/O、行锁竞争及 Redo/Binlog 落盘（fsync）。",
  },
  {
    val: "10 - 50 ms",
    name: "Elasticsearch 多维分词检索",
    note: "跨分片 Scatter-Gather 广播查询、倒排链表求交集与相关性打分。",
  },
  {
    val: "15 - 120 ms",
    name: "客户端公网 -> CDN / 源站",
    note: "物理光速与公网握手决定上限，静态大文件必须就近走边缘 CDN。",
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
      "核心业务开启 acks=all 与 min.insync.replicas=2 防丢消息；同一实体事件按业务主键（如 order_id）做 Partition Key 保证局部顺序。",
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
    latency: "5 - 20 ms",
    consistency: "强一致 (ACID)",
    ds: "InnoDB 聚簇 B+ 树索引、Undo Log (MVCC 多版本并发控制)、Redo Log (WAL) 与 Binlog。",
    duty: "作为全系统唯一权威数据源，持久化订单、资金账本、库存与权限状态，通过本地事务保证强一致，借助主从复制扩展读能力。",
    bestPractice:
      "核心交易库开启“双 1 配置”（innodb_flush_log_at_trx_commit=1 & sync_binlog=1）确保崩溃零丢数；高频查询优先设计联合覆盖索引。",
    codeSnippet: `-- 乐观锁防并发超卖：利用当前版本号/库存余量条件原子更新
UPDATE sku_stock
SET available = available - 1, version = version + 1
WHERE sku_id = 10086 AND available >= 1;`,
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
    anti: "严禁将 ES 当作唯一主库（Segment 合并与断电存在丢数风险且无跨文档 ACID）；避免高频单字段局部更新。",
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
    codeSnippet: `// 后端仅用 1ms 签发直传地址，50MB 视频由浏览器直接 PUT 到 OSS
const uploadUrl = await s3.getSignedUrlPromise('putObject', {
  Bucket: 'prod-user-media',
  Key: \`uploads/\${userId}/\${hash}.mp4\`,
  Expires: 300,
});`,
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

export const SCENARIOS: Record<string, ScenarioDef> = {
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
        desc: "仅在 Cache Miss 时回源查询 MySQL（生产常走只读从库）获取结构化字段与资源的 CDN URL。注意：图片/音视频字节流由客户端浏览器直接向 CDN -> OSS 拉取，绝不经过 API 服务器中转；API 与 OSS 仅在签发上传预签名 URL 时交互。",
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
        desc: "主库事务提交后立即执行 DEL 删除旧缓存 Key，下次读请求再按需回填，彻底避免高并发写导致旧值覆盖新值。",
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
        desc: "预扣减成功后写入本地流水/事务消息并投递 Kafka，立刻向前端返回“排队抢购中（HTTP 202）”，前端轮询订单状态或等待 WebSocket 推送。",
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
        desc: "消费端 Worker 按 MySQL 承受上限匀速拉取消息，凭借订单唯一号幂等创建订单并真实扣减 DB 库存；同时注册 15 分钟延迟检查，超时未支付自动关单并回补库存。",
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
  { id: "all", label: "全部组件 (9)" },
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

export const MAPPINGS: MentalMappingItem[] = [
  {
    code: "01 · SINGLE SOURCE OF TRUTH",
    fe: "Redux / Zustand Store",
    be: "MySQL 单一事实来源",
    diff: "分布式核心差异：前端单线程内存更新无竞争；后端需面对多机并发写入与断电持久化，必须依赖 ACID 行锁、MVCC 与 WAL 日志。",
  },
  {
    code: "02 · MEMOIZATION & CACHE",
    fe: "useMemo / TanStack Query",
    be: "Redis 缓存层",
    diff: "分布式核心差异：前端依赖数组变更即同步失效；后端跨网络缓存失效非原子操作，必须处理双写一致性与穿透/击穿/雪崩。",
  },
  {
    code: "03 · PUB-SUB EVENT BUS",
    fe: "EventEmitter / RxJS",
    be: "Kafka / RabbitMQ",
    diff: "分布式核心差异：后端事件必须持久化落盘并容忍网络超时重发，消费端必须通过唯一键幂等设计应对“至少一次投递”带来的重复消息。",
  },
  {
    code: "04 · TRAFFIC SHAPING",
    fe: "Debounce / Throttle",
    be: "网关限流与 MQ 削峰",
    diff: "分布式核心差异：前端防抖保护主线程帧率；后端在网关用令牌桶拒绝超额请求，在写入层用 MQ 将瞬时洪峰拉平保护 DB 连接池。",
  },
  {
    code: "05 · MULTI-TIER CACHE",
    fe: "Memory -> Disk -> CDN",
    be: "本地缓存 + Redis + DB",
    diff: "分布式核心差异：从浏览器、CDN、网关、进程内 Caffeine 到 Redis 构成缓存金字塔，越靠近用户延迟越低，但全链路失效协同越难。",
  },
  {
    code: "06 · OBSERVABILITY",
    fe: "DevTools / Sentry",
    be: "Prometheus + OTel + ELK",
    diff: "分布式核心差异：单次请求横跨网关、多容器与多存储，需结合 Metrics（指标告警）、Traces（跨服务链路耗时）与 Logs（TraceID 聚合日志）三大支柱排障。",
  },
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
        label: "深挖唯一极端不一致时序：",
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
        text: "MySQL 强同步事务、etcd / ZooKeeper。网络分裂或无多数派确认时宁可拒绝写入报错，绝不产生双主脑裂或错乱资金账本。",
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
    lead: "全栈初学者最容易写出的生产事故代码，是在业务函数里“先提交数据库事务，紧接着调用发 MQ 接口”：",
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
        label: "标准解法二（CDC 监听 Binlog / 事务消息）：",
        text: "直接用 Debezium / Canal 监听业务表或 Outbox 表的 Binlog 实时转发 Kafka，业务代码彻底零双写侵入。",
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
          "积分服务消费消息时，在积分流水表对 (order_no, biz_type) 建立数据库唯一索引。即便网络抖动导致 MQ 重复投递，唯一索引也会拦截重复加分，达成精确最终一致。",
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
          "阅读计数在 Redis String/Hash 中用 INCR 内存原子累加，同时用 Redis ZSet（跳表）的 ZINCRBY 实时维护 Top 100 榜单（毫秒级 ZREVRANGE 读取）；后台定时任务每分钟批量将增量合并写回 MySQL 持久化。",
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

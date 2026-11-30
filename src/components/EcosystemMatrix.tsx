import { useMemo, useState } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Toggle } from "@base-ui/react/toggle";
import { RotateCcw } from "lucide-react";
import { MATRIX_CATEGORIES, MATRIX_DATA, TRAITS } from "../data/architectureData";

function buildEngineeringAdvice(selected: Set<string>) {
  const list: { title: string; body: string }[] = [];

  if (selected.has("acid")) {
    list.push({
      title: "单一事实来源（MySQL vs PG 选型）：",
      body: "常规高并发电商/交易主库选 MySQL；需要复杂报表 SQL、JSONB 半结构化索引、PostGIS 地理空间或 pgvector 向量检索时优先选 PostgreSQL。",
    });
  }

  if (selected.has("fast_read")) {
    if (selected.has("acid")) {
      list.push({
        title: "Cache-Aside 读写串联：",
        body: "读先查 Redis，写遵循“先更新主库再删缓存”，全量 Key 必设随机抖动 TTL；分布式锁务必使用 SET key uuid NX PX + Lua 校验释放。",
      });
    } else {
      list.push({
        title: "内存加速与状态提醒：",
        body: "Redis 可提供亚毫秒缓存、ZSet 排行榜与原子限流，但异步主从复制不保证断电零丢失，核心交易数据仍需搭配关系型主库持久化。",
      });
    }
  }

  if (selected.has("search")) {
    if (selected.has("acid")) {
      list.push({
        title: "CQRS + CDC 异构同步：",
        body: "严禁业务代码同步双写 DB 与 ES！应由 Canal/Debezium 订阅主库 Binlog 经 Kafka 异步批量构建 ES 搜索索引。",
      });
    } else {
      list.push({
        title: "检索层定位红线：",
        body: "Elasticsearch 专精分词全文搜索与多维过滤（近实时 ~1s 可见），不支持跨文档强事务，切勿将其作为唯一数据主库。",
      });
    }
  }

  if (selected.has("peak")) {
    list.push({
      title: "削峰与同生态位二选一（Kafka vs RabbitMQ）：",
      body: "十万级高吞吐削峰、CDC 变更流与日志管道选 Kafka；需要复杂路由规则、优先级队列或延迟死信关单的中小吞吐业务选 RabbitMQ。",
    });
  }

  if (selected.has("doc")) {
    list.push({
      title: "半结构化拆分（MongoDB vs JSONB）：",
      body: "极高频变动的深层嵌套文档存 MongoDB；若仅少量动态扩展字段，直接用 PostgreSQL 的 JSONB 即可省去多维护一套数据库。",
    });
  }

  if (selected.has("blob")) {
    list.push({
      title: "大文件旁路直传：",
      body: "后端仅签发短期预签名 URL，前端直传 S3/OSS 并经 CDN 边缘分发，数据库只存文件 URL 字符串，彻底解放 API 带宽。",
    });
  }

  if (selected.has("olap")) {
    list.push({
      title: "OLAP 分析辨析（ClickHouse vs ES）：",
      body: "十亿级埋点宽表聚合计算（SUM/COUNT/留存漏斗）选列存引擎 ClickHouse（经 Kafka 攒批写入）；按关键词全文检索日志选 ES。",
    });
  }

  return list;
}

export function EcosystemMatrix() {
  const [activeCat, setActiveCat] = useState<string>("all");
  const [selectedTraits, setSelectedTraits] = useState<string[]>(["acid", "fast_read"]);

  const selectedSet = useMemo(() => new Set(selectedTraits), [selectedTraits]);

  const recommendedIds = useMemo(() => {
    const rec = new Set<string>();
    for (const t of TRAITS) {
      if (selectedSet.has(t.id)) {
        for (const r of t.rec) rec.add(r);
      }
    }
    return rec;
  }, [selectedSet]);

  const filteredComponents = useMemo(() => {
    return activeCat === "all" ? MATRIX_DATA : MATRIX_DATA.filter((item) => item.cat === activeCat);
  }, [activeCat]);

  const recommendedComponents = useMemo(
    () => MATRIX_DATA.filter((m) => recommendedIds.has(m.id)),
    [recommendedIds],
  );

  const adviceList = useMemo(() => buildEngineeringAdvice(selectedSet), [selectedSet]);

  return (
    <section id="mod-matrix" className="doc-section">
      <div className="section-head">
        <span className="section-eyebrow">MODULE 02 · ECOSYSTEM MATRIX &amp; DECISION ENGINE</span>
        <h2>组件生态位矩阵与选型决策器</h2>
        <p>
          按分类筛选 9 大主流后端数据组件；在下方勾选业务特征，实时高亮匹配组件并生成串联架构建议。
        </p>
      </div>

      {/* Base UI Tabs for Component Category Filtering */}
      <div className="matrix-tabs-wrap">
        <Tabs.Root value={activeCat} onValueChange={(v) => setActiveCat(String(v))}>
          <Tabs.List className="bui-tabs-list" aria-label="组件分类筛选">
            {MATRIX_CATEGORIES.map((cat) => (
              <Tabs.Tab key={cat.id} value={cat.id} className="bui-tab">
                {cat.label}
              </Tabs.Tab>
            ))}
            <Tabs.Indicator className="bui-tabs-indicator" />
          </Tabs.List>
        </Tabs.Root>
      </div>

      {/* Component Bento Grid */}
      <div className="matrix-grid">
        {filteredComponents.map((item) => {
          const isRec = recommendedIds.has(item.id);
          return (
            <div key={item.id} className={`comp-card${isRec ? " recommended" : ""}`}>
              <div className="comp-card-top">
                <span className="comp-card-name">{item.name}</span>
                <span className="mono-pill">{item.catLabel}</span>
              </div>
              <div className="comp-meta-row">
                <span className="comp-meta-label">底层数据结构</span>
                <span>{item.ds}</span>
              </div>
              <div className="comp-meta-row">
                <span className="comp-meta-label">事务与一致性</span>
                <span>{item.consistency}</span>
              </div>
              <div className="comp-meta-row">
                <span className="comp-meta-label">最佳适用场景</span>
                <span>{item.useCases}</span>
              </div>
              <div className="comp-pitfall">
                <strong>避坑红线：</strong>
                {item.pitfalls}
              </div>
            </div>
          );
        })}
      </div>

      {/* Base UI Multiple ToggleGroup Decision Engine */}
      <div className="decision-bento">
        <div>
          <div className="decision-head-row">
            <div>
              <h3 className="decision-head-title">业务特征选型决策器</h3>
              <p className="decision-head-sub">点击下方多选胶囊组合你的系统核心需求</p>
            </div>
            <button type="button" className="m3-btn" onClick={() => setSelectedTraits([])}>
              <RotateCcw size={16} />
              <span>清空勾选</span>
            </button>
          </div>

          <ToggleGroup
            multiple
            value={selectedTraits}
            onValueChange={(next) => setSelectedTraits(next as string[])}
            className="bui-toggle-group"
            aria-label="业务特征多选器"
          >
            {TRAITS.map((trait) => (
              <Toggle key={trait.id} value={trait.id} className="bui-trait-toggle">
                {trait.label}
              </Toggle>
            ))}
          </ToggleGroup>
        </div>

        <div className="decision-output">
          <div>
            <div className="section-eyebrow" style={{ marginBottom: 12 }}>
              推荐组件组合
            </div>
            <div className="rec-pill-row">
              {recommendedComponents.length === 0 ? (
                <span className="mono-pill">请点击左侧业务特征胶囊</span>
              ) : (
                recommendedComponents.map((comp) => (
                  <span key={comp.id} className="rec-pill">
                    {comp.name}
                  </span>
                ))
              )}
            </div>
          </div>

          <div>
            <div className="section-eyebrow" style={{ marginBottom: 12 }}>
              串联架构与同生态位二选一建议
            </div>
            <ul className="wiring-list">
              {adviceList.length === 0 ? (
                <li>按实际业务读写比例与一致性底线选型，切忌脱离流量规模盲目堆砌中间件。</li>
              ) : (
                adviceList.map((item) => (
                  <li key={item.title}>
                    <strong>{item.title}</strong>
                    {item.body}
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

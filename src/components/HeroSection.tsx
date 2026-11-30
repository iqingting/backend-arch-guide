import { LATENCY_STEPS } from "../data/architectureData";

export function HeroSection() {
  return (
    <>
      <section className="hero-bento">
        <div className="hero-primary-card">
          <div className="hero-tag-row">
            <span className="hero-tag">REACT 19 + BASE UI</span>
            <span className="hero-tag">VITE+ &amp; TYPESCRIPT 7</span>
            <span className="hero-tag">FRONTEND -&gt; FULL-STACK</span>
          </div>
          <h1>后端数据架构全景指南</h1>
          <p>
            跳出孤立中间件的碎片化认知，以<strong>数据流向（读路径、写路径、异步同步路径）</strong>
            与<strong>单一事实来源</strong>
            为主线，系统掌握持久化、低延迟、高吞吐与一致性之间的工程权衡。
          </p>
        </div>

        <div className="hero-principles-grid">
          <div className="principle-tile teal">
            <h3>单一事实来源</h3>
            <p>确立唯一关系型主库（MySQL/PG），缓存与搜索索引均为可随时重建的派生只读视图。</p>
          </div>
          <div className="principle-tile">
            <h3>读写路径分离</h3>
            <p>写链路保 ACID 强一致；读链路借由 Redis 与倒排索引追求亚毫秒至毫秒级低延迟。</p>
          </div>
          <div className="principle-tile">
            <h3>异步解耦削峰</h3>
            <p>通过 Kafka 与 CDC Binlog 订阅打破同步强耦合，用可控延迟换取系统高可用。</p>
          </div>
          <div className="principle-tile coral">
            <h3>平面职责隔离</h3>
            <p>
              无状态计算平面（K8s）、有状态存储平面（RDS）与旁路可观测平面（Metrics/Traces/Logs）彻底解耦。
            </p>
          </div>
        </div>
      </section>

      <section className="latency-ruler-card" aria-label="延迟数量级物理标尺">
        <div className="latency-ruler-head">
          <div>
            <span className="section-eyebrow">ENGINEERING INTUITION · 架构权衡的物理标尺</span>
            <h3 style={{ fontSize: "1.3rem", fontWeight: 850, marginTop: 4 }}>
              为什么需要多级存储与缓存？先建立延迟数量级直觉
            </h3>
          </div>
          <span className="mono-pill">同机房内网基准 (P50 - P99)</span>
        </div>
        <div className="latency-ruler-grid">
          {LATENCY_STEPS.map((item) => (
            <div key={item.val} className="latency-step">
              <span className="latency-step-val">{item.val}</span>
              <span className="latency-step-name">{item.name}</span>
              <span className="latency-step-note">{item.note}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

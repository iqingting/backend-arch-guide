import { CAPACITY_HOOK, DESIGN_PRINCIPLES, LATENCY_STEPS } from "../data/architectureData";
import { ChapterBridge, SectionHead } from "./SectionHead";

export function PhysicalConstraints() {
  return (
    <section id="mod-physics" className="doc-section">
      <SectionHead id="mod-physics">
        <p>用一个具体场景算一笔账。</p>
      </SectionHead>

      <div className="hook-card">
        <span className="mono-pill tertiary">场景</span>
        <p className="hook-scenario">{CAPACITY_HOOK.scenario}</p>
        <ol className="calc-list">
          {CAPACITY_HOOK.steps.map((s, i) => (
            <li key={s.label} className="calc-step">
              <span className="calc-idx">{i + 1}</span>
              <div>
                <div className="calc-label">{s.label}</div>
                <div className="calc-formula">{s.calc}</div>
                <p className="calc-note">{s.note}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="hook-conclusion">{CAPACITY_HOOK.conclusion}</p>
      </div>

      <section className="latency-ruler-card" aria-label="延迟数量级标尺">
        <div className="latency-ruler-head">
          <h3 className="sub-head" style={{ margin: 0 }}>
            每一层有多快：延迟数量级标尺
          </h3>
          <span className="mono-pill">同机房内网典型值</span>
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
        <p className="sub-lead" style={{ margin: 0 }}>
          相邻两层之间通常相差一个数量级。回到上面的场景：如果 95% 的请求能在 Redis
          命中，数据库实际只需承受约 250 QPS，同时占用的连接从约 120 个降到 6
          个左右。命中缓存的请求只需 1 - 2 ms；未命中的 5% 仍需约 24
          ms，但数据库不再过载、不再排队，P99 可以稳定在 50 ms 以内。
        </p>
      </section>

      <h3 className="sub-head">由此推出四条设计原则</h3>
      <div className="hero-principles-grid four">
        {DESIGN_PRINCIPLES.map((p) => (
          <div key={p.title} className={`principle-tile ${p.tone}`}>
            <h3>{p.title}</h3>
            <p>{p.body}</p>
          </div>
        ))}
      </div>

      <ChapterBridge id="mod-physics" />
    </section>
  );
}

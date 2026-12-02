import { CORE_METRICS, REQUEST_LIFECYCLE, STATE_CONTRAST } from "../data/architectureData";
import { ChapterBridge, SectionHead } from "./SectionHead";

export function RequestBasics() {
  return (
    <section id="mod-basics" className="doc-section">
      <SectionHead id="mod-basics">
        <p>
          先看最简单的形态：电商平台刚上线时，整个后端就是“负载均衡 + 应用服务 +
          一个数据库”。用户打开商品详情页，一次请求依次经过下面四步。
        </p>
      </SectionHead>

      <div className="lifecycle-row">
        {REQUEST_LIFECYCLE.map((s) => (
          <div key={s.step} className="lifecycle-step">
            <div className="lifecycle-top">
              <span className="mono-pill primary">
                {s.step} · {s.layer}
              </span>
              <span className="lifecycle-cost">{s.cost}</span>
            </div>
            <h3>{s.title}</h3>
            <p>{s.desc}</p>
          </div>
        ))}
      </div>

      <h3 className="sub-head">衡量一个后端系统的六个指标</h3>
      <p className="sub-lead">
        后面所有架构决策，本质上都是在这几个指标之间做取舍：要更低的延迟就要多一份缓存副本，多一份副本就要处理一致性；要更高的吞吐就要异步化，异步化就要接受“稍后生效”。
      </p>
      <div className="metric-grid">
        {CORE_METRICS.map((m) => (
          <div key={m.term} className="metric-card">
            <span className="metric-term">{m.term}</span>
            <p className="metric-def">{m.def}</p>
            <p className="metric-example">{m.example}</p>
          </div>
        ))}
      </div>

      <h3 className="sub-head">最关键的区分：无状态 vs 有状态</h3>
      <p className="sub-lead">
        四步之中，应用层和数据层的扩展方式截然不同。理解这一点，就理解了为什么后端架构的复杂度几乎全部集中在数据层。
      </p>
      <div className="state-contrast">
        {STATE_CONTRAST.map((c) => (
          <div key={c.kind} className={`state-card ${c.kind}`}>
            <h4>{c.title}</h4>
            <ul>
              {c.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <ChapterBridge id="mod-basics" />
    </section>
  );
}

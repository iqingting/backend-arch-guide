import { MAPPINGS } from "../data/architectureData";

export function MentalMapping() {
  return (
    <section id="mod-mapping" className="doc-section">
      <div className="section-head">
        <span className="section-eyebrow">MODULE 03 · MENTAL MODEL BRIDGE</span>
        <h2>前端到全栈思维映射</h2>
        <p>
          后端架构与前端状态管理高度同构，核心跨越在于从“单机内存与单线程”进入“分布式网络、磁盘持久化与高并发竞争”。
        </p>
      </div>

      <div className="mapping-bento">
        {MAPPINGS.map((m) => (
          <div key={m.code} className="mapping-card">
            <span className="mono-pill primary" style={{ alignSelf: "flex-start" }}>
              {m.code}
            </span>
            <div className="mapping-pair-row">
              <div className="mapping-side">
                <div className="mapping-side-label">FRONTEND</div>
                <div className="mapping-side-name">{m.fe}</div>
              </div>
              <div className="mapping-arrow" aria-hidden="true">
                &rarr;
              </div>
              <div className="mapping-side backend">
                <div className="mapping-side-label">BACKEND</div>
                <div className="mapping-side-name">{m.be}</div>
              </div>
            </div>
            <div className="mapping-diff-box">{m.diff}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

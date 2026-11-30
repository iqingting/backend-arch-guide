import { useState } from "react";
import { Slider } from "@base-ui/react/slider";
import { STAGES } from "../data/architectureData";

export function ScalingTimeline() {
  const [stageIdx, setStageIdx] = useState<number>(0);
  const current = STAGES[stageIdx] ?? STAGES[0];

  return (
    <section id="mod-timeline" className="doc-section">
      <div className="section-head">
        <span className="section-eyebrow">MODULE 04 · SCALING EVOLUTION</span>
        <h2>架构演进时间轴（100 QPS -&gt; 100k+ QPS）</h2>
        <p>
          架构随流量与数据规模演进，切忌过早引入分布式复杂度。拖动 Base UI 滑块或点击阶段卡片对比 4
          个量级阶段的演进逻辑。
        </p>
      </div>

      <div className="timeline-card">
        <div className="stage-pills">
          {STAGES.map((s, idx) => (
            <button
              key={s.num}
              type="button"
              className={`stage-pill-btn${idx === stageIdx ? " active" : ""}`}
              onClick={() => setStageIdx(idx)}
            >
              <div className="stage-pill-num">{s.num}</div>
              <div className="stage-pill-title">{s.title}</div>
              <div className="stage-pill-qps">{s.qps}</div>
            </button>
          ))}
        </div>

        {/* Base UI Slider */}
        <div className="bui-slider-bar">
          <span className="mono-pill">100 QPS</span>
          <Slider.Root
            className="bui-slider-root"
            min={0}
            max={3}
            step={1}
            value={stageIdx}
            onValueChange={(val) => {
              if (typeof val === "number") setStageIdx(val);
            }}
          >
            <Slider.Control className="bui-slider-control">
              <Slider.Track className="bui-slider-track">
                <Slider.Indicator className="bui-slider-indicator" />
                <Slider.Thumb aria-label="架构演进阶段滑块" className="bui-slider-thumb" />
              </Slider.Track>
            </Slider.Control>
          </Slider.Root>
          <span className="mono-pill primary">100k+ QPS</span>
        </div>

        <div className="stage-summary-row">
          <div className="stage-stat-tile">
            <div className="inspector-metric-label">并发量级</div>
            <div className="inspector-metric-val">{current.qps}</div>
          </div>
          <div className="stage-stat-tile">
            <div className="inspector-metric-label">数据规模</div>
            <div className="inspector-metric-val">{current.scale}</div>
          </div>
          <div className="stage-stat-tile">
            <div className="inspector-metric-label">架构形态</div>
            <div className="inspector-metric-val" style={{ fontFamily: "var(--font-sans)" }}>
              {current.form}
            </div>
          </div>
        </div>

        <div className="stage-stack-bar">
          <span className="mono-pill">当前技术栈</span>
          {current.stack.map((st) => (
            <span key={st.n} className={`mono-pill${st.add ? " secondary" : ""}`}>
              {st.add ? `+ ${st.n}` : st.n}
            </span>
          ))}
        </div>

        <div className="stage-columns">
          <div className="stage-col">
            <h4 style={{ color: "var(--md-sys-color-error)" }}>核心瓶颈</h4>
            <ul>
              {current.bottlenecks.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="stage-col">
            <h4 style={{ color: "var(--md-sys-color-primary)" }}>演进动作</h4>
            <ul>
              {current.actions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="stage-col">
            <h4 style={{ color: "var(--md-sys-color-tertiary)" }}>新引入工程代价</h4>
            <ul>
              {current.tradeoffs.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

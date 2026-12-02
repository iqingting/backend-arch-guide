import { useState } from "react";
import { Slider } from "@base-ui/react/slider";
import { STAGES } from "../data/architectureData";
import { ChapterBridge, SectionHead } from "./SectionHead";

export function ScalingTimeline() {
  const [stageIdx, setStageIdx] = useState<number>(0);
  const current = STAGES[stageIdx] ?? STAGES[0];

  return (
    <section id="mod-timeline" className="doc-section">
      <SectionHead id="mod-timeline">
        <p>
          同一个电商平台，从上线到大促峰值 10 万 QPS，大致会经历 {STAGES.length}{" "}
          个阶段。每个阶段都按“遇到什么瓶颈 → 做了什么 →
          付出什么代价”来看：组件不是因为“大厂都在用”而引入的，而是因为某个具体瓶颈出现了。点击阶段卡片或拖动滑块切换。
        </p>
      </SectionHead>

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

        <div className="bui-slider-bar">
          <span className="mono-pill">100 QPS</span>
          <Slider.Root
            className="bui-slider-root"
            min={0}
            max={STAGES.length - 1}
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

      <ChapterBridge id="mod-timeline" />
    </section>
  );
}

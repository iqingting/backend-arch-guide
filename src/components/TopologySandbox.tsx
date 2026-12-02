import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Toggle } from "@base-ui/react/toggle";
import { Play, Pause, ChevronLeft, ChevronRight, Layers, PanelRightOpen } from "lucide-react";
import {
  NODES,
  NODE_LIST,
  BASE_EDGES,
  SCENARIO_TABS,
  CACHE_SUB_OPTIONS,
  SCENARIOS,
  type NodeId,
  type ScenarioId,
  type CacheSubId,
  type ScenarioKey,
} from "../data/architectureData";
import { ChapterBridge, SectionHead } from "./SectionHead";

interface TopologySandboxProps {
  scenarioId: ScenarioId;
  onScenarioChange: (id: ScenarioId) => void;
  selectedNodeId: NodeId;
  drawerOpen: boolean;
  onInspectNode: (id: NodeId) => void;
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
}

function estimateLabelWidth(text: string, fontSize: number, padX: number, minWidth = 120): number {
  let width = 0;
  for (let i = 0; i < text.length; i++) {
    width += text.charCodeAt(i) > 127 ? fontSize * 1.02 : fontSize * 0.62;
  }
  return Math.max(minWidth, Math.ceil(width + padX));
}

function computePath(fromId: NodeId, toId: NodeId, curve = 0) {
  const a = NODES[fromId];
  const b = NODES[toId];
  const ac = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
  const bc = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
  const dx = bc.x - ac.x;
  const dy = bc.y - ac.y;

  let sx = ac.x;
  let sy = ac.y;
  let ex = bc.x;
  let ey = bc.y;

  if (Math.abs(dy) > Math.abs(dx) * 0.45) {
    sy = dy > 0 ? a.y + a.h : a.y;
    ey = dy > 0 ? b.y : b.y + b.h;
  } else {
    sx = dx > 0 ? a.x + a.w : a.x;
    ex = dx > 0 ? b.x : b.x + b.w;
  }

  const mx = (sx + ex) / 2;
  const my = (sy + ey) / 2;
  const len = Math.hypot(ex - sx, ey - sy) || 1;
  const cx = mx - ((ey - sy) / len) * curve;
  const cy = my + ((ex - sx) / len) * curve;

  return {
    d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
    lx: (sx + 2 * cx + ex) / 4,
    ly: (sy + 2 * cy + ey) / 4,
  };
}

export function TopologySandbox({
  scenarioId,
  onScenarioChange,
  selectedNodeId,
  drawerOpen,
  onInspectNode,
}: TopologySandboxProps) {
  const [cacheSub, setCacheSub] = useState<CacheSubId>("penetration");
  const [stepIdx, setStepIdx] = useState(0);
  const [showAllMode, setShowAllMode] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [inView, setInView] = useState(true);
  const reducedMotion = usePrefersReducedMotion();

  const stageRef = useRef<HTMLDivElement>(null);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const particleRefs = useRef<(SVGCircleElement | null)[]>([]);

  // 场景切换（Tab 点击或从抽屉跳转）时重置推演进度
  const [prevScenarioId, setPrevScenarioId] = useState(scenarioId);
  if (prevScenarioId !== scenarioId) {
    setPrevScenarioId(scenarioId);
    setStepIdx(0);
    setIsPlaying(false);
    setShowAllMode(false);
  }

  const scenarioKey: ScenarioKey =
    scenarioId === "cache_defense" ? `cache_defense_${cacheSub}` : scenarioId;
  const currentScenario = SCENARIOS[scenarioKey];
  const safeStepIdx = stepIdx % currentScenario.steps.length;
  const currentStep = currentScenario.steps[safeStepIdx];

  const activeEdges = useMemo(() => {
    if (showAllMode) {
      return currentScenario.steps.flatMap((s) => s.edges);
    }
    return currentStep.edges;
  }, [showAllMode, currentScenario, currentStep]);

  const activeNodeSet = useMemo(() => {
    const set = new Set<NodeId>();
    activeEdges.forEach((e) => {
      set.add(e.from);
      set.add(e.to);
    });
    return set;
  }, [activeEdges]);

  // Auto-advance timer when playing
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % currentScenario.steps.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isPlaying, currentScenario.steps.length]);

  // 画布滚出视口时暂停粒子动画，避免无意义的逐帧计算
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const animateParticles = inView && !reducedMotion;

  // Smooth SVG particle flow along active quadratic paths
  useEffect(() => {
    if (!animateParticles) return;
    let rafId = 0;
    const t0 = performance.now();

    const frame = (now: number) => {
      const prog = ((now - t0) % 1800) / 1800;
      for (let i = 0; i < activeEdges.length; i++) {
        const pathEl = pathRefs.current[i];
        const circleEl = particleRefs.current[i];
        if (!pathEl || !circleEl) continue;
        try {
          const total = pathEl.getTotalLength();
          const pt = pathEl.getPointAtLength(prog * total);
          circleEl.setAttribute("cx", String(pt.x));
          circleEl.setAttribute("cy", String(pt.y));
        } catch {
          // Ignore transient SVG unmount measurement errors
        }
      }
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [activeEdges, animateParticles]);

  const handlePrev = () => {
    setIsPlaying(false);
    setShowAllMode(false);
    setStepIdx((prev) => (prev - 1 + currentScenario.steps.length) % currentScenario.steps.length);
  };

  const handleNext = () => {
    setIsPlaying(false);
    setShowAllMode(false);
    setStepIdx((prev) => (prev + 1) % currentScenario.steps.length);
  };

  return (
    <section id="mod-sandbox" className="doc-section">
      <SectionHead id="mod-sandbox">
        <p>
          下图是演进到第四阶段后的完整拓扑，按职责分为四个平面：无状态计算、缓存与事件总线、有状态数据、旁路可观测。切换上方的{" "}
          {SCENARIO_TABS.length}{" "}
          条链路，逐步推演一次读请求、一次写请求、一次秒杀、一次缓存故障和一次线上排障时，数据分别经过哪些组件。
        </p>
        <p>
          <strong>点击任意组件节点</strong>
          ，可以在右侧抽屉查看它的底层数据结构、生产配置要点、代码示例和反模式。
        </p>
      </SectionHead>

      <div className="m3-surface-card">
        <div className="sandbox-controls-header">
          <Tabs.Root
            value={scenarioId}
            onValueChange={(val) => onScenarioChange(val as ScenarioId)}
          >
            <Tabs.List className="bui-tabs-list" aria-label="核心架构数据流场景">
              {SCENARIO_TABS.map((tab) => (
                <Tabs.Tab key={tab.id} value={tab.id} className="bui-tab">
                  {tab.label}
                </Tabs.Tab>
              ))}
              <Tabs.Indicator className="bui-tabs-indicator" />
            </Tabs.List>
          </Tabs.Root>

          {scenarioId === "cache_defense" && (
            <div className="sub-segmented-bar">
              <span className="sub-label">缓存异常子模式：</span>
              <ToggleGroup
                value={[cacheSub]}
                onValueChange={(next) => {
                  const chosen = next[0] as CacheSubId | undefined;
                  if (chosen) {
                    setIsPlaying(false);
                    setShowAllMode(false);
                    setStepIdx(0);
                    setCacheSub(chosen);
                  }
                }}
                className="bui-toggle-group"
                aria-label="缓存异常子模式"
              >
                {CACHE_SUB_OPTIONS.map((opt) => (
                  <Toggle key={opt.id} value={opt.id} className="bui-sub-toggle">
                    {opt.label}
                  </Toggle>
                ))}
              </ToggleGroup>
            </div>
          )}

          {/* Playback Controls & Quick Drawer Trigger */}
          <div className="playback-strip">
            <div className="playback-group">
              <button
                type="button"
                className="m3-btn filled"
                onClick={() => {
                  if (isPlaying) {
                    setIsPlaying(false);
                  } else {
                    setShowAllMode(false);
                    setIsPlaying(true);
                  }
                }}
              >
                {isPlaying ? <Pause size={17} /> : <Play size={17} />}
                <span>{isPlaying ? "暂停" : "自动播放"}</span>
              </button>
              <button type="button" className="m3-btn" onClick={handlePrev}>
                <ChevronLeft size={18} />
                <span>上一步</span>
              </button>
              <button type="button" className="m3-btn" onClick={handleNext}>
                <span>下一步</span>
                <ChevronRight size={18} />
              </button>
              <button
                type="button"
                className={`m3-btn tonal${showAllMode ? " active-mode" : ""}`}
                onClick={() => {
                  setIsPlaying(false);
                  setShowAllMode((v) => !v);
                }}
              >
                <Layers size={17} />
                <span>全部展示</span>
              </button>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <span className="mono-pill primary">
                {showAllMode
                  ? `ALL STEPS (${currentScenario.steps.length})`
                  : `STEP ${safeStepIdx + 1} / ${currentScenario.steps.length}`}
              </span>
              <button
                type="button"
                className="m3-btn"
                onClick={() => onInspectNode(selectedNodeId)}
              >
                <PanelRightOpen size={17} />
                <span>打开节点详情抽屉</span>
              </button>
            </div>
          </div>
        </div>

        <div className="svg-stage-card">
          <div className="svg-stage-topbar">
            <div className="svg-legend">
              <span className="legend-item">
                <span className="legend-dot" style={{ background: "var(--svg-secondary)" }} />
                缓存 / 对象高速链路
              </span>
              <span className="legend-item">
                <span className="legend-dot" style={{ background: "var(--svg-primary)" }} />
                主库 / 检索持久化链路
              </span>
              <span className="legend-item">
                <span className="legend-dot" style={{ background: "var(--svg-tertiary)" }} />
                异步事件 / 观测旁路
              </span>
              <span className="legend-item">
                <span className="legend-dot" style={{ background: "var(--svg-error)" }} />
                异常穿透 / 故障冲击
              </span>
            </div>

            <div className="node-quick-bar" aria-label="快捷打开节点详情">
              {NODE_LIST.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  className="node-chip-trigger"
                  onClick={() => onInspectNode(node.id)}
                >
                  <span>{node.shortName}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="svg-scroll-wrap" ref={stageRef}>
            <svg id="arch-svg" viewBox="0 0 1400 720" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <marker
                  id="arr-primary"
                  viewBox="0 0 12 12"
                  refX="9.5"
                  refY="6"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 10.5 6 L 0 10.5 z" style={{ fill: "var(--svg-primary)" }} />
                </marker>
                <marker
                  id="arr-secondary"
                  viewBox="0 0 12 12"
                  refX="9.5"
                  refY="6"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 10.5 6 L 0 10.5 z" style={{ fill: "var(--svg-secondary)" }} />
                </marker>
                <marker
                  id="arr-tertiary"
                  viewBox="0 0 12 12"
                  refX="9.5"
                  refY="6"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 10.5 6 L 0 10.5 z" style={{ fill: "var(--svg-tertiary)" }} />
                </marker>
                <marker
                  id="arr-error"
                  viewBox="0 0 12 12"
                  refX="9.5"
                  refY="6"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 10.5 6 L 0 10.5 z" style={{ fill: "var(--svg-error)" }} />
                </marker>
              </defs>

              {/* Architectural Planes */}
              <rect x="16" y="14" width="1368" height="148" rx="26" className="svg-zone" />
              <text x="40" y="44" className="svg-zone-title">
                COMPUTE PLANE · 无状态接入与计算层
              </text>

              <rect x="16" y="186" width="1368" height="164" rx="26" className="svg-zone" />
              <text x="40" y="216" className="svg-zone-title">
                CACHE &amp; EVENT BUS · 高速缓存与异步事件总线
              </text>

              <rect x="16" y="374" width="1368" height="174" rx="26" className="svg-zone" />
              <text x="40" y="404" className="svg-zone-title">
                STATEFUL DATA PLANE · 持久化主库、检索与对象存储
              </text>

              <rect x="16" y="572" width="1368" height="134" rx="26" className="svg-zone" />
              <text x="40" y="600" className="svg-zone-title">
                OBSERVABILITY PLANE · 旁路指标、链路与日志大盘
              </text>

              {/* Base Topology Connections */}
              <g>
                {BASE_EDGES.map(([u, v]) => {
                  const p = computePath(u, v, 0);
                  return <path key={`${u}-${v}`} d={p.d} className="edge-base" />;
                })}
              </g>

              {/* Active Scenario Edges + Step Pills */}
              <g>
                {activeEdges.map((edge, idx) => {
                  const geom = computePath(edge.from, edge.to, edge.curve);
                  const w = estimateLabelWidth(edge.label, 15.5, 36);
                  const h = 36;
                  return (
                    <g key={`${edge.from}-${edge.to}-${idx}`}>
                      <path
                        ref={(el) => {
                          pathRefs.current[idx] = el;
                        }}
                        d={geom.d}
                        className="edge-active"
                        style={{ stroke: edge.color }}
                        markerEnd={`url(#${edge.marker})`}
                      />
                      <rect
                        x={geom.lx - w / 2}
                        y={geom.ly - h / 2}
                        width={w}
                        height={h}
                        rx="18"
                        style={{ stroke: edge.color }}
                        className="edge-pill-bg"
                      />
                      <text
                        x={geom.lx}
                        y={geom.ly + 1}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        className="edge-pill-text"
                      >
                        {edge.label}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Interactive Architecture Nodes */}
              <g>
                {NODE_LIST.map((n) => {
                  const isSelected = drawerOpen && selectedNodeId === n.id;
                  const isActive = activeNodeSet.has(n.id);
                  const titleY = n.y + Math.round(n.h * 0.42);
                  const subY = n.y + Math.round(n.h * 0.74);
                  const bw = estimateLabelWidth(n.badge, 13.5, 24, 72);
                  const bx = n.x + n.w - bw - 16;
                  const by = n.y + 16;

                  return (
                    <g
                      key={n.id}
                      className={`arch-node${isSelected ? " selected" : ""}${
                        isActive ? " active-in-step" : ""
                      }`}
                      role="button"
                      tabIndex={0}
                      aria-label={`查看 ${n.title} 详情`}
                      onClick={() => onInspectNode(n.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onInspectNode(n.id);
                        }
                      }}
                    >
                      <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="22" className="node-bg" />
                      <rect
                        x={n.x - 4}
                        y={n.y - 4}
                        width={n.w + 8}
                        height={n.h + 8}
                        rx="26"
                        style={{ stroke: n.color }}
                        className="node-ring"
                      />
                      <circle cx={n.x + 28} cy={n.y + n.h / 2} r="8.5" style={{ fill: n.color }} />
                      <text x={n.x + 50} y={titleY} className="node-title">
                        {n.title}
                      </text>
                      <text x={n.x + 50} y={subY} className="node-sub">
                        {n.sub}
                      </text>
                      <rect
                        x={bx}
                        y={by}
                        width={bw}
                        height="28"
                        rx="14"
                        className="node-badge-bg"
                      />
                      <text
                        x={bx + bw / 2}
                        y={by + 15}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        className="node-badge-text"
                      >
                        {n.badge}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Moving Flow Particles */}
              <g aria-hidden="true">
                {!reducedMotion &&
                  activeEdges.map((edge, idx) => (
                    <circle
                      key={`p-${idx}`}
                      ref={(el) => {
                        particleRefs.current[idx] = el;
                      }}
                      r="8"
                      style={{
                        fill: edge.color,
                        stroke: "var(--svg-particle-stroke)",
                        strokeWidth: 2.5,
                      }}
                    />
                  ))}
              </g>
            </svg>
          </div>

          {/* Step Story Narrative */}
          <div className="step-story-box">
            <div className="step-story-top">
              <span className="step-story-title">
                {showAllMode ? "全链路总览模式" : currentStep.title}
              </span>
              <span className="mono-pill secondary">{currentScenario.tag}</span>
            </div>
            <p className="step-story-desc">
              {showAllMode
                ? currentScenario.steps.map((s) => s.title).join("  ->  ")
                : currentStep.desc}
            </p>
            {!showAllMode && currentStep.callout && (
              <div className="step-story-callout">{currentStep.callout}</div>
            )}
          </div>
        </div>
      </div>

      <ChapterBridge id="mod-sandbox" />
    </section>
  );
}

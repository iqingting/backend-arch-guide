import { Drawer } from "@base-ui/react/drawer";
import { X, ArrowUpRight, Layers, ShieldAlert, Cpu, Sparkles } from "lucide-react";
import { NODES, NODE_LIST, type NodeId, type ScenarioId } from "../data/architectureData";

interface NodeDetailDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedNodeId: NodeId;
  onSelectNode: (id: NodeId) => void;
  onJumpScenario: (scenarioId: ScenarioId) => void;
}

export function NodeDetailDrawer({
  open,
  onOpenChange,
  selectedNodeId,
  onSelectNode,
  onJumpScenario,
}: NodeDetailDrawerProps) {
  const node = NODES[selectedNodeId];

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} swipeDirection="right">
      <Drawer.Portal>
        <Drawer.Backdrop className="bui-drawer-backdrop" />
        <Drawer.Viewport className="bui-drawer-viewport">
          <Drawer.Popup className="bui-drawer-popup" aria-label={`${node.title} 深度技术档案`}>
            <Drawer.Content className="bui-drawer-content">
              <div className="drawer-top-header">
                <div>
                  <span className="mono-pill secondary">{node.role}</span>
                  <Drawer.Title className="drawer-title">{node.title}</Drawer.Title>
                  <Drawer.Description className="drawer-sub">{node.sub}</Drawer.Description>
                </div>
                <Drawer.Close className="drawer-close-btn" aria-label="关闭节点详情抽屉">
                  <X size={20} />
                </Drawer.Close>
              </div>

              {/* Quick Node Switcher Inside Drawer */}
              <div>
                <div className="section-eyebrow" style={{ marginBottom: 8, fontSize: "0.8rem" }}>
                  快速切换组件档案（支持向右滑动关闭）
                </div>
                <div className="drawer-switcher-row">
                  {NODE_LIST.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`drawer-node-pill${item.id === selectedNodeId ? " active" : ""}`}
                      onClick={() => onSelectNode(item.id)}
                    >
                      {item.shortName}
                    </button>
                  ))}
                </div>
              </div>

              {/* Core Latency & Consistency Metrics */}
              <div className="drawer-metrics-grid">
                <div className="inspector-metric">
                  <div className="inspector-metric-label">典型延迟量级</div>
                  <div className="inspector-metric-val">{node.latency}</div>
                </div>
                <div className="inspector-metric">
                  <div className="inspector-metric-label">一致性模型</div>
                  <div className="inspector-metric-val">{node.consistency}</div>
                </div>
              </div>

              {/* Underlying Data Structures */}
              <div className="inspector-section">
                <h4>
                  <Cpu size={15} style={{ verticalAlign: "-2px", marginRight: 6 }} />
                  底层核心数据结构
                </h4>
                <p>{node.ds}</p>
              </div>

              {/* Architectural Responsibility */}
              <div className="inspector-section">
                <h4>
                  <Layers size={15} style={{ verticalAlign: "-2px", marginRight: 6 }} />
                  架构定位与核心职责
                </h4>
                <p>{node.duty}</p>
              </div>

              {/* Production Best Practices & Code */}
              <div className="inspector-section practice">
                <h4>
                  <Sparkles size={15} style={{ verticalAlign: "-2px", marginRight: 6 }} />
                  生产配置与实战要点
                </h4>
                <p>{node.bestPractice}</p>
                <pre className="code-block" style={{ marginTop: 6 }}>
                  {node.codeSnippet}
                </pre>
              </div>

              {/* Anti-patterns & Redlines */}
              <div className="inspector-section danger">
                <h4>
                  <ShieldAlert size={15} style={{ verticalAlign: "-2px", marginRight: 6 }} />
                  常见反模式与生产红线
                </h4>
                <p>{node.anti}</p>
              </div>

              {/* Jump to Related Data-Flow Scenario */}
              <div>
                <div className="section-eyebrow" style={{ marginBottom: 10, fontSize: "0.8rem" }}>
                  关联数据流演练链路
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  {node.relatedScenarios.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      className="m3-btn"
                      onClick={() => {
                        onJumpScenario(sc.id);
                        onOpenChange(false);
                      }}
                    >
                      <span>{sc.label}</span>
                      <ArrowUpRight size={16} />
                    </button>
                  ))}
                </div>
              </div>
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

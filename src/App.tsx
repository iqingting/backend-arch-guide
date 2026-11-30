import { useCallback, useEffect, useState } from "react";
import { NavRail } from "./components/NavRail";
import { HeroSection } from "./components/HeroSection";
import { TopologySandbox } from "./components/TopologySandbox";
import { NodeDetailDrawer } from "./components/NodeDetailDrawer";
import { EcosystemMatrix } from "./components/EcosystemMatrix";
import { MentalMapping } from "./components/MentalMapping";
import { ScalingTimeline } from "./components/ScalingTimeline";
import { PitfallsAccordion } from "./components/PitfallsAccordion";
import { SelfTestQuiz } from "./components/SelfTestQuiz";
import type { NodeId, ScenarioId } from "./data/architectureData";

function getInitialTheme(): "light" | "dark" {
  try {
    const saved = localStorage.getItem("m3_arch_theme");
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // Ignore storage access errors
  }
  if (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }
  return "light";
}

export function App() {
  const [theme, setTheme] = useState<"light" | "dark">(getInitialTheme);
  const [selectedNodeId, setSelectedNodeId] = useState<NodeId>("mysql");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [externalScenario, setExternalScenario] = useState<ScenarioId | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("m3_arch_theme", theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  const handleInspectNode = useCallback((id: NodeId) => {
    setSelectedNodeId(id);
    setDrawerOpen(true);
  }, []);

  const handleConsumedExternalScenario = useCallback(() => {
    setExternalScenario(null);
  }, []);

  return (
    <>
      <NavRail
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
      />

      <main className="main-canvas">
        <HeroSection />

        <TopologySandbox
          selectedNodeId={selectedNodeId}
          drawerOpen={drawerOpen}
          onInspectNode={handleInspectNode}
          externalScenario={externalScenario}
          onConsumedExternalScenario={handleConsumedExternalScenario}
        />

        <EcosystemMatrix />
        <MentalMapping />
        <ScalingTimeline />
        <PitfallsAccordion />
        <SelfTestQuiz />

        <footer className="doc-footer">
          <span>后端数据架构全景指南 · React 19 + Base UI Edition</span>
          <span>Vite+ &amp; TypeScript 7 · 全宽自适应布局 · 右侧手势抽屉</span>
        </footer>
      </main>

      <NodeDetailDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        selectedNodeId={selectedNodeId}
        onSelectNode={setSelectedNodeId}
        onJumpScenario={(scId) => setExternalScenario(scId)}
      />
    </>
  );
}

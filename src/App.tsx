import { useCallback, useEffect, useState } from "react";
import { NavRail } from "./components/NavRail";
import { HeroSection } from "./components/HeroSection";
import { RequestBasics } from "./components/RequestBasics";
import { PhysicalConstraints } from "./components/PhysicalConstraints";
import { ScalingTimeline } from "./components/ScalingTimeline";
import { TopologySandbox } from "./components/TopologySandbox";
import { NodeDetailDrawer } from "./components/NodeDetailDrawer";
import { EcosystemMatrix } from "./components/EcosystemMatrix";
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
  const [scenarioId, setScenarioId] = useState<ScenarioId>("read");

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

  const handleJumpScenario = useCallback((id: ScenarioId) => {
    setScenarioId(id);
    document.getElementById("mod-sandbox")?.scrollIntoView({ block: "start" });
  }, []);

  return (
    <>
      <NavRail
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
      />

      <main className="main-canvas">
        <HeroSection />
        <RequestBasics />
        <PhysicalConstraints />
        <ScalingTimeline />

        <TopologySandbox
          scenarioId={scenarioId}
          onScenarioChange={setScenarioId}
          selectedNodeId={selectedNodeId}
          drawerOpen={drawerOpen}
          onInspectNode={handleInspectNode}
        />

        <EcosystemMatrix />
        <PitfallsAccordion />
        <SelfTestQuiz />

        <footer className="doc-footer">
          <span>后端数据架构全景指南</span>
          <span>React 19 · Base UI · Vite+</span>
        </footer>
      </main>

      <NodeDetailDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        selectedNodeId={selectedNodeId}
        onSelectNode={setSelectedNodeId}
        onJumpScenario={handleJumpScenario}
      />
    </>
  );
}

import { useEffect, useState } from "react";
import { Tooltip } from "@base-ui/react/tooltip";
import {
  Share2,
  LayoutGrid,
  Footprints,
  Gauge,
  Activity,
  ShieldCheck,
  HelpCircle,
  Sun,
  Moon,
  type LucideIcon,
} from "lucide-react";
import { CHAPTERS, type ChapterId } from "../data/architectureData";

interface NavRailProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

const ICONS: Record<ChapterId, LucideIcon> = {
  "mod-basics": Footprints,
  "mod-physics": Gauge,
  "mod-timeline": Activity,
  "mod-sandbox": Share2,
  "mod-matrix": LayoutGrid,
  "mod-pitfalls": ShieldCheck,
  "mod-quiz": HelpCircle,
};

export function NavRail({ theme, onToggleTheme }: NavRailProps) {
  const [activeId, setActiveId] = useState<ChapterId>(CHAPTERS[0].id);

  useEffect(() => {
    // 视口上方 30% 处的一条“阅读线”穿过哪一章，就高亮哪一章
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id as ChapterId);
        }
      },
      { rootMargin: "-30% 0px -69% 0px" },
    );
    for (const ch of CHAPTERS) {
      const el = document.getElementById(ch.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <Tooltip.Provider delay={220}>
      <nav className="nav-rail" aria-label="主导航">
        <div className="rail-brand" title="后端数据架构全景指南">
          DA
        </div>

        <div className="rail-items">
          {CHAPTERS.map((ch) => {
            const Icon = ICONS[ch.id];
            return (
              <Tooltip.Root key={ch.id}>
                <Tooltip.Trigger
                  render={
                    <a
                      href={`#${ch.id}`}
                      className={`rail-link${activeId === ch.id ? " active" : ""}`}
                      aria-current={activeId === ch.id ? "location" : undefined}
                    />
                  }
                >
                  <span className="rail-indicator">
                    <Icon size={21} strokeWidth={2.2} />
                  </span>
                  <span className="rail-label">{ch.nav}</span>
                </Tooltip.Trigger>
                <Tooltip.Portal>
                  <Tooltip.Positioner side="right" sideOffset={14}>
                    <Tooltip.Popup className="bui-tooltip-popup">
                      {ch.num} · {ch.title}
                    </Tooltip.Popup>
                  </Tooltip.Positioner>
                </Tooltip.Portal>
              </Tooltip.Root>
            );
          })}
        </div>

        <Tooltip.Root>
          <Tooltip.Trigger
            className="theme-fab"
            onClick={onToggleTheme}
            aria-label="切换深浅色主题"
          >
            {theme === "dark" ? <Moon size={22} /> : <Sun size={22} />}
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner side="right" sideOffset={14}>
              <Tooltip.Popup className="bui-tooltip-popup">
                切换至{theme === "dark" ? "浅色" : "深色"}主题
              </Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>
      </nav>
    </Tooltip.Provider>
  );
}

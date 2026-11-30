import { useEffect, useState } from "react";
import { Tooltip } from "@base-ui/react/tooltip";
import {
  Share2,
  LayoutGrid,
  Repeat,
  Activity,
  ShieldCheck,
  HelpCircle,
  Sun,
  Moon,
} from "lucide-react";

interface NavRailProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

const NAV_ITEMS = [
  { href: "#mod-sandbox", label: "沙盒", tip: "动态架构拓扑与数据流沙盒", Icon: Share2 },
  { href: "#mod-matrix", label: "选型", tip: "组件生态位矩阵与选型决策器", Icon: LayoutGrid },
  { href: "#mod-mapping", label: "映射", tip: "前端到全栈思维模型映射", Icon: Repeat },
  { href: "#mod-timeline", label: "演进", tip: "100 -> 100k+ QPS 演进时间轴", Icon: Activity },
  { href: "#mod-pitfalls", label: "避坑", tip: "生产级核心概念与避坑手风琴", Icon: ShieldCheck },
  { href: "#mod-quiz", label: "自测", tip: "费曼架构实战自测题", Icon: HelpCircle },
];

export function NavRail({ theme, onToggleTheme }: NavRailProps) {
  const [activeHref, setActiveHref] = useState("#mod-sandbox");

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY + 180;
      let current = NAV_ITEMS[0].href;
      for (const item of NAV_ITEMS) {
        const el = document.querySelector<HTMLElement>(item.href);
        if (el && el.offsetTop <= y) {
          current = item.href;
        }
      }
      setActiveHref(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <Tooltip.Provider delay={220}>
      <nav className="nav-rail" aria-label="主导航">
        <div className="rail-brand" title="后端数据架构全景指南">
          DA
        </div>

        <div className="rail-items">
          {NAV_ITEMS.map(({ href, label, tip, Icon }) => (
            <Tooltip.Root key={href}>
              <Tooltip.Trigger
                render={
                  <a href={href} className={`rail-link${activeHref === href ? " active" : ""}`} />
                }
              >
                <span className="rail-indicator">
                  <Icon size={21} strokeWidth={2.2} />
                </span>
                <span className="rail-label">{label}</span>
              </Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Positioner side="right" sideOffset={14}>
                  <Tooltip.Popup className="bui-tooltip-popup">{tip}</Tooltip.Popup>
                </Tooltip.Positioner>
              </Tooltip.Portal>
            </Tooltip.Root>
          ))}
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

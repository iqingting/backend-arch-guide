import { useState } from "react";
import { Accordion } from "@base-ui/react/accordion";
import { ChevronDown, ChevronsDown, ChevronsUp } from "lucide-react";
import { PITFALLS } from "../data/architectureData";

export function PitfallsAccordion() {
  const [openItems, setOpenItems] = useState<string[]>([PITFALLS[0].id]);

  return (
    <section id="mod-pitfalls" className="doc-section">
      <div className="section-head">
        <span className="section-eyebrow">MODULE 05 · PRODUCTION PLAYBOOK</span>
        <h2>生产级核心概念与避坑手风琴</h2>
        <p>从“实现 CRUD”迈向“生产级架构设计”必须掌握的 6 个高频深度议题与底层时序推导。</p>
      </div>

      <div className="accordion-toolbar">
        <button
          type="button"
          className="m3-btn"
          onClick={() => setOpenItems(PITFALLS.map((p) => p.id))}
        >
          <ChevronsDown size={17} />
          <span>全部展开</span>
        </button>
        <button type="button" className="m3-btn" onClick={() => setOpenItems([])}>
          <ChevronsUp size={17} />
          <span>全部收起</span>
        </button>
      </div>

      <Accordion.Root
        multiple
        value={openItems}
        onValueChange={(next) => setOpenItems(next as string[])}
        className="bui-accordion-root"
      >
        {PITFALLS.map((item) => (
          <Accordion.Item key={item.id} value={item.id} className="bui-acc-item">
            <Accordion.Header className="bui-acc-header">
              <Accordion.Trigger className="bui-acc-trigger">
                <span>{item.title}</span>
                <span className="acc-icon-wrap" aria-hidden="true">
                  <ChevronDown size={20} strokeWidth={2.5} />
                </span>
              </Accordion.Trigger>
            </Accordion.Header>

            <Accordion.Panel className="bui-acc-panel">
              <div className="acc-body">
                {item.lead && <p style={{ margin: 0 }}>{item.lead}</p>}
                <ul>
                  {item.bullets.map((b) => (
                    <li key={b.label}>
                      <strong>{b.label}</strong>
                      {b.text}
                    </li>
                  ))}
                </ul>
                {item.code && <pre className="code-block">{item.code}</pre>}
              </div>
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </section>
  );
}

import { useState } from "react";
import { Accordion } from "@base-ui/react/accordion";
import { ChevronDown, ChevronsDown, ChevronsUp } from "lucide-react";
import { PITFALLS } from "../data/architectureData";
import { ChapterBridge, SectionHead } from "./SectionHead";

export function PitfallsAccordion() {
  const [openItems, setOpenItems] = useState<string[]>([PITFALLS[0].id]);

  return (
    <section id="mod-pitfalls" className="doc-section">
      <SectionHead id="mod-pitfalls">
        <p>
          下面 {PITFALLS.length} 个问题分别展开前面章节一笔带过的细节：缓存与数据库的一致性、CAP
          取舍、索引原理、消息队列的可靠性、无状态的边界，以及“写库 + 发消息”的原子性。
        </p>
      </SectionHead>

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

      <ChapterBridge id="mod-pitfalls" />
    </section>
  );
}

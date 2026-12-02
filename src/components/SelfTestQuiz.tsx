import { useState } from "react";
import { Collapsible } from "@base-ui/react/collapsible";
import { Eye, EyeOff } from "lucide-react";
import { QUIZ_DATA, type QuizItem } from "../data/architectureData";
import { SectionHead } from "./SectionHead";

function QuizCard({ item }: { item: QuizItem }) {
  const [open, setOpen] = useState(false);

  return (
    <Collapsible.Root open={open} onOpenChange={setOpen} className="quiz-card">
      <span className="mono-pill primary" style={{ alignSelf: "flex-start" }}>
        {item.tag}
      </span>
      <h3 className="quiz-q">{item.q}</h3>
      <p className="quiz-hint">{item.hint}</p>

      <div style={{ marginTop: "auto" }}>
        <Collapsible.Trigger className="m3-btn tonal">
          {open ? <EyeOff size={17} /> : <Eye size={17} />}
          <span>{open ? "收起参考解析" : "查看参考拆解"}</span>
        </Collapsible.Trigger>

        <Collapsible.Panel className="bui-collapsible-panel">
          <div className="quiz-answer-box">
            {item.points.map((pt) => (
              <div key={pt.title}>
                <strong>{pt.title}</strong>
                {pt.detail}
              </div>
            ))}
          </div>
        </Collapsible.Panel>
      </div>
    </Collapsible.Root>
  );
}

export function SelfTestQuiz() {
  return (
    <section id="mod-quiz" className="doc-section">
      <SectionHead id="mod-quiz">
        <p>
          下面 {QUIZ_DATA.length} 个场景都来自真实生产问题。先独立思考怎么设计，再展开参考拆解对照。
        </p>
      </SectionHead>

      <div className="quiz-grid">
        {QUIZ_DATA.map((item) => (
          <QuizCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

import { useState } from "react";
import { Collapsible } from "@base-ui/react/collapsible";
import { Eye, EyeOff } from "lucide-react";
import { QUIZ_DATA, type QuizItem } from "../data/architectureData";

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
          <span>{open ? "收起参考解析" : "查看标准架构拆解"}</span>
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
      <div className="section-head">
        <span className="section-eyebrow">MODULE 06 · FEYNMAN SELF-TEST</span>
        <h2>架构实战自测题（费曼检验）</h2>
        <p>
          学完概念不等于掌握架构。先独立思考以下 6
          个真实生产场景怎么设计，再点击按钮核对标准工程拆解。
        </p>
      </div>

      <div className="quiz-grid">
        {QUIZ_DATA.map((item) => (
          <QuizCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

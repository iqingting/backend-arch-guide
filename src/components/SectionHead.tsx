import type { ReactNode } from "react";
import { ArrowDown } from "lucide-react";
import { CHAPTERS, CHAPTER_MAP, type ChapterId } from "../data/architectureData";

/** 章节标题：编号、标题、本章要回答的问题与导语 */
export function SectionHead({ id, children }: { id: ChapterId; children?: ReactNode }) {
  const ch = CHAPTER_MAP[id];
  return (
    <div className="section-head">
      <span className="section-eyebrow">CHAPTER {ch.num}</span>
      <h2>{ch.title}</h2>
      <p className="section-question">{ch.question}</p>
      {children && <div className="section-intro">{children}</div>}
    </div>
  );
}

/** 章节结尾的承接段：总结本章并引出下一章要回答的问题 */
export function ChapterBridge({ id }: { id: ChapterId }) {
  const idx = CHAPTERS.findIndex((c) => c.id === id);
  const current = CHAPTERS[idx];
  const next = CHAPTERS[idx + 1];
  if (!current?.bridge || !next) return null;

  return (
    <div className="chapter-bridge">
      <p>{current.bridge}</p>
      <a href={`#${next.id}`} className="chapter-bridge-link">
        <ArrowDown size={16} />
        <span>
          下一章 · {next.num} {next.title}
        </span>
      </a>
    </div>
  );
}

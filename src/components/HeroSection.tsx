import { CHAPTERS } from "../data/architectureData";

export function HeroSection() {
  return (
    <section className="hero-bento">
      <div className="hero-primary-card">
        <div className="hero-tag-row">
          <span className="hero-tag">BACKEND DATA ARCHITECTURE</span>
          <span className="hero-tag">贯穿案例：电商平台</span>
        </div>
        <h1>后端数据架构全景指南</h1>
        <p>
          后端系统要解决的核心问题可以归结为一句话：
          <strong>
            在高并发和随时可能发生的故障下，既要把数据可靠地存下来，又要把它快速地读出来。
          </strong>
        </p>
        <p>
          本指南以一个电商平台为贯穿案例，从“一台应用服务器 +
          一个数据库”出发，看它在流量增长过程中会遇到什么问题、为此引入什么组件、又要付出什么代价，最终拼出一套完整的生产级数据架构。每一章都回答上一章结尾留下的问题，建议按顺序阅读。
        </p>
      </div>

      <nav className="hero-route-card" aria-label="阅读路线">
        <span className="section-eyebrow">阅读路线</span>
        <ol className="hero-route-list">
          {CHAPTERS.map((ch) => (
            <li key={ch.id}>
              <a href={`#${ch.id}`} className="hero-route-item">
                <span className="hero-route-num">{ch.num}</span>
                <span className="hero-route-text">
                  <span className="hero-route-title">{ch.title}</span>
                  <span className="hero-route-q">{ch.question}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </section>
  );
}

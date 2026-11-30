# 后端数据架构全景指南 (Backend Data Architecture Guide)

面向前端转全栈工程师的交互式后端数据架构自学手册，以**数据流向（读路径、写路径、异步同步路径）**与**单一事实来源（Single Source of Truth）**为主线，串联持久化、低延迟、高吞吐与一致性之间的工程权衡。

## 技术栈

- **React 19** (`react@19.3`)
- **Base UI** (`@base-ui/react@1.9`) — 右侧手势抽屉 `Drawer`、滑动指示器 `Tabs`、多选胶囊 `ToggleGroup`、`Slider`、`Accordion`、`Collapsible`、`Tooltip`
- **Vite+** (`vite-plus@1.3` / `vite@8.3` / `rolldown` / `oxfmt` / `oxlint` / `tsgolint`)
- **TypeScript 7** (`typescript@7.0`)

## 核心学习模块

1. **工程直觉标尺**：从进程本地内存（`~100 ns`）到公网 CDN（`15-120 ms`）的延迟数量级物理标尺。
2. **动态架构拓扑与数据流沙盒**：5 大生产链路粒子流推演，点击任意架构节点唤出右侧 Base UI 手势抽屉查看底层数据结构、生产配置代码与避坑红线。
3. **组件生态位矩阵与选型决策器**：9 大主流组件横向对比 + 业务特征多选推荐与同生态位二选一辨析。
4. **前端到全栈思维映射**：从 `Zustand / TanStack Query / RxJS` 到分布式存储、缓存与消息总线的认知迁移。
5. **架构演进时间轴**：`100 QPS -> 100k+ QPS` 四阶段演进动作与新引入工程代价。
6. **生产级避坑手风琴**：双写一致性极端时序、CAP/BASE、B+ 树覆盖索引与深分页优化、MQ 幂等与积压急救、无状态 K8s 边界、Transactional Outbox 本地消息表。
7. **费曼实战自测题**：6 道真实生产架构设计问答卡。

## 本地运行

```bash
vp install
vp dev     # 启动开发服务器
vp check   # 运行格式化、Lint 与 TypeScript 7 类型检查
vp build   # 生产环境构建
```

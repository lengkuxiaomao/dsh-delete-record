# 永久删除对话（融合版）

基于 [Amano-Natsuki/dsh-session-delete](https://github.com/Amano-Natsuki/dsh-session-delete)（MIT）的清理逻辑，适配 DeepSeek Harness Desktop 0.3.0-rc.2，并采用更完整的确认对话框与八种语言。

在侧栏会话的右键菜单中增加 **删除对话…**。第一次打开会向 Host 预览：有多少 Agent 子会话会被一起删除（其中多少正在运行）、有多少普通 fork 会保留。确认框还会显示被删会话的标题、不可恢复的后果和默认焦点的“取消”。

确认后会：

1. 通过归档/停止流程停止活动，并等待被取消的工作收敛；
2. 在 DSH 0.3 中通过 Agent 的 lifecycle effect 彻底退役内存中的 Agent：取消、等待、释放作用域、关闭会话写句柄并移除会话；
3. 删除会话日志目录、投影缓存、spill 临时文件，清理工作区 `sessionIds`、归档与置顶集合；
4. 清除浏览器里该会话的 localStorage 状态，刷新会话列表；
5. 仍有文件被占用时重试，并把未删掉的 id 记入 journal，下次启动时清理。

## 限制

- 删除不可撤销，没有回收站。
- 只支持 JSONL 持久化后端；已在 DSH Desktop `0.3.0-rc.2` 上验证，`engines.dsh` 为 `^0.3.0-rc.2`。
- 当前正在主视图查看的会话和空白会话不显示删除入口。
- 共享附件、其他会话里对该会话的引用、以该会话为目标的定时任务不会清理。
- 删除通过 Host 的 loopback HTTP 路由完成；路由使用同源校验与跨站防护，不依赖 cookie。
- 深度依赖 DSH 内部 API（Cordis registry、Agent lifecycle effect、SessionStore、WorkspaceRegistry），升级 DSH 后需要重新验证。

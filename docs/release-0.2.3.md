# Reading Rail Sidebar 0.2.3

## 中文

本版修复阅读模式下的刻度挂载，并调整文字密度与刻度长度的对应关系。

- 从编辑模式切到阅读模式时，即使没有切换标签页，也会重新挂载刻度。
- 兼容阅读容器本身就是滚动层的情况。
- 刻度长度同时参考笔记内部峰谷与固定密度标尺，整篇密集的笔记不会再与整篇稀疏的笔记显示成同样的短刻度。
- 保留刻度数量、高斯平滑、8–28px 长度范围以及原有点击和拖动定位方式。

验证：4 项回归测试、JavaScript 语法检查和严格加载检查通过。本次发布没有新增真实 Obsidian 视觉验收；移动端未做实机验证。

手动更新：安装 `main.js`、`manifest.json`、`styles.css`，保留自己的 `data.json`，然后重启或重新启用插件。其他 JS 附件是可读源码，运行所需内容已内联到 `main.js`。

## English

This maintenance release restores ruler mounting in reading mode and updates
the mapping from text density to tick length.

- Refresh the ruler after an edit-to-reading mode switch, even when the active
  leaf stays the same.
- Support preview containers that are themselves the scrolling element.
- Blend per-note peaks with a fixed density scale so uniformly dense notes no
  longer look identical to uniformly sparse notes.
- Preserve tick count, Gaussian smoothing, the 8–28px width range, and existing
  click and drag navigation.

Verified with four regression tests, JavaScript syntax checks, and strict-load
checks. This release has no new live Obsidian visual acceptance; mobile was not
tested on a device.

For manual updates, install `main.js`, `manifest.json`, and `styles.css`, keeping
your `data.json`, then restart or re-enable the plugin. The other JS assets are
readable companion sources already inlined into `main.js`.

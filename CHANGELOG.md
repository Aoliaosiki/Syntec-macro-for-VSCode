# Change Log

## [0.1.3] - 2026-12-07

### Fixed

- 修复直接打开单个宏文件（例如从文件管理器或命令行打开 `G2002`）时，启动阶段先按 UTF-8 解码、随后不再自动重开 GB 编码的问题。
- 新增运行时编码检测：仅当 `syntec` 文档以 UTF-8 错读、原始字节不是合法 UTF-8、且可按 GBK/GB2312 正常解出中文时，调用 VS Code 编码 API 自动重新解码为 `gb2312`（与 GBK 共用 CP936 编解码）。
- UTF-8、纯 ASCII、空文件及无法确认的 GB 中文内容仍保持 UTF-8，不会改动文件内容或产生未保存状态。

### Changed

- 最低 VS Code 版本调整为 `^1.100.0`（自动重解码使用 `workspace.openTextDocument(uri, { encoding })` API）。
- 版本号升至 `0.1.3`。

## [0.1.2] - 2026-12-07

### Changed

- 编码策略调整：`[syntec]` 仍启用自动识别（候选 `["utf8", "gb2312"]`），但识别不到时的兜底由 `gb2312` 改为 `utf8`（空文件、纯 ASCII 及识别失败的文件均按 UTF-8 打开）。
- `filenamePatterns: ["**/*"]` 等原有文件关联规则保持不变。
- 版本号升至 `0.1.2`。

## [0.1.1] - 2026-12-07

### Added

- 默认编码：仅对 `syntec` 语言（`.mac`、`.pmc`、`.nc`、`.cnc` 及无后缀文件）自动识别 UTF-8 / GB 编码，不影响其他语言的空文件与文本文件。
  - `files.autoGuessEncoding: true`，候选限定 `["utf8", "gb2312"]`；
  - 识别不到时回退 `files.encoding: "gb2312"`（VS Code 中 GB 2312 与 GBK 使用同一 CP936 编解码器）；
  - `syntec` 的空文件同样按 GB2312 打开，新建后保存的中文即为 GBK 字节，控制器/Notepad++ 可直接读取；
  - 可在用户设置中用 `"[syntec]": { "files.encoding": "utf8" }` 覆盖。

### Changed

- 版本号升至 `0.1.1`。

## [0.1.0] - 2026-11-25

### Added

- Syntec 数控系统宏程序语法高亮（`source.syntec`）。
- 代码片段（snippets）：常用宏指令与流程控制模板。
- 文件关联：`.mac`、`.pmc`、`.nc`、`.cnc` 扩展名。
- 无扩展名文件全量识别：`filenamePatterns` 使用 `**/*`，任意目录下无后缀文件均自动识别为 Syntec Macro；有后缀文件仍按扩展名优先识别。
- 代码折叠、括号配对、自动缩进等语言配置。
- 可选颜色主题 `Syntec Macro Color`。
- 语言图标（light / dark）。

### Changed

- README 按 PLC skill 的文档风格补全：版本徽章、目录、0.1.0 重点、测试与验证、发布与版本。
- 修正 `filenamePatterns` 示例为实际的 `**/*`，并标注旧目录限定模式已废弃。
- 修正代码片段数量为 19 个。
- 增加与 `Syntec-lad-skill-P` 的配合说明：`R`/`@` 地址、握手时序与报警位需要跨宏/PLC 核对。
- 仓库只保留最新 Release；旧版本发布后删除。

### Verified

- `package.json`、`syntaxes/syntec.tmLanguage.json`、`snippets/syntec.code-snippets` 均可正常解析。
- 内置函数 60 个，代码片段 19 个。
- `vsce package` 打包通过，生成 `syntec-macro-0.1.0.vsix`。

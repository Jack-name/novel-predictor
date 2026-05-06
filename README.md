# 小说智能预测助手 VSCode 插件

基于 AI 的小说续写预测插件，类似 GitHub Copilot 的内联补全体验，专为中文网文写作优化。

## ✨ 功能特性

- 🚀 **内联补全预览**：暂停输入后自动显示灰色续写预览
- 📚 **智能上下文感知**：自动读取前文、大纲、人物设定、世界观
- 🎭 **多版本生成**：同时提供 3 种不同风格的续写供选择
- ⌨️ **快捷键支持**：
  - `Tab` - 接受当前预测
  - `Alt + ]` - 切换到下一个版本
  - `Alt + [` - 切换到上一个版本
  - `Alt + R` - 重新生成预测
- 🎯 **三种写作风格**：
  - **合理发展**：延续当前叙事节奏，剧情平稳推进
  - **意外转折**：加入出人意料的剧情转折
  - **心理描写**：着重刻画人物心理活动和氛围

## 📋 环境要求

- VSCode ≥ 1.85.0
- Node.js ≥ 20.x
- DeepSeek API Key（或 OpenAI API Key）

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 编译

```bash
npm run compile
```

### 3. 调试运行

按 `F5` 键启动扩展开发宿主窗口。

### 4. 配置 API Key

在扩展开发宿主窗口中：

1. 按 `Ctrl + Shift + P`
2. 输入 `Preferences: Open Settings (UI)`
3. 搜索 `novelPredictor`
4. 配置：
   - `novelPredictor.ai.provider`: 选择 `deepseek` 或 `openai`
   - `novelPredictor.ai.apiKey`: 填入你的 API Key
   - `novelPredictor.ai.model`: 模型名称（默认：deepseek-chat）
   - `novelPredictor.ai.baseUrl`: API 地址（默认：https://api.deepseek.com）

### 5. 开始写作

创建 `.md` 或 `.txt` 文件，输入小说内容，暂停后即可看到预测提示。

## 📁 项目结构

```
novel-predictor/
├── .vscode/
│   ├── launch.json          # 调试配置
│   └── tasks.json           # 构建任务
├── src/
│   ├── extension.ts         # 插件入口
│   ├── completionProvider.ts # 内联补全提供者
│   ├── contextCollector.ts  # 上下文收集器
│   ├── aiService.ts         # AI 服务封装
│   ├── suggestionManager.ts # 建议版本管理器
│   ├── config.ts            # 配置管理
│   └── statusBar.ts         # 状态栏
├── out/                     # 编译输出（自动生成）
├── package.json
├── tsconfig.json
└── .vscodeignore
```

## 📝 小说项目结构建议

为了获得最佳的预测效果，建议你的小说项目按以下结构组织：

```
我的小说项目/
├── 大纲/
│   └── 大纲.md              # 故事大纲、剧情走向
├── 设定集/
│   └── 人物分类.md          # 人物设定、性格、关系
├── 世界观/
│   └── 世界观.md            # 世界设定、力量体系
└── 正文/
    ├── 第一章.md
    ├── 第二章.md
    └── ...
```

插件会自动读取这些文件作为上下文，让 AI 更理解你的故事设定。

## ⚙️ 配置选项

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `novelPredictor.ai.provider` | string | `deepseek` | AI 服务提供商 |
| `novelPredictor.ai.apiKey` | string | `""` | API 密钥 |
| `novelPredictor.ai.model` | string | `deepseek-chat` | 模型名称 |
| `novelPredictor.ai.baseUrl` | string | `https://api.deepseek.com` | API 地址 |
| `novelPredictor.suggestions.count` | number | `3` | 生成的候选版本数量 |
| `novelPredictor.predict.length` | number | `150` | 预测字数 |
| `novelPredictor.debounceDelay` | number | `800` | 防抖延迟（毫秒） |

## 🔧 开发命令

```bash
# 编译 TypeScript
npm run compile

# 监听模式自动编译
npm run watch

# 打包 vsix 文件（需要先安装 @vscode/vsce）
vsce package
```

## 📦 打包发布

```bash
# 全局安装 vsce
npm install -g @vscode/vsce

# 打包
vsce package

# 安装到本地
code --install-extension novel-predictor-0.0.1.vsix
```

## 🔑 获取 API Key

### DeepSeek（推荐）

1. 访问 [https://platform.deepseek.com/](https://platform.deepseek.com/)
2. 注册账号
3. 进入 API Keys 页面
4. 创建新的 API Key

### OpenAI

1. 访问 [https://platform.openai.com/](https://platform.openai.com/)
2. 注册账号
3. 进入 API Keys 页面
4. 创建新的 API Key

## ❓ 常见问题

### Q: 按 F5 后没有弹出新窗口？

A: 检查 `.vscode/launch.json` 文件是否存在且配置正确。

### Q: 编译报错 "Cannot find module 'vscode'"？

A: 重新安装依赖：
```bash
rm -rf node_modules package-lock.json
npm install
```

### Q: 插件激活了但没有预测显示？

A: 检查：
1. 文件是否是 `.md` 或 `.txt` 格式
2. 是否已打开文件夹（在工作区中）
3. 查看开发者工具控制台（帮助 → 切换开发人员工具）

### Q: API 调用返回 401 错误？

A: API Key 配置错误，检查设置中的 `novelPredictor.ai.apiKey`。

### Q: 内联预览不显示？

A: 检查 VSCode 设置 `editor.inlineSuggest.enabled` 是否开启。

## 📄 许可证

MIT

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**祝您写作愉快！** 🖋️

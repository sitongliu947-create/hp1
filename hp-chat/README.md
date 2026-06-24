# 羊皮纸来信 · 霍格沃茨角色 AI 聊天

接入 DeepSeek API 的哈利波特角色聊天网站，支持单聊与多人群聊。零依赖，纯 Node.js 内置模块实现，clone 下来就能跑，不用 `npm install`。

![Node](https://img.shields.io/badge/node-%3E%3D18-339933?logo=node.js&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

## 功能

- **单聊**：选角色 → 选时间线 → 选关系 → 开始对话，气泡按角色专属配色渲染
- **群聊**：勾选多个角色，分别设置各自的时间线和关系，你发言后AI让1~2个相关角色接话
- **对话记录**本地持久化，随时回来接着聊，也可以删除
- **DeepSeek API Key 由用户自己在浏览器里填**，只存在本地 `localStorage`，不经过任何第三方

### 角色与关系的年龄限定

每个角色的「时间线」分为未成年和成年两类：

- 未成年时间线（霍格沃茨在校期）：界面只提供 同学 / 挚友 / 兄妹 / 姐弟 四种关系，**不会出现**恋爱选项
- 成年时间线：才开放 暗恋 / 暧昧 / 恋人

这条规则在**后端**也有强制校验（见 `server.js` 里的 `buildSingleSystemPrompt` / `buildGroupSystemPrompt`），即使有人直接调接口传入恋爱关系，只要时间线标记为未成年，服务器都会自动降级为"挚友"。改人设前请保留这部分逻辑。

## 快速开始

```bash
git clone <你的仓库地址>
cd hp-ai-chat
node server.js
```

浏览器打开 `http://localhost:3000`，左下角填入你自己的 [DeepSeek API Key](https://platform.deepseek.com/)，即可开始。

默认端口 3000，可以用环境变量改：

```bash
PORT=8080 node server.js
```

## 部署到服务器 / 云平台

这是个普通的 Node.js HTTP 服务，没有数据库依赖，适配大多数支持 Node 的平台（Railway、Render、Fly.io、自己的 VPS 等）：

1. 上传整个仓库或 `git clone`
2. 安装 Node 18+
3. 启动命令：`node server.js`，或用 `npm start`
4. 设置平台分配的 `PORT` 环境变量（多数平台会自动注入）
5. 如果想长期挂着，建议配合 `pm2` 或平台自带的进程守护：
   ```bash
   npm install -g pm2
   pm2 start server.js --name hp-chat
   ```

> 注意：对话记录存在本地 `data/db.json` 文件里。如果部署在容器化平台且没有持久化存储，重启后历史记录会丢失，这属于预期行为（这是个轻量级单文件存储，没有接外部数据库）。

## 项目结构

```
hp-ai-chat/
├── server.js          # 服务器主程序：路由、DeepSeek 调用、JSON 存储
├── characters.js      # 21个角色的人设、说话风格、时间线、色卡
├── package.json
├── LICENSE
├── data/              # 对话记录自动生成于此（已 gitignore）
└── public/
    ├── index.html
    ├── style.css
    └── app.js
```

## 自定义角色 / 人设

编辑 `characters.js` 里的 `CHARACTERS` 数组，每个角色对象包含：

| 字段 | 说明 |
|---|---|
| `core` | 人设核心锚点 |
| `speechStyle` | 说话风格描述 |
| `stages` | 时间线数组，每项需标注 `isAdult: true/false` |
| `colors` | 群聊气泡配色（头像底色/边框/文字色/颜文字） |

改完保存，重启服务即可生效，不需要重新构建。

## 技术栈

纯 Node.js（`http`、`fs`、`path` 内置模块），前端纯 HTML/CSS/JS，没有打包步骤，没有第三方运行时依赖。AI 对话由你自己的 DeepSeek API Key 驱动。

## License

MIT

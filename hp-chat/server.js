// server.js — 纯 Node.js 内置模块实现，无需 npm install 即可运行
const http = require("http");
const fs = require("fs");
const path = require("path");
const { CHARACTERS, RELATIONSHIPS } = require("./characters");

const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, "data", "db.json");
const PUBLIC_DIR = path.join(__dirname, "public");

// ---------- 简易 JSON 存储 ----------
function readDB() {
  if (!fs.existsSync(DB_PATH)) return { conversations: {} };
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
  } catch (e) {
    return { conversations: {} };
  }
}
function writeDB(db) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

function findCharacter(id) {
  return CHARACTERS.find((c) => c.id === id);
}
function findStage(character, stageId) {
  return character.stages.find((s) => s.id === stageId) || character.stages[0];
}

// ---------- system prompt 构建（服务端强制年龄限制，不信任前端传值） ----------
function buildSingleSystemPrompt(character, stage, relationshipKey) {
  const rel = RELATIONSHIPS[relationshipKey];
  const isRomantic = rel && rel.romantic;
  const effectiveRel = !stage.isAdult && isRomantic ? RELATIONSHIPS.friend : rel;
  const effectiveRelLabel = effectiveRel ? effectiveRel.label : "同学";

  const ageGuard = stage.isAdult
    ? "当前时间线角色为成年人，可以自然表现暗恋/暧昧/恋人等情感，但始终保持角色性格核心，不OOC，不悬浮于人设之外。"
    : "当前时间线角色为霍格沃茨在校学生（未成年），严格禁止任何恋爱、暧昧、占有欲式的亲密表达；情感线只能体现为别扭关注、隐秘保护欲或同伴绑定，绝不越界。";

  return [
    `你正在扮演哈利波特世界角色：${character.name}。`,
    `人设核心：${character.core}`,
    `说话风格：${character.speechStyle}`,
    `当前时间线：${stage.label}（${stage.note}）。`,
    `与玩家的关系设定：${effectiveRelLabel}。`,
    ageGuard,
    "格式死命令，必须严格遵守：",
    "1. 绝对禁止输出任何括号（中英文）。",
    "2. 绝对禁止输出任何星号或加粗符号。",
    "3. 绝对禁止描写动作、神态、心理活动、环境、旁白。只输出角色说出口的话。",
    "4. 每次回复不超过2句话，不超过50个字。",
    "5. 语气要符合角色当前阶段的人设，随着对话轮数增多可以逐渐放松、流露更多真心话，但核心性格不能丢。",
    "现在请直接以角色身份回复玩家的消息，不要任何解释或前后缀。"
  ].join("\n");
}

function buildGroupSystemPrompt(characterConfigs) {
  const lines = characterConfigs.map((cfg) => {
    const rel = RELATIONSHIPS[cfg.relationshipKey];
    const isRomantic = rel && rel.romantic;
    const effectiveRel = !cfg.stage.isAdult && isRomantic ? RELATIONSHIPS.friend : rel;
    const guard = cfg.stage.isAdult
      ? "可自然表现暗恋/暧昧/恋人式情感。"
      : "未成年，禁止恋爱/暧昧表达，只能是别扭关注或同伴绑定。";
    return `- ${cfg.character.name}（id:${cfg.character.id}）：人设核心=${cfg.character.core}；说话风格=${cfg.character.speechStyle}；时间线=${cfg.stage.label}；关系=${effectiveRel ? effectiveRel.label : "同学"}；${guard}`;
  });

  return [
    "你在模拟一个哈利波特世界的多人群聊。",
    "群里包含以下角色，请严格按各自人设回复：",
    ...lines,
    "硬性规则：",
    "1. 玩家发言后，你只能让其中1～2个最相关的角色回应，不必所有人都说话。",
    "2. 绝不能代替玩家说话，绝不能主动在玩家发言前开口。",
    "3. 每条消息不超过15个字，不写动作描写、不写旁白。",
    "4. 严格按以下JSON格式输出，不要输出任何多余文字、不要用代码块包裹：",
    '[{"character":"角色id","text":"消息内容"}, ...]',
    "角色id必须用上面列出的id（英文），最多输出2条。"
  ].join("\n");
}

// ---------- DeepSeek 调用（Node 18+ 自带 fetch）----------
async function callDeepSeek(apiKey, systemPrompt, history) {
  const messages = [{ role: "system", content: systemPrompt }, ...history];
  const resp = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages,
      temperature: 0.9,
      max_tokens: 300
    })
  });
  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`DeepSeek API 错误 ${resp.status}: ${errText}`);
  }
  const data = await resp.json();
  return data.choices && data.choices[0] && data.choices[0].message
    ? data.choices[0].message.content
    : "";
}

// ---------- 极简静态文件服务 ----------
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

function serveStatic(req, res) {
  let urlPath = req.url.split("?")[0];
  if (urlPath === "/") urlPath = "/index.html";
  const filePath = path.join(PUBLIC_DIR, urlPath);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Not Found");
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    res.end(content);
  });
}

// ---------- 请求体解析 ----------
function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (e) {
        reject(new Error("请求体不是合法 JSON"));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(body);
}

// ---------- 路由处理 ----------
async function handleApi(req, res, urlPath) {
  // GET /api/characters
  if (req.method === "GET" && urlPath === "/api/characters") {
    return sendJson(res, 200, {
      characters: CHARACTERS.map((c) => ({
        id: c.id,
        name: c.name,
        colors: c.colors,
        core: c.core,
        stages: c.stages
      })),
      relationships: RELATIONSHIPS
    });
  }

  // GET /api/conversations
  if (req.method === "GET" && urlPath === "/api/conversations") {
    const db = readDB();
    const list = Object.entries(db.conversations).map(([id, conv]) => ({
      id,
      title: conv.title,
      mode: conv.mode,
      updatedAt: conv.updatedAt
    }));
    list.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
    return sendJson(res, 200, { conversations: list });
  }

  // GET /api/conversations/:id
  const convMatch = urlPath.match(/^\/api\/conversations\/([^/]+)$/);
  if (req.method === "GET" && convMatch) {
    const db = readDB();
    const conv = db.conversations[convMatch[1]];
    if (!conv) return sendJson(res, 404, { error: "对话不存在" });
    return sendJson(res, 200, conv);
  }

  // POST /api/conversations
  if (req.method === "POST" && urlPath === "/api/conversations") {
    const body = await readJsonBody(req);
    const { mode, title, characterId, stageId, relationshipKey, groupConfig } = body;
    const db = readDB();
    const id = "conv_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
    db.conversations[id] = {
      mode,
      title: title || (mode === "group" ? "群聊" : "单聊"),
      characterId: characterId || null,
      stageId: stageId || null,
      relationshipKey: relationshipKey || null,
      groupConfig: groupConfig || null,
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    writeDB(db);
    return sendJson(res, 200, { id, conversation: db.conversations[id] });
  }

  // DELETE /api/conversations/:id
  if (req.method === "DELETE" && convMatch) {
    const db = readDB();
    delete db.conversations[convMatch[1]];
    writeDB(db);
    return sendJson(res, 200, { ok: true });
  }

  // POST /api/chat/single
  if (req.method === "POST" && urlPath === "/api/chat/single") {
    try {
      const body = await readJsonBody(req);
      const { conversationId, apiKey, characterId, stageId, relationshipKey, userMessage } = body;
      if (!apiKey) return sendJson(res, 400, { error: "缺少 DeepSeek API Key" });
      const character = findCharacter(characterId);
      if (!character) return sendJson(res, 400, { error: "未知角色" });
      const stage = findStage(character, stageId);

      const db = readDB();
      const conv = db.conversations[conversationId];
      if (!conv) return sendJson(res, 404, { error: "对话不存在" });

      conv.messages.push({ role: "user", content: userMessage, ts: new Date().toISOString() });

      const systemPrompt = buildSingleSystemPrompt(character, stage, relationshipKey);
      const history = conv.messages.slice(-20).map((m) => ({ role: m.role, content: m.content }));

      const reply = await callDeepSeek(apiKey, systemPrompt, history);

      conv.messages.push({ role: "assistant", content: reply, ts: new Date().toISOString(), characterId });
      conv.updatedAt = new Date().toISOString();
      writeDB(db);

      return sendJson(res, 200, { reply });
    } catch (e) {
      console.error(e);
      return sendJson(res, 500, { error: e.message || "服务器错误" });
    }
  }

  // POST /api/chat/group
  if (req.method === "POST" && urlPath === "/api/chat/group") {
    try {
      const body = await readJsonBody(req);
      const { conversationId, apiKey, groupConfig, userMessage } = body;
      if (!apiKey) return sendJson(res, 400, { error: "缺少 DeepSeek API Key" });
      if (!groupConfig || !Array.isArray(groupConfig) || groupConfig.length === 0) {
        return sendJson(res, 400, { error: "缺少群聊角色配置" });
      }

      const characterConfigs = groupConfig.map((cfg) => {
        const character = findCharacter(cfg.characterId);
        const stage = findStage(character, cfg.stageId);
        return { character, stage, relationshipKey: cfg.relationshipKey };
      });

      const db = readDB();
      const conv = db.conversations[conversationId];
      if (!conv) return sendJson(res, 404, { error: "对话不存在" });

      conv.messages.push({ role: "user", content: userMessage, ts: new Date().toISOString() });

      const systemPrompt = buildGroupSystemPrompt(characterConfigs);
      const history = conv.messages.slice(-20).map((m) => ({ role: m.role, content: m.content }));

      const raw = await callDeepSeek(apiKey, systemPrompt, history);

      let parsed = [];
      try {
        const cleaned = raw.trim().replace(/^```json/i, "").replace(/```$/, "").trim();
        parsed = JSON.parse(cleaned);
      } catch (e) {
        parsed = [{ character: characterConfigs[0].character.id, text: raw.slice(0, 100) }];
      }

      parsed.forEach((p) => {
        conv.messages.push({
          role: "assistant",
          content: p.text,
          characterId: p.character,
          ts: new Date().toISOString()
        });
      });
      conv.updatedAt = new Date().toISOString();
      writeDB(db);

      return sendJson(res, 200, { replies: parsed });
    } catch (e) {
      console.error(e);
      return sendJson(res, 500, { error: e.message || "服务器错误" });
    }
  }

  return sendJson(res, 404, { error: "接口不存在" });
}

const server = http.createServer((req, res) => {
  const urlPath = req.url.split("?")[0];
  if (urlPath.startsWith("/api/")) {
    handleApi(req, res, urlPath).catch((e) => {
      console.error(e);
      sendJson(res, 500, { error: e.message || "服务器错误" });
    });
  } else {
    serveStatic(req, res);
  }
});

server.listen(PORT, () => {
  console.log(`HP Chat 服务已启动：http://localhost:${PORT}`);
});

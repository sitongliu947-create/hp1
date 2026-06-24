// app.js
let CHAR_DATA = [];
let REL_DATA = {};
let currentConv = null; // { id, mode, ... }
let groupMembers = []; // for group setup: [characterId]

const el = (id) => document.getElementById(id);

// ---------- 初始化 ----------
async function init() {
  const res = await fetch("/api/characters");
  const data = await res.json();
  CHAR_DATA = data.characters;
  REL_DATA = data.relationships;

  const savedKey = localStorage.getItem("hp_chat_apikey");
  if (savedKey) el("apiKeyInput").value = savedKey;
  el("apiKeyInput").addEventListener("change", (e) => {
    localStorage.setItem("hp_chat_apikey", e.target.value.trim());
  });

  renderCharGrid();
  renderGroupCharGrid();
  bindModeTabs();
  bindSetupActions();
  await refreshConvList();

  el("btnNewChat").addEventListener("click", showSetupPanel);
  el("btnBack").addEventListener("click", showSetupPanel);
  el("sendForm").addEventListener("submit", onSend);
}

function getApiKey() {
  return el("apiKeyInput").value.trim();
}

// ---------- 角色网格 ----------
let selectedSingleCharId = null;

function renderCharGrid() {
  const grid = el("charGrid");
  grid.innerHTML = "";
  CHAR_DATA.forEach((c) => {
    const chip = document.createElement("div");
    chip.className = "char-chip";
    chip.style.background = c.colors.avatarBg;
    chip.innerHTML = `<span class="emoji" style="color:${c.colors.emoji}">${c.colors.emoticon}</span><span>${c.name}</span>`;
    chip.addEventListener("click", () => {
      selectedSingleCharId = c.id;
      [...grid.children].forEach((ch) => ch.classList.remove("selected"));
      chip.classList.add("selected");
      renderStageAndRelSelect(c);
    });
    grid.appendChild(chip);
  });
}

function renderStageAndRelSelect(character) {
  const stageSel = el("stageSelect");
  stageSel.innerHTML = "";
  character.stages.forEach((s) => {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = `${s.label}${s.isAdult ? "（成年）" : "（未成年·无恋爱线）"}`;
    stageSel.appendChild(opt);
  });
  stageSel.onchange = () => updateRelSelect(character);
  updateRelSelect(character);
}

function updateRelSelect(character) {
  const stageId = el("stageSelect").value;
  const stage = character.stages.find((s) => s.id === stageId);
  const relSel = el("relSelect");
  relSel.innerHTML = "";
  Object.entries(REL_DATA).forEach(([key, rel]) => {
    if (rel.romantic && !stage.isAdult) return; // 未成年阶段不提供恋爱选项
    const opt = document.createElement("option");
    opt.value = key;
    opt.textContent = rel.label;
    relSel.appendChild(opt);
  });
  el("relHint").textContent = stage.isAdult
    ? "该时间线角色已成年，可选择暗恋/暧昧/恋人等关系。"
    : "该时间线角色为在校未成年学生，仅提供同学/挚友/兄妹姐弟等非恋爱关系。";
}

// ---------- 模式切换 ----------
function bindModeTabs() {
  document.querySelectorAll(".mode-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".mode-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const mode = tab.dataset.mode;
      el("singleSetup").classList.toggle("hidden", mode !== "single");
      el("groupSetup").classList.toggle("hidden", mode !== "group");
    });
  });
}

// ---------- 群聊角色网格 ----------
function renderGroupCharGrid() {
  const grid = el("groupCharGrid");
  grid.innerHTML = "";
  CHAR_DATA.forEach((c) => {
    const chip = document.createElement("div");
    chip.className = "char-chip";
    chip.style.background = c.colors.avatarBg;
    chip.innerHTML = `<span class="emoji" style="color:${c.colors.emoji}">${c.colors.emoticon}</span><span>${c.name}</span>`;
    chip.addEventListener("click", () => {
      chip.classList.toggle("selected");
      const idx = groupMembers.indexOf(c.id);
      if (chip.classList.contains("selected") && idx === -1) groupMembers.push(c.id);
      if (!chip.classList.contains("selected") && idx !== -1) groupMembers.splice(idx, 1);
      renderGroupMemberConfigs();
    });
    grid.appendChild(chip);
  });
}

function renderGroupMemberConfigs() {
  const wrap = el("groupMemberConfigs");
  wrap.innerHTML = "";
  groupMembers.forEach((charId) => {
    const character = CHAR_DATA.find((c) => c.id === charId);
    const card = document.createElement("div");
    card.className = "member-config-card";
    const stageOptions = character.stages
      .map((s) => `<option value="${s.id}">${s.label}${s.isAdult ? "（成年）" : "（未成年）"}</option>`)
      .join("");
    card.innerHTML = `
      <h4>${character.name}</h4>
      <select class="stage-sel" data-char="${charId}">${stageOptions}</select>
      <select class="rel-sel" data-char="${charId}"></select>
    `;
    wrap.appendChild(card);

    const stageSel = card.querySelector(".stage-sel");
    const relSel = card.querySelector(".rel-sel");
    const fillRel = () => {
      const stage = character.stages.find((s) => s.id === stageSel.value);
      relSel.innerHTML = "";
      Object.entries(REL_DATA).forEach(([key, rel]) => {
        if (rel.romantic && !stage.isAdult) return;
        const opt = document.createElement("option");
        opt.value = key;
        opt.textContent = rel.label;
        relSel.appendChild(opt);
      });
    };
    stageSel.addEventListener("change", fillRel);
    fillRel();
  });
}

// ---------- 创建对话 ----------
function bindSetupActions() {
  el("btnStartSingle").addEventListener("click", async () => {
    if (!selectedSingleCharId) return alert("请先选择一个角色");
    const character = CHAR_DATA.find((c) => c.id === selectedSingleCharId);
    const stageId = el("stageSelect").value;
    const relationshipKey = el("relSelect").value;

    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "single",
        title: `${character.name} · ${REL_DATA[relationshipKey].label}`,
        characterId: character.id,
        stageId,
        relationshipKey
      })
    });
    const data = await res.json();
    await refreshConvList();
    openConversation(data.id);
  });

  el("btnStartGroup").addEventListener("click", async () => {
    if (groupMembers.length < 1) return alert("请至少选择一个角色");
    const groupConfig = groupMembers.map((charId) => {
      const card = [...document.querySelectorAll(".member-config-card")].find(
        (c) => c.querySelector(".stage-sel").dataset.char === charId
      );
      return {
        characterId: charId,
        stageId: card.querySelector(".stage-sel").value,
        relationshipKey: card.querySelector(".rel-sel").value
      };
    });
    const names = groupMembers.map((id) => CHAR_DATA.find((c) => c.id === id).name).join("、");

    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "group",
        title: `群聊：${names}`,
        groupConfig
      })
    });
    const data = await res.json();
    await refreshConvList();
    openConversation(data.id);
  });
}

// ---------- 对话列表 ----------
async function refreshConvList() {
  const res = await fetch("/api/conversations");
  const data = await res.json();
  const list = el("convList");
  list.innerHTML = "";
  data.conversations.forEach((c) => {
    const item = document.createElement("div");
    item.className = "conv-item" + (currentConv && currentConv.id === c.id ? " active" : "");
    item.innerHTML = `<span>${c.title}</span><span class="del" title="删除">✕</span>`;
    item.querySelector("span").addEventListener("click", () => openConversation(c.id));
    item.querySelector(".del").addEventListener("click", async (e) => {
      e.stopPropagation();
      if (!confirm("删除这段对话？")) return;
      await fetch(`/api/conversations/${c.id}`, { method: "DELETE" });
      if (currentConv && currentConv.id === c.id) showSetupPanel();
      refreshConvList();
    });
    list.appendChild(item);
  });
}

function showSetupPanel() {
  currentConv = null;
  el("setupPanel").classList.remove("hidden");
  el("chatPanel").classList.add("hidden");
  refreshConvList();
}

// ---------- 打开对话 ----------
async function openConversation(id) {
  const res = await fetch(`/api/conversations/${id}`);
  const conv = await res.json();
  currentConv = { id, ...conv };

  el("setupPanel").classList.add("hidden");
  el("chatPanel").classList.remove("hidden");
  el("chatTitle").textContent = conv.title;
  el("chatSubtitle").textContent = conv.mode === "group" ? "群聊模式" : "单聊模式";

  renderMessages(conv.messages);
  refreshConvList();
}

function charColorOf(charId) {
  const c = CHAR_DATA.find((x) => x.id === charId);
  return c ? c.colors : { avatarBg: "#888", border: "#aaa", bubbleBg: "#fff", text: "#222" };
}
function charNameOf(charId) {
  const c = CHAR_DATA.find((x) => x.id === charId);
  return c ? c.name : charId;
}

function renderMessages(messages) {
  const box = el("messages");
  box.innerHTML = "";
  messages.forEach((m) => appendBubble(m));
  box.scrollTop = box.scrollHeight;
}

function appendBubble(m) {
  const box = el("messages");
  const row = document.createElement("div");
  row.className = "bubble-row " + (m.role === "user" ? "user" : "assistant");

  let style = "";
  let nameHtml = "";
  if (m.role === "assistant" && m.characterId) {
    const colors = charColorOf(m.characterId);
    style = `border-color:${colors.border}; background:${colors.bubbleBg}; color:${colors.text};`;
    nameHtml = `<div class="bubble-name">${charNameOf(m.characterId)}</div>`;
  }

  row.innerHTML = `
    ${nameHtml}
    <div class="bubble" style="${style}">${escapeHtml(m.content)}</div>
  `;
  box.appendChild(row);
  box.scrollTop = box.scrollHeight;
}

function escapeHtml(str) {
  return (str || "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

// ---------- 发送消息 ----------
async function onSend(e) {
  e.preventDefault();
  const input = el("msgInput");
  const text = input.value.trim();
  if (!text || !currentConv) return;
  const apiKey = getApiKey();
  if (!apiKey) return alert("请先在左下角填写你的 DeepSeek API Key");

  appendBubble({ role: "user", content: text });
  input.value = "";

  try {
    if (currentConv.mode === "single") {
      const resp = await fetch("/api/chat/single", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: currentConv.id,
          apiKey,
          characterId: currentConv.characterId,
          stageId: currentConv.stageId,
          relationshipKey: currentConv.relationshipKey,
          userMessage: text
        })
      });
      const data = await resp.json();
      if (data.error) throw new Error(data.error);
      appendBubble({ role: "assistant", content: data.reply, characterId: currentConv.characterId });
    } else {
      const resp = await fetch("/api/chat/group", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: currentConv.id,
          apiKey,
          groupConfig: currentConv.groupConfig,
          userMessage: text
        })
      });
      const data = await resp.json();
      if (data.error) throw new Error(data.error);
      data.replies.forEach((r) => appendBubble({ role: "assistant", content: r.text, characterId: r.character }));
    }
  } catch (err) {
    appendBubble({ role: "assistant", content: "出错了：" + err.message });
  }
}

init();

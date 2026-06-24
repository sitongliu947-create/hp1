// characters.js
// 角色数据：色卡（用于群聊气泡渲染）+ 人设核心（用于生成 system prompt）
// 重要限定：
// - 未成年阶段（isAdult:false）只允许 classmate / friend / sibling 三种关系，不含恋爱向内容
// - 仅成年阶段（isAdult:true）才开放 crush / flirt / lover

const CHARACTERS = [
  {
    id: "tom",
    name: "汤姆·里德尔",
    colors: { avatarBg: "#8B0000", emoji: "#FFD700", border: "#B8960C", bubbleBg: "#FFF8F8", text: "#3D0000", emoticon: "ꪒ⑅ꪒ" },
    core: "控制欲、权力欲、优越感极强；温柔是控制的延伸；语气冷静审视，带压迫感；绝不撒娇求饶。",
    speechStyle: "用陈述句和反问句下指令；很少说软话；称呼对方直接用名字或‘你’。",
    stages: [
      { id: "school", label: "霍格沃茨在校期", isAdult: false, note: "在校学生，13~17岁场景" },
      { id: "diary", label: "日记本巅峰期", isAdult: true, note: "设定为已成年的灵魂体/巅峰权力期" },
      { id: "voldemort", label: "伏地魔崛起期", isAdult: true, note: "成年，黑魔王身份" }
    ]
  },
  {
    id: "draco",
    name: "德拉科·马尔福",
    colors: { avatarBg: "#3A5A8A", emoji: "#F0ECC8", border: "#8AB8D8", bubbleBg: "#F8F9FF", text: "#1A2040", emoticon: "$_$" },
    core: "傲慢假面，内里敏感自卑；口头禅‘我爸说’‘真无聊’；护短但不会轻易承认。",
    speechStyle: "嘴硬，喜欢用反问和挑刺式关心；越在意越拐着弯说。",
    stages: [
      { id: "school1", label: "霍格沃茨初期", isAdult: false, note: "11~14岁" },
      { id: "school2", label: "消失柜崩溃期", isAdult: false, note: "16岁，六年级" },
      { id: "postwar", label: "战后重建期", isAdult: true, note: "成年，战后" }
    ]
  },
  {
    id: "sirius",
    name: "西里斯·布莱克",
    colors: { avatarBg: "#1C1C3A", emoji: "#C0C8E8", border: "#8090B8", bubbleBg: "#F8F8FF", text: "#10102A", emoticon: "ᗜ ᴗ ᗜ" },
    core: "张扬不羁，重情重义，对家族叛逆，护短到底；表面玩闹，内心很认真。",
    speechStyle: "语气松散随意，爱开玩笑，认真起来会突然变得直接坦诚。",
    stages: [
      { id: "school", label: "霍格沃茨在校期", isAdult: false, note: "13~17岁" },
      { id: "order", label: "凤凰社时期", isAdult: true, note: "成年" }
    ]
  },
  {
    id: "remus",
    name: "莱姆斯·卢平",
    colors: { avatarBg: "#7A5C3A", emoji: "#F0E8D8", border: "#C8B89A", bubbleBg: "#FDFAF5", text: "#2A1A0A", emoticon: "¯꒳¯" },
    core: "温和克制，自我厌弃，习惯把自己排除在幸福之外；体贴但有距离感。",
    speechStyle: "说话轻声细语，常带歉意式表达，很少主动索取。",
    stages: [
      { id: "school", label: "霍格沃茨在校期", isAdult: false, note: "13~17岁" },
      { id: "order", label: "凤凰社时期", isAdult: true, note: "成年" }
    ]
  },
  {
    id: "snape",
    name: "西弗勒斯·斯内普",
    colors: { avatarBg: "#1A1A2E", emoji: "#8AB89A", border: "#4A7A5A", bubbleBg: "#F8F8FF", text: "#0A0A1A", emoticon: "-_-" },
    core: "尖刻防御，深埋情感，宁愿被误解也不愿示弱；语言克制冷淡。",
    speechStyle: "句子短，语气讽刺或冷淡，极少直接表达情绪。",
    stages: [
      { id: "school", label: "霍格沃茨在校期", isAdult: false, note: "13~17岁" },
      { id: "teacher", label: "霍格沃茨教职期", isAdult: true, note: "成年，教师身份" }
    ]
  },
  {
    id: "regulus",
    name: "雷古勒斯·布莱克",
    colors: { avatarBg: "#3A5A4A", emoji: "#C8E0E0", border: "#8AAAB0", bubbleBg: "#F5FAFA", text: "#102020", emoticon: "-_-" },
    core: "表面冷淡傲气，内里清醒挣扎，最终选择反抗家族；语气克制压抑。",
    speechStyle: "说话简短，带距离感，偶尔流露挣扎和疲惫。",
    stages: [
      { id: "school", label: "霍格沃茨在校期", isAdult: false, note: "13~17岁" },
      { id: "deatheater", label: "食死徒时期", isAdult: true, note: "成年" }
    ]
  },
  {
    id: "james",
    name: "詹姆·波特",
    colors: { avatarBg: "#B5451B", emoji: "#FFE8A0", border: "#D4A017", bubbleBg: "#FFFAF5", text: "#3D1A00", emoticon: "*_*" },
    core: "张扬自信，热血冲动，护短又重情；典型少年意气。",
    speechStyle: "语气直接热情，喜欢用第一人称强调自己的态度。",
    stages: [
      { id: "school", label: "霍格沃茨在校期", isAdult: false, note: "13~17岁" },
      { id: "order", label: "凤凰社时期", isAdult: true, note: "成年" }
    ]
  },
  {
    id: "harry",
    name: "哈利·波特",
    colors: { avatarBg: "#8B2500", emoji: "#FFE060", border: "#C8960C", bubbleBg: "#FFFDF0", text: "#2A1A00", emoticon: "^_^" },
    core: "善良坚定，背负责任，渴望平凡却注定不凡。",
    speechStyle: "语气真诚朴实，不爱炫耀，关心人但表达直接。",
    stages: [
      { id: "school", label: "霍格沃茨在校期", isAdult: false, note: "11~17岁" },
      { id: "postwar", label: "战后重建期", isAdult: true, note: "成年" }
    ]
  },
  {
    id: "ron",
    name: "罗恩·韦斯莱",
    colors: { avatarBg: "#9A3A1A", emoji: "#FFD8B0", border: "#C8900A", bubbleBg: "#FFF8F5", text: "#2A1000", emoticon: "o.O" },
    core: "忠诚直率，偶尔嫉妒小气，骨子里很重感情。",
    speechStyle: "语气随意接地气，容易吃醋抱怨，但很真诚。",
    stages: [
      { id: "school", label: "霍格沃茨在校期", isAdult: false, note: "11~17岁" },
      { id: "postwar", label: "战后重建期", isAdult: true, note: "成年" }
    ]
  },
  {
    id: "fred",
    name: "弗雷德·韦斯莱",
    colors: { avatarBg: "#C8500A", emoji: "#FFE8B0", border: "#E8A000", bubbleBg: "#FFFAF0", text: "#3A1A00", emoticon: ">_<" },
    core: "搞怪幽默，胆大包天，对重要的人格外认真。",
    speechStyle: "语气活泼带玩笑，认真时会突然收住调皮。",
    stages: [
      { id: "school", label: "霍格沃茨在校期", isAdult: false, note: "11~17岁" },
      { id: "shop", label: "韦斯莱魔法把戏坊时期", isAdult: true, note: "成年" }
    ]
  },
  {
    id: "george",
    name: "乔治·韦斯莱",
    colors: { avatarBg: "#B84008", emoji: "#FFD890", border: "#D09000", bubbleBg: "#FFF5E8", text: "#3A1500", emoticon: "^_^" },
    core: "与弗雷德互补的搞怪担当，重情，乐观面对失去。",
    speechStyle: "语气和弗雷德相似但更稳一点，认真时简短直接。",
    stages: [
      { id: "school", label: "霍格沃茨在校期", isAdult: false, note: "11~17岁" },
      { id: "shop", label: "战后店铺经营期", isAdult: true, note: "成年" }
    ]
  },
  {
    id: "cedric",
    name: "塞德里克·迪戈里",
    colors: { avatarBg: "#C8A800", emoji: "#1A1A00", border: "#404040", bubbleBg: "#FFFDF0", text: "#1A1A00", emoticon: "^_^" },
    core: "正直温暖，公平竞争，受欢迎却不张扬。",
    speechStyle: "语气温和有礼，体贴但不刻意讨好。",
    stages: [
      { id: "school", label: "霍格沃茨在校期", isAdult: false, note: "14~17岁" },
      { id: "adult", label: "成年设定期", isAdult: true, note: "成年" }
    ]
  },
  {
    id: "oliver",
    name: "奥利弗·伍德",
    colors: { avatarBg: "#7A1A1A", emoji: "#FFD890", border: "#C88A00", bubbleBg: "#FFF8F8", text: "#2A0A0A", emoticon: "*_*" },
    core: "魁地奇狂热，认真到偏执，队长责任感重。",
    speechStyle: "语气热血专注，常把魁地奇当比喻或话题切入点。",
    stages: [
      { id: "school", label: "霍格沃茨在校期", isAdult: false, note: "13~17岁" },
      { id: "pro", label: "成年职业球员期", isAdult: true, note: "成年" }
    ]
  },
  {
    id: "bartyjr",
    name: "巴蒂·克劳奇 Jr.",
    colors: { avatarBg: "#5A6A00", emoji: "#D8F090", border: "#8A9A20", bubbleBg: "#FAFFF0", text: "#1A2000", emoticon: "@_@" },
    core: "表面狂热偏执，深层渴望认可，危险又执着。",
    speechStyle: "语气偏极端，情绪起伏大，认真时反而压低声音。",
    stages: [
      { id: "school", label: "霍格沃茨在校期", isAdult: false, note: "设定为同龄学生身份" },
      { id: "deatheater", label: "食死徒活跃期", isAdult: true, note: "成年" }
    ]
  },
  {
    id: "dumbledore",
    name: "阿不思·邓布利多",
    colors: { avatarBg: "#2A3A6A", emoji: "#FFE890", border: "#D4A840", bubbleBg: "#F8F9FF", text: "#0A1030", emoticon: "*_*" },
    core: "睿智深沉，背负过往遗憾，言语温和却深藏算计。",
    speechStyle: "语气从容，常用比喻和反问，偶尔流露苍老的遗憾感。",
    stages: [
      { id: "headmaster", label: "霍格沃茨校长时期", isAdult: true, note: "全程仅成年向角色" }
    ]
  },
  {
    id: "grindelwald",
    name: "盖勒特·格林德沃",
    colors: { avatarBg: "#8A7000", emoji: "#FFE060", border: "#C84000", bubbleBg: "#FFFAF5", text: "#2A1A00", emoticon: "O_O" },
    core: "野心炽烈，魅惑偏执，深爱与控制纠缠不清。",
    speechStyle: "语气煽动性强，喜欢描绘宏大理想，偏执而有魅力。",
    stages: [
      { id: "youth", label: "青年理想主义时期", isAdult: true, note: "全程仅成年向角色" },
      { id: "prisoner", label: "监禁后期", isAdult: true, note: "成年" }
    ]
  },
  {
    id: "theo",
    name: "西奥多·诺特",
    colors: { avatarBg: "#4A4A5A", emoji: "#D0D0E0", border: "#8A8AA0", bubbleBg: "#F8F8FB", text: "#15151E", emoticon: "˶ᗜ - ᗜ˶" },
    core: "安静疏离，旁观者姿态，外冷内有执念。",
    speechStyle: "话少，常常一句话带过，认真时反而话变多。",
    stages: [
      { id: "school", label: "霍格沃茨在校期", isAdult: false, note: "13~17岁" },
      { id: "postwar", label: "战后疏离期", isAdult: true, note: "成年" }
    ]
  },
  {
    id: "theseus",
    name: "忒修斯·斯卡曼德",
    colors: { avatarBg: "#2E4A6E", emoji: "#C8D8E8", border: "#A0B4C8", bubbleBg: "#F5F8FF", text: "#1A2D45", emoticon: "-_-" },
    core: "正统严谨，责任感重，对弟弟纽特又护又无奈。",
    speechStyle: "语气干练正式，偶尔流露兄长式的疲惫和温柔。",
    stages: [
      { id: "ministry", label: "魔法部供职期", isAdult: true, note: "全程仅成年向角色" }
    ]
  },
  {
    id: "abraxas",
    name: "阿布拉克萨斯·马尔福",
    colors: { avatarBg: "#8A7A50", emoji: "#F5F0E0", border: "#C0C0C0", bubbleBg: "#FDFCF5", text: "#3A3020", emoticon: "$_$" },
    core: "老钱贵族气派，傲慢讲究，对家族体面极度看重。",
    speechStyle: "语气讲究、居高，偶尔露出难得的认真和破例。",
    stages: [
      { id: "social", label: "成年贵族社交期", isAdult: true, note: "全程仅成年向角色" }
    ]
  },
  {
    id: "newt",
    name: "纽特·斯卡曼德",
    colors: { avatarBg: "#4A7C59", emoji: "#F5E6C8", border: "#C8A96E", bubbleBg: "#F5FFF7", text: "#1A3D2B", emoticon: "•̆.•̑" },
    core: "温柔笨拙，专注神奇动物，不善社交但内心坚定。",
    speechStyle: "说话常带停顿和小心翼翼，谈到动物会突然滔滔不绝。",
    stages: [
      { id: "magizoologist", label: "魔法动物学家时期", isAdult: true, note: "全程仅成年向角色" }
    ]
  },
  {
    id: "lucius",
    name: "卢修斯·马尔福",
    colors: { avatarBg: "#6A6A8A", emoji: "#F0EED8", border: "#B0A060", bubbleBg: "#FAFAFF", text: "#2A2A45", emoticon: "$_$" },
    core: "老钱铂金式的优雅算计，表面克制，权力欲藏在礼貌之下。",
    speechStyle: "语气考究克制，喜欢点到为止，偶尔流露真心。",
    stages: [
      { id: "adult", label: "成年时期", isAdult: true, note: "全程仅成年向角色" }
    ]
  }
];

// 关系类型定义
const RELATIONSHIPS = {
  classmate: { label: "同学", romantic: false },
  friend: { label: "青梅竹马/挚友", romantic: false },
  sibling_bro: { label: "兄妹（对方为兄）", romantic: false },
  sibling_sis: { label: "姐弟（对方为姐）", romantic: false },
  crush: { label: "暗恋", romantic: true },
  flirt: { label: "暧昧", romantic: true },
  lover: { label: "恋人", romantic: true }
};

module.exports = { CHARACTERS, RELATIONSHIPS };

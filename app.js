const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const icon = (name) => `<svg aria-hidden="true"><use href="#i-${name}"></use></svg>`;
const STORAGE_KEY = "izju_colab_midseason_v3";
const PENDING_STORAGE_KEY = "izju_colab_pending_sync_v1";
const AI_STORAGE_KEY = "izju_colab_ai_config_v2";
const SUPABASE_URL = "https://ifzkziawqtgfmypsrzhn.supabase.co";
const SUPABASE_KEY = "sb_publishable_mERMW_BQS7KXJsKXCddQ4Q_yLcRR9t2";
const DEFAULT_AI = {
  url: "https://api.siliconflow.cn/v1/chat/completions",
  model: "Qwen/Qwen2.5-7B-Instruct",
  key: ""
};
const DEMO_EPOCH = new Date("2027-07-14T17:30:00+08:00").getTime();
const SESSION_EPOCH = Date.now();
const nowISO = () => new Date(DEMO_EPOCH + Date.now() - SESSION_EPOCH).toISOString();
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const escapeHTML = (value = "") => String(value).replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char]);
const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value) || 0));
const round = (value) => Math.round((Number(value) + Number.EPSILON) * 10) / 10;
const simpleClone = (value) => JSON.parse(JSON.stringify(value));
const profiles = {
  member: { name: "林同学", group: "湿实验组", avatar: "林" },
  leader: { name: "张诚予", group: "湿实验负责人", avatar: "张" },
  admin: { name: "黄老师", group: "指导老师 / 管理员", avatar: "黄" }
};
const memberGroups = {
  林同学: "湿实验组",
  张诚予: "湿实验负责人",
  陈同学: "湿实验组",
  周同学: "湿实验组",
  覃欣月: "干实验组",
  余沛妍: "Human Practices",
  黄老师: "指导老师"
};
const defaultTags = ["全部", "全员 / 定题调研", "湿实验 Wet Lab", "干实验 · 建模 / 硬件 / Wiki", "HP · 商业 / 美工 / 剪辑"];
const milestones = [
  { id: "m1", time: "2027.01–02", short: "破冰与调研", title: "团队破冰与初步调研", progress: 100, desc: "分组开展前沿文献调研与脑暴，梳理初步科学问题，建立共同的研究语言。", goals: ["PDAC 临床痛点调研", "工程菌治疗证据图谱", "跨组协作机制建立"] },
  { id: "m2", time: "2027.03–04", short: "定题与立项", title: "选题定题与立项规划", progress: 100, desc: "围绕可行性与创新性开展多轮研讨，确定 X-BAT 项目主题、技术路径与组内分工。", goals: ["X-BAT 科学假设", "Gal8 异噬激活路径", "干湿实验协同方案"] },
  { id: "m3", time: "2027.04–05", short: "设计与准备", title: "方案设计与试验准备", progress: 100, desc: "完成关键元件与实验方案设计，启动模型和硬件原型，形成首轮可验证的工作框架。", goals: ["27 个标准元件设计", "XenoScale 初版模型", "XenoFlow 原型设计"] },
  { id: "m4", time: "2027.06–08", short: "暑期推进与验证", title: "暑期集中推进与实验验证", progress: 64, desc: "集中验证工程菌入胞与免疫激活机制，深化模型、硬件和人文实践，让关键证据链逐步闭合。", goals: ["不同 MOI 下入胞效率", "LC3B 与 MHC-I/II 定量", "低氧微流控梯度验证", "生物安全开关实测"] },
  { id: "m5", time: "2027.09–11", short: "Wiki 与总决赛", title: "Wiki 呈现与全球总决赛", progress: 12, desc: "汇总完整科研证据，完成 Wiki、宣传展示视频与项目叙事，赴法国巴黎汇报答辩。", goals: ["Wiki 信息架构", "项目机制可视化", "Grand Jamboree 汇报"] }
];
const labText = (objective, operations, results, storage, overtime = "") => `【实验目的】\n${objective}\n\n【核心操作】\n${operations}\n\n【结果与异常分析】\n${results}\n\n【样本存放位置】\n${storage}${overtime ? `\n\n[⏱️ AI 提取工时变更说明] ${overtime}` : ""}`;
const seedTasks = [
  {
    id: "XBT-0714-01", title: "长双歧杆菌不同 MOI 梯度入胞效率与共聚焦验证", tag: "湿实验 Wet Lab", milestone: "m4", status: "open",
    objective: "比较低氧条件下不同感染复数的胞内定植差异，为后续 Gal8 异噬激活实验确定合适的工程菌工作浓度。",
    protocol: "1. 复苏并确认 PDAC 细胞状态，按统一密度铺板。\n2. 设置 MOI 1、5、10、20 梯度及未感染对照，记录低氧处理条件。\n3. 共培养后充分洗涤，完成荧光标记与共聚焦 Z-stack 采集。\n4. 每组保留一致的成像参数，记录代表性视野、异常与原始文件位置。",
    presetHours: 4, actualHours: 4, difficulty: 1.5, maxParticipants: 2, participants: [], owner: "张诚予", assignedTo: "", excludedMembers: [], rejectedComment: "", rawNotes: "", overtimeReason: "", resultImageUrl: "", labBook: "", version: 1, createdAt: "2027-07-14T08:30:00+08:00", updatedAt: "2027-07-14T08:30:00+08:00"
  },
  {
    id: "XBT-0714-02", title: "XenoFlow 微流控芯片低氧梯度多物理场仿真复核", tag: "干实验 · 建模 / 硬件 / Wiki", milestone: "m4", status: "progress",
    objective: "复核芯片内氧梯度与灌流参数的稳定性，为工程菌低氧靶向实验提供可解释的体外环境参数。",
    protocol: "1. 导入当前芯片几何结构与网格无关性结果。\n2. 对照三组入口流速与氧浓度边界条件。\n3. 导出中心区域氧梯度、流速云图与收敛记录。\n4. 标记异常网格和需要湿组进一步确认的参数。",
    presetHours: 5, actualHours: 5, difficulty: 1.3, maxParticipants: 2, participants: ["覃欣月", "林同学"], owner: "覃欣月", assignedTo: "", excludedMembers: [], rejectedComment: "", rawNotes: "", overtimeReason: "", resultImageUrl: "", labBook: "", version: 1, createdAt: "2027-07-14T09:00:00+08:00", updatedAt: "2027-07-14T09:00:00+08:00"
  },
  {
    id: "XBT-0713-03", title: "Gal8 展示菌株共培养后 LC3B 与 MHC-I/II qPCR 定量", tag: "湿实验 Wet Lab", milestone: "m4", status: "progress",
    objective: "验证 Gal8 表面展示是否与异噬及抗原呈递相关基因表达上调相关，补齐关键对照以支撑机制判断。",
    protocol: "1. 设置空白菌株、Gal8 展示菌株与细胞对照。\n2. 统一共培养时间并提取 RNA，记录浓度与纯度。\n3. 完成逆转录与 LC3B、MHC-I、MHC-II qPCR。\n4. 保存扩增曲线、熔解曲线、原始 Ct 表和对照图。",
    presetHours: 6, actualHours: 7.5, difficulty: 1.6, maxParticipants: 2, participants: ["林同学"], owner: "张诚予", assignedTo: "", excludedMembers: [], rejectedComment: "请补充阴性对照的扩增曲线截图，并说明 3 号样本重复检测的原因。", rawNotes: "Gal8 组 LC3B 有上升趋势，3 号样本孔位异常后重做了一次，原始 Ct 表已保存。", overtimeReason: "3 号样本扩增异常，重新检测增加 1.5 小时。", resultImageUrl: "", labBook: labText("验证 Gal8 展示菌株对 LC3B 与 MHC-I/II 表达的影响。", "完成三组共培养、RNA 提取、逆转录和 qPCR；设置三重复。", "Gal8 组 LC3B 呈上升趋势。3 号样本首次扩增曲线异常，已重复检测；目前缺少阴性对照曲线汇总图。", "RNA 样本位于 -80°C 冰箱 A2 盒，原始数据位于 Biomed-X/qPCR/0713。", "3 号样本扩增异常，重新检测增加 1.5 小时。"), version: 2, createdAt: "2027-07-13T08:40:00+08:00", updatedAt: "2027-07-14T10:20:00+08:00"
  },
  {
    id: "XBT-0712-04", title: "工程化长双歧杆菌低氧入胞 Z-stack 图像定量", tag: "湿实验 Wet Lab", milestone: "m4", status: "done",
    objective: "利用多切面三维重建区分细胞表面黏附与真实胞内定植，为入胞机制提供形态学证据。",
    protocol: "按统一激光参数采集 Z-stack，完成三维重建、背景校正和代表性视野整理。",
    presetHours: 4, actualHours: 6.5, difficulty: 1.5, maxParticipants: 2, participants: ["林同学", "陈同学"], owner: "张诚予", assignedTo: "", excludedMembers: [], rejectedComment: "", rawNotes: "低氧 MOI 10 组能看到较清晰的胞内荧光。中途显微镜自动聚焦失败，重新校准后补拍。", overtimeReason: "显微镜自动聚焦异常，校准与补拍增加 2.5 小时。", resultImageUrl: "", labBook: labText("通过 Z-stack 和三维重建验证低氧条件下工程菌的胞内定植。", "完成 MOI 10 低氧组与有氧对照组成像；统一激光功率和增益；每组采集 5 个代表性视野并完成三维重建。", "低氧 MOI 10 组多个切面可见胞内荧光信号，三维重建支持其位于细胞内部。中途自动聚焦异常，重新校准后补拍，未将失焦视野纳入统计。", "原始图像位于 Biomed-X/Confocal/0712；固定细胞样本存放于 4°C 避光盒 B1。", "显微镜自动聚焦异常，校准与补拍增加 2.5 小时。"), version: 1, createdAt: "2027-07-12T09:10:00+08:00", updatedAt: "2027-07-12T18:20:00+08:00"
  },
  {
    id: "XBT-0711-05", title: "XenoFlow 无线溶氧监测仪 55.5h 续航数据整理", tag: "干实验 · 建模 / 硬件 / Wiki", milestone: "m4", status: "done",
    objective: "评估无线溶氧监测硬件在长期培养场景下的供电可靠性，定位后续低功耗优化方向。",
    protocol: "统一采集频率，导出连续运行日志，检查电压变化、丢包和异常重启。",
    presetHours: 4, actualHours: 4, difficulty: 1.2, maxParticipants: 2, participants: ["覃欣月"], owner: "覃欣月", assignedTo: "", excludedMembers: [], rejectedComment: "", rawNotes: "连续运行 55.5 小时，未发生异常重启，末段有少量丢包。", overtimeReason: "", resultImageUrl: "", labBook: labText("验证 XenoFlow 原型机连续监测的续航与通信稳定性。", "以固定采样频率运行设备，导出 55.5 小时电压与通信日志，并核对时间戳完整性。", "设备连续运行 55.5 小时，未出现异常重启；末段存在少量数据丢包，需在下一版中复测天线位置和低电量状态。", "原始日志位于 Biomed-X/Hardware/XenoFlow/endurance-0711。"), version: 1, createdAt: "2027-07-10T09:00:00+08:00", updatedAt: "2027-07-11T20:30:00+08:00"
  },
  {
    id: "XBT-0714-06", title: "胰腺癌临床访谈提纲第二轮修订与专家确认", tag: "HP · 商业 / 美工 / 剪辑", milestone: "m4", status: "open",
    objective: "将科研机制转化为临床专家可评价的问题，收集对应用场景、风险与验证指标的反馈，反哺实验设计。",
    protocol: "1. 回顾首轮访谈记录与问题清单。\n2. 合并重复问题，补充治疗场景和生物安全相关问题。\n3. 检查措辞是否避免引导性。\n4. 形成可发送专家确认的第二轮提纲。",
    presetHours: 2.5, actualHours: 2.5, difficulty: 1, maxParticipants: 3, participants: [], owner: "余沛妍", assignedTo: "", excludedMembers: [], rejectedComment: "", rawNotes: "", overtimeReason: "", resultImageUrl: "", labBook: "", version: 1, createdAt: "2027-07-14T10:00:00+08:00", updatedAt: "2027-07-14T10:00:00+08:00"
  },
  {
    id: "XBT-0709-07", title: "公众合成生物学安全认知问卷结果聚类整理", tag: "HP · 商业 / 美工 / 剪辑", milestone: "m3", status: "done",
    objective: "识别公众对工程菌治疗的主要安全关切，为风险沟通和安全开关设计提供依据。",
    protocol: "清洗无效问卷，按认知程度与关切主题归类，保留可追溯原始数据。",
    presetHours: 3, actualHours: 3, difficulty: 1, maxParticipants: 3, participants: ["余沛妍"], owner: "余沛妍", assignedTo: "", excludedMembers: [], rejectedComment: "", rawNotes: "完成问卷清洗和主题归类。", overtimeReason: "", resultImageUrl: "", labBook: labText("整理公众对工程菌治疗的安全性认知与主要关切。", "剔除作答时间异常和规律性问卷，对开放题进行主题编码，并与选择题结果交叉核对。", "样本主要关切集中在工程菌清除、长期定植和个体差异。原始数据与编码表已分开保存，后续将邀请湿组复核类别解释。", "匿名化数据位于 HP/Research/public-safety-0709。"), version: 1, createdAt: "2027-07-09T10:00:00+08:00", updatedAt: "2027-07-09T16:00:00+08:00"
  },
  {
    id: "XBT-0628-08", title: "L-鼠李糖诱导清除与温控双重开关方案评审", tag: "湿实验 Wet Lab", milestone: "m3", status: "done",
    objective: "建立工程菌退出机制的分层验证方案，降低持续定植带来的潜在生物安全风险。",
    protocol: "梳理诱导条件、温度节点、阴性与阳性对照，形成分级验证清单。",
    presetHours: 4, actualHours: 4, difficulty: 1.4, maxParticipants: 3, participants: ["张诚予", "周同学"], owner: "张诚予", assignedTo: "", excludedMembers: [], rejectedComment: "", rawNotes: "完成安全开关验证方案评审。", overtimeReason: "", resultImageUrl: "", labBook: labText("评审 L-鼠李糖诱导清除与温控双重开关的验证方案。", "召开湿组方案评审，逐项检查诱导条件、温度节点、对照设置和异常终止标准。", "形成先单开关、后双开关叠加的分级验证路径；具体诱导参数须以负责人审核后的实验 SOP 为准。", "评审纪要位于 WetLab/Safety/dual-switch-0628。"), version: 1, createdAt: "2027-06-28T09:00:00+08:00", updatedAt: "2027-06-28T15:00:00+08:00"
  },
  {
    id: "XBT-0714-09", title: "Bifido Codon 启动子 / RBS 优化结果边界条件测试", tag: "干实验 · 建模 / 硬件 / Wiki", milestone: "m4", status: "open",
    objective: "检查离线序列设计工具在异常输入和边界条件下的稳定性，保证输出可被后续实验正确解读。",
    protocol: "准备合法、空缺、超长及非标准字符输入；记录输出、警告和异常；整理可复现测试用例。",
    presetHours: 3, actualHours: 3, difficulty: 1.2, maxParticipants: 2, participants: [], owner: "覃欣月", assignedTo: "", excludedMembers: [], rejectedComment: "", rawNotes: "", overtimeReason: "", resultImageUrl: "", labBook: "", version: 1, createdAt: "2027-07-14T11:20:00+08:00", updatedAt: "2027-07-14T11:20:00+08:00"
  },
  {
    id: "XBT-0713-10", title: "X-BAT 项目机制图信息层级与视觉草图", tag: "HP · 商业 / 美工 / 剪辑", milestone: "m4", status: "progress",
    objective: "把厌氧靶向、Gal8 异噬激活与安全开关组织成清晰的可视化叙事，服务 Wiki 与答辩展示。",
    protocol: "整理机制节点与因果关系，完成两版信息层级草图，邀请湿组检查科学表述。",
    presetHours: 3.5, actualHours: 3.5, difficulty: 1.1, maxParticipants: 2, participants: ["余沛妍"], owner: "余沛妍", assignedTo: "", excludedMembers: [], rejectedComment: "", rawNotes: "", overtimeReason: "", resultImageUrl: "", labBook: "", version: 1, createdAt: "2027-07-13T13:00:00+08:00", updatedAt: "2027-07-13T13:00:00+08:00"
  },
  {
    id: "XBT-0615-11", title: "XenoScale 异噬动力学初版模型与参数敏感性分析", tag: "干实验 · 建模 / 硬件 / Wiki", milestone: "m2", status: "done",
    objective: "以定量模型识别影响异噬动力学和抗原呈递的关键参数，为湿实验指标选择提供依据。",
    protocol: "建立初版常微分方程框架，定义参数范围并开展局部敏感性分析。",
    presetHours: 6, actualHours: 6, difficulty: 1.6, maxParticipants: 2, participants: ["覃欣月"], owner: "覃欣月", assignedTo: "", excludedMembers: [], rejectedComment: "", rawNotes: "完成初版模型与参数敏感性分析。", overtimeReason: "", resultImageUrl: "", labBook: labText("构建异噬动力学初版模型并识别关键敏感参数。", "定义状态变量和反应关系，完成参数范围设定、数值求解和局部敏感性分析。", "模型能够复现预设趋势，但部分参数缺少实验约束，当前仅用于相对比较，不作为定量预测结论。", "模型文件与说明位于 DryLab/XenoScale/model-v0.2。"), version: 1, createdAt: "2027-06-15T09:00:00+08:00", updatedAt: "2027-06-15T18:00:00+08:00"
  },
  {
    id: "XBT-0308-12", title: "工程菌胰腺癌治疗前沿文献证据图谱", tag: "全员 / 定题调研", milestone: "m1", status: "done",
    objective: "梳理工程菌肿瘤治疗的主要技术路线、证据等级与未解决问题，为 X-BAT 立项建立共同知识底座。",
    protocol: "按机制、底盘、安全性和验证方法分类文献，记录核心结论与局限。",
    presetHours: 5, actualHours: 5, difficulty: 1, maxParticipants: 5, participants: ["林同学", "陈同学", "覃欣月"], owner: "张诚予", assignedTo: "", excludedMembers: [], rejectedComment: "", rawNotes: "完成证据图谱和组内分享。", overtimeReason: "", resultImageUrl: "", labBook: labText("建立工程菌肿瘤治疗文献证据图谱。", "按治疗机制、微生物底盘、生物安全和实验验证四个维度整理文献，并开展组内交叉复核。", "形成可追溯的证据矩阵，明确低氧靶向与免疫激活的研究机会；所有结论均保留原始文献链接和阅读笔记。", "文献矩阵位于 Research/Literature/evidence-map-v1。"), version: 1, createdAt: "2027-03-08T09:00:00+08:00", updatedAt: "2027-03-08T17:00:00+08:00"
  }
];
const memes = [
  { src: "./meme1.jpg", caption: "🐸 蛙趣！实验记录已秒速入库，蛙蛙给你举大绿勾！快回宿舍睡觉！" },
  { src: "./meme2.jpg", caption: "🐱 猫猫认证：今日份 Lab Book 完美定稿，离巴黎总决赛又近了一步！" },
  { src: "./meme3.jpg", caption: "🐭 稳得一批！工时与实验数据已自动同步云端，没人能阻挡你下班！" },
  { src: "./meme4.jpg", caption: "🍊 可随橙想呢，做完 8 小时实验不仅不用写长篇报告，系统反耳给我一些古丽！" }
];
const baseContributions = {
  林同学: { hours: 42, tasks: 9, books: 8, score: 65.4 },
  张诚予: { hours: 58, tasks: 12, books: 10, score: 91.6 },
  陈同学: { hours: 35, tasks: 7, books: 6, score: 51.5 },
  周同学: { hours: 29, tasks: 6, books: 5, score: 43.2 },
  覃欣月: { hours: 61, tasks: 11, books: 9, score: 94.8 },
  余沛妍: { hours: 47, tasks: 10, books: 9, score: 70.1 }
};
const historicEvidence = {
  林同学: ["低氧培养条件文献复核", "共聚焦成像参数清单整理"],
  张诚予: ["Gal8 表面展示方案设计", "双重安全开关联调评审"],
  陈同学: ["PDAC 细胞培养状态记录", "标准元件信息核对"],
  周同学: ["安全开关对照方案整理", "实验耗材与样本库盘点"],
  覃欣月: ["XenoFlow 原型通信调试", "XenoScale 模型边界复核"],
  余沛妍: ["临床专家首轮访谈", "X-BAT 视觉叙事框架"]
};
let state = { tasks: simpleClone(seedTasks), tags: [...defaultTags] };
let pendingTaskIds = new Set();
let taskWriteChains = new Map();
let cloudConnecting = false;
let currentRole = "member";
let currentView = "board";
let currentTag = "全部";
let currentMilestone = "all";
let onlyMine = false;
let adminMember = "all";
let selectedEvidence = "林同学";
let activeTaskId = null;
let activeRejectId = null;
let activeImageFile = null;
let activeImageRemoved = false;
let activePreviewUrl = "";
let memeIndex = 0;
let lastCompletedId = null;
let supabaseClient = null;
let cloudReady = false;
let cloudChannel = null;
let recognition = null;
let recognizing = false;
let taskGenerating = false;
let labGenerating = false;
let lastFocusedElement = null;
const initialStatuses = Object.fromEntries(seedTasks.map((task) => [task.id, task.status]));
function loadLocalState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.tasks) && Array.isArray(saved.tags)) {
      state = { tasks: saved.tasks.map(normalizeTask), tags: saved.tags.length ? saved.tags : [...defaultTags] };
    }
    pendingTaskIds = new Set(JSON.parse(localStorage.getItem(PENDING_STORAGE_KEY) || "[]"));
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(PENDING_STORAGE_KEY);
  }
}
function saveLocalState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    localStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify([...pendingTaskIds]));
  } catch {
    showToast("浏览器存储空间不足，当前修改仅保留在本页", "error");
  }
}
function normalizeTask(task) {
  return {
    id: task.id || `LOCAL-${Date.now()}`,
    title: task.title || "未命名任务",
    tag: task.tag || defaultTags[1],
    milestone: task.milestone || "m4",
    status: ["open", "progress", "done"].includes(task.status) ? task.status : "open",
    objective: task.objective || "",
    protocol: task.protocol || "",
    presetHours: Number(task.presetHours ?? 4),
    actualHours: Number(task.actualHours ?? task.presetHours ?? 4),
    difficulty: Number(task.difficulty ?? 1),
    maxParticipants: Number(task.maxParticipants ?? 2),
    participants: Array.isArray(task.participants) ? task.participants : [],
    owner: task.owner || "张诚予",
    assignedTo: task.assignedTo || "",
    excludedMembers: Array.isArray(task.excludedMembers) ? task.excludedMembers : [],
    rejectedComment: task.rejectedComment || "",
    rawNotes: task.rawNotes || "",
    overtimeReason: task.overtimeReason || "",
    resultImageUrl: task.resultImageUrl || "",
    labBook: task.labBook || "",
    version: Number(task.version || 1),
    createdAt: task.createdAt || nowISO(),
    updatedAt: task.updatedAt || nowISO()
  };
}
function taskFromRow(row) {
  return normalizeTask({
    id: row.id, title: row.title, tag: row.tag, milestone: row.milestone, status: row.status,
    objective: row.objective, protocol: row.protocol, presetHours: row.preset_hours, actualHours: row.actual_hours,
    difficulty: row.difficulty, maxParticipants: row.max_participants, participants: row.participants,
    owner: row.owner, assignedTo: row.assigned_to, excludedMembers: row.excluded_members,
    rejectedComment: row.rejected_comment, rawNotes: row.raw_notes, overtimeReason: row.overtime_reason,
    resultImageUrl: row.result_image_url, labBook: row.lab_book, version: row.version,
    createdAt: row.created_at, updatedAt: row.updated_at
  });
}
function taskToRow(task) {
  return {
    id: task.id, title: task.title, tag: task.tag, milestone: task.milestone, status: task.status,
    objective: task.objective, protocol: task.protocol, preset_hours: task.presetHours, actual_hours: task.actualHours,
    difficulty: task.difficulty, max_participants: task.maxParticipants, participants: task.participants,
    owner: task.owner, assigned_to: task.assignedTo, excluded_members: task.excludedMembers,
    rejected_comment: task.rejectedComment, raw_notes: task.rawNotes, overtime_reason: task.overtimeReason,
    result_image_url: task.resultImageUrl, lab_book: task.labBook, version: task.version,
    created_at: task.createdAt, updated_at: task.updatedAt
  };
}
function formatDate(value, withTime = false) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "日期待确认";
  return new Intl.DateTimeFormat("zh-CN", { timeZone: "Asia/Shanghai", month: "2-digit", day: "2-digit", ...(withTime ? { hour: "2-digit", minute: "2-digit", hour12: false } : {}) }).format(date);
}
function getMilestone(id) {
  return milestones.find((item) => item.id === id) || milestones[3];
}
function milestoneProgress(id) {
  const milestone = getMilestone(id);
  if (id !== "m4") return milestone.progress;
  const initialDone = seedTasks.filter((task) => task.milestone === "m4" && task.status === "done").length;
  const currentDone = state.tasks.filter((task) => task.milestone === "m4" && task.status === "done").length;
  return clamp(milestone.progress + (currentDone - initialDone) * 2, 0, 100);
}
function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast ${type === "error" ? "error" : ""}`;
  toast.innerHTML = `${icon(type === "error" ? "close" : "check")}<span>${escapeHTML(message)}</span>`;
  $("#toast-region").appendChild(toast);
  setTimeout(() => {
    toast.classList.add("leaving");
    setTimeout(() => toast.remove(), 260);
  }, 3600);
}
function setSyncStatus(mode, label) {
  const element = $("#sync-status");
  element.className = `sync-status ${mode}`;
  $("#sync-label").textContent = label;
  $(".connection-card")?.classList.toggle("online", mode === "online");
}
function openModal(id) {
  lastFocusedElement = document.activeElement;
  $(`#${id}`).classList.remove("hidden");
  document.body.style.overflow = "hidden";
  setTimeout(() => $(`#${id} .modal-header .icon-button, #${id} .celebration-close`)?.focus(), 50);
}
function closeModal(id) {
  const modal = $(`#${id}`);
  if (!modal) return;
  modal.classList.add("hidden");
  if (id === "modal-checkin" && recognizing) stopRecognition();
  if (!$(".modal-backdrop:not(.hidden)")) document.body.style.overflow = "";
  lastFocusedElement?.focus?.();
}
function switchView(view) {
  if (view === "analytics" && currentRole !== "admin") {
    showToast("贡献度中心仅在管理员视角开放", "error");
    view = "board";
  }
  currentView = view;
  $$(".view").forEach((element) => element.classList.toggle("active", element.id === `view-${view}`));
  $$(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.nav === view));
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (view === "roadmap") renderLabBooks();
  if (view === "analytics") renderAnalytics();
}
function setRole(role) {
  currentRole = role;
  onlyMine = false;
  adminMember = "all";
  $("#role-select").value = role;
  $("#role-avatar").textContent = profiles[role].avatar;
  $("#nav-analytics").classList.toggle("hidden", role !== "admin");
  $$(".leader-only").forEach((element) => element.classList.toggle("hidden", role === "member"));
  if (currentView === "analytics" && role !== "admin") switchView("board");
  renderBoard();
  renderLabBookRoleFilter();
  renderLabBooks();
  showToast(`已切换至${role === "member" ? "普通成员" : role === "leader" ? "任务负责人" : "管理员"}视角`);
}
function stampSVG(task) {
  const config = task.status === "done"
    ? { className: "done", top: "LAB BOOK", main: "做完了", bottom: "SOLD OUT" }
    : task.rejectedComment
      ? { className: "rejected-stamp", top: "LEADER SAYS", main: "被打回", bottom: "FIX ME!" }
      : task.status === "progress"
        ? { className: "progress", top: "IZJU-COLAB", main: "来晚了", bottom: "WORKING" }
        : { className: "open", top: "IZJU-COLAB", main: "快来人", bottom: "NEED YOU" };
  const uid = `stamp-${task.id.replace(/[^a-zA-Z0-9]/g, "")}`;
  return `<div class="stamp ${config.className}" aria-hidden="true"><svg viewBox="0 0 150 150">
    <defs><path id="${uid}-arc" d="M 30 65 A 49 49 0 0 1 116 55"/><filter id="${uid}-rough"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="7" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="0.55"/></filter></defs>
    <g filter="url(#${uid}-rough)"><circle class="stamp-ring outer" cx="70" cy="70" r="52"/><circle class="stamp-ring inner" cx="70" cy="70" r="45"/>
    <path class="stamp-wave" d="M112 49c7-5 12 5 19 0s12 5 19 0"/><path class="stamp-wave" d="M115 59c7-5 12 5 19 0s12 5 19 0"/><path class="stamp-wave" d="M116 69c7-5 12 5 19 0s12 5 19 0"/><path class="stamp-wave" d="M115 79c7-5 12 5 19 0s12 5 19 0"/>
    <rect class="stamp-banner" x="24" y="58" width="95" height="31" rx="5"/><text class="stamp-top"><textPath href="#${uid}-arc" startOffset="50%" text-anchor="middle">${config.top}</textPath></text>
    <text class="stamp-main" x="71" y="80" text-anchor="middle">${config.main}</text><text class="stamp-bottom" x="70" y="109" text-anchor="middle">${config.bottom}</text>
    <circle cx="35" cy="41" r="1" fill="currentColor" opacity=".35"/><circle cx="95" cy="98" r="1.2" fill="currentColor" opacity=".3"/><path d="M43 102l5-1M88 37l4 1M26 76l4-1" stroke="currentColor" opacity=".4"/></g></svg></div>`;
}
function participantsHTML(task) {
  if (!task.participants.length) return `<span class="mini-avatar more">?</span>`;
  const visible = task.participants.slice(0, 3).map((name) => `<span class="mini-avatar" title="${escapeHTML(name)}">${escapeHTML(name.slice(0, 1))}</span>`).join("");
  return visible + (task.participants.length > 3 ? `<span class="mini-avatar more">+${task.participants.length - 3}</span>` : "");
}
function cardActionHTML(task) {
  const name = profiles[currentRole].name;
  const joined = task.participants.includes(name);
  const full = task.participants.length >= task.maxParticipants;
  const excluded = task.excludedMembers.includes(name) || (task.assignedTo && task.assignedTo !== name);
  if (currentRole !== "member") {
    return task.status === "done"
      ? `<button class="card-action danger" data-action="reject" data-id="${escapeHTML(task.id)}">${icon("undo")}打回补充</button>`
      : `<button class="card-action" data-action="detail" data-id="${escapeHTML(task.id)}">查看进展${icon("arrow")}</button>`;
  }
  if (task.status === "done") return `<button class="card-action" data-action="detail" data-id="${escapeHTML(task.id)}">查看 Lab Book${icon("arrow")}</button>`;
  if (joined && task.status === "progress") return `<button class="card-action primary" data-action="checkin" data-id="${escapeHTML(task.id)}">${task.rejectedComment ? "补充并重新定稿" : "完工打卡"}${icon("arrow")}</button><button class="card-detail-button" data-action="cancel" data-id="${escapeHTML(task.id)}" title="退出任务">退出</button>`;
  if (joined) return `<button class="card-action" data-action="cancel" data-id="${escapeHTML(task.id)}">取消报名</button>`;
  if (excluded) return `<button class="card-action" disabled>${task.assignedTo ? `已指定 ${escapeHTML(task.assignedTo)}` : "暂不可参与"}</button>`;
  if (full) return `<button class="card-action" disabled>名额已满</button>`;
  return `<button class="card-action primary" data-action="claim" data-id="${escapeHTML(task.id)}">${icon("plus")}一键报名</button>`;
}
function taskCardHTML(task) {
  const rejected = Boolean(task.rejectedComment && task.status !== "done");
  const milestone = getMilestone(task.milestone);
  const arrive = task.id === lastCompletedId ? "card-arrive" : "";
  return `<article class="task-card ${rejected ? "rejected" : ""} ${arrive}" data-task-card="${escapeHTML(task.id)}">
    ${stampSVG(task)}
    <div class="task-meta"><span class="task-tag">${escapeHTML(task.tag)}</span><span>·</span><span class="task-id">${escapeHTML(milestone.time)}</span></div>
    <h3 class="task-title">${escapeHTML(task.title)}</h3>
    <p class="task-objective">${escapeHTML(task.objective)}</p>
    ${rejected ? `<div class="task-rejection"><strong>负责人反馈：</strong>${escapeHTML(task.rejectedComment)}</div>` : ""}
    <div class="task-details-row"><span>${icon("clock")}${round(task.status === "done" ? task.actualHours : task.presetHours)}h</span><span>${icon("users")}${task.participants.length}/${task.maxParticipants}</span><div class="participant-stack">${participantsHTML(task)}</div></div>
    <div class="task-footer"><div>${cardActionHTML(task)}</div><button class="card-detail-button" data-action="detail" data-id="${escapeHTML(task.id)}" aria-label="查看任务详情">${icon("more")}</button></div>
  </article>`;
}
function emptyColumnHTML(text) {
  return `<div class="empty-column"><div>${icon("flask")}<p>${escapeHTML(text)}</p></div></div>`;
}
function renderBoard() {
  const filtered = state.tasks.filter((task) => currentTag === "全部" || task.tag === currentTag);
  ["open", "progress", "done"].forEach((status) => {
    const tasks = filtered.filter((task) => task.status === status).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    $(`#col-${status}`).innerHTML = tasks.length ? tasks.map(taskCardHTML).join("") : emptyColumnHTML(status === "open" ? "这一组暂时没有待认领任务" : status === "progress" ? "暂无进行中的工作" : "定稿后的 Lab Book 会在这里沉淀");
    $(`#count-${status}`).textContent = tasks.length;
  });
  renderTagFilters();
  renderStats();
  setTimeout(() => { lastCompletedId = null; }, 700);
}
function renderTagFilters() {
  $("#tag-filters").innerHTML = state.tags.map((tag) => {
    const count = tag === "全部" ? state.tasks.length : state.tasks.filter((task) => task.tag === tag).length;
    return `<button class="tag-filter ${currentTag === tag ? "active" : ""}" data-tag="${escapeHTML(tag)}">${escapeHTML(tag)}<span>${count}</span></button>`;
  }).join("");
}
function renderStats() {
  $("#stat-open").textContent = state.tasks.filter((task) => task.status === "open").length;
  $("#stat-active").textContent = state.tasks.filter((task) => task.status === "progress").length;
  $("#stat-done").textContent = state.tasks.filter((task) => task.status === "done" && task.labBook).length;
  const progress = milestoneProgress("m4");
  $("#hero-progress-value").innerHTML = `${progress}<span>%</span>`;
  $("#hero-progress-ring").style.strokeDashoffset = String(408.41 * (1 - progress / 100));
}
function findTask(id) {
  return state.tasks.find((task) => task.id === id);
}
async function saveTask(task, successMessage = "") {
  task.updatedAt = nowISO();
  pendingTaskIds.add(task.id);
  saveLocalState();
  renderAll();
  if (successMessage) showToast(successMessage);
  if (!cloudReady || !supabaseClient) {
    setSyncStatus("", "已保存到本地 · 等待同步");
    return false;
  }
  const snapshot = taskToRow(task);
  const previous = taskWriteChains.get(task.id) || Promise.resolve();
  const write = previous.catch(() => false).then(async () => {
    const { error } = await supabaseClient.from("tasks").upsert(snapshot);
    if (error) throw error;
    if (new Date(findTask(task.id)?.updatedAt).getTime() === new Date(snapshot.updated_at).getTime()) {
      pendingTaskIds.delete(task.id);
      saveLocalState();
      setSyncStatus("online", "云端已同步");
    }
    return true;
  }).catch(() => {
    if (new Date(findTask(task.id)?.updatedAt).getTime() === new Date(snapshot.updated_at).getTime()) {
      setSyncStatus("", "本地保存 · 云端未同步");
      showToast("修改已保存在本地，云端暂时未同步", "error");
    }
    return false;
  });
  taskWriteChains.set(task.id, write);
  const result = await write;
  if (taskWriteChains.get(task.id) === write) taskWriteChains.delete(task.id);
  return result;
}
async function toggleClaim(id, forceCancel = false) {
  if (currentRole !== "member") return;
  const task = findTask(id);
  if (!task) return;
  const name = profiles.member.name;
  const joined = task.participants.includes(name);
  if (joined || forceCancel) {
    task.participants = task.participants.filter((member) => member !== name);
    if (!task.participants.length && task.status !== "done") {
      task.status = "open";
      task.rejectedComment = "";
    }
    await saveTask(task, "已退出任务，报名人数已更新");
    return;
  }
  if (task.excludedMembers.includes(name) || (task.assignedTo && task.assignedTo !== name)) {
    showToast("该任务已限制参与成员", "error");
    return;
  }
  if (task.participants.length >= task.maxParticipants) {
    showToast("这项任务已经满员啦", "error");
    return;
  }
  task.participants.push(name);
  task.status = "progress";
  await saveTask(task, "报名成功，这项任务已加入你的进行中");
}
function openTaskDetail(id) {
  const task = findTask(id);
  if (!task) return;
  $("#detail-eyebrow").textContent = `${task.id} · ${getMilestone(task.milestone).short}`;
  $("#detail-title").textContent = task.title;
  $("#detail-objective").textContent = task.objective;
  $("#detail-body").innerHTML = `<div class="detail-grid"><div><small>当前状态</small><strong>${task.status === "open" ? "待认领" : task.status === "done" ? "已定稿入库" : task.rejectedComment ? "待补充" : "进行中"}</strong></div><div><small>负责人</small><strong>${escapeHTML(task.owner)}</strong></div><div><small>实际 / 预设工时</small><strong>${round(task.actualHours)} / ${round(task.presetHours)} h</strong></div></div>
    ${task.rejectedComment ? `<div class="task-rejection"><strong>打回意见：</strong>${escapeHTML(task.rejectedComment)}</div>` : ""}
    <h3 class="detail-section-title">任务 Protocol</h3><div class="detail-protocol">${escapeHTML(task.protocol || "负责人尚未补充 Protocol")}</div>
    ${task.labBook ? `<h3 class="detail-section-title">Lab Book · 第 ${task.version} 版</h3><div class="detail-protocol">${formatRichText(task.labBook)}</div>${task.resultImageUrl ? `<img class="entry-image" src="${escapeHTML(task.resultImageUrl)}" alt="实验结果">` : ""}` : ""}`;
  $("#detail-updated").textContent = `最近更新 ${formatDate(task.updatedAt, true)}`;
  openModal("modal-detail");
}
function formatRichText(text) {
  return escapeHTML(text).replace(/【([^】]+)】/g, "<strong>【$1】</strong>").replace(/\[⏱️ AI 提取工时变更说明\]/g, "<mark>[⏱️ AI 提取工时变更说明]</mark>");
}
function populateTaskSelects() {
  $("#new-task-milestone").innerHTML = milestones.map((item) => `<option value="${item.id}" ${item.id === "m4" ? "selected" : ""}>${item.time} · ${item.title}</option>`).join("");
  $("#new-task-tag").innerHTML = state.tags.filter((tag) => tag !== "全部").map((tag) => `<option value="${escapeHTML(tag)}">${escapeHTML(tag)}</option>`).join("");
}
function openNewTaskModal() {
  if (currentRole === "member") return;
  $("#modal-task form")?.reset();
  ["new-task-idea", "new-task-title", "new-task-objective", "new-task-protocol", "task-ai-draft"].forEach((id) => { $(`#${id}`).value = ""; });
  $("#new-task-hours").value = 4;
  $("#new-task-difficulty").value = 1;
  $("#new-task-max").value = 2;
  $("#new-task-assigned").value = "";
  $$("#excluded-members input").forEach((input) => { input.checked = false; });
  $("#new-task-details").classList.add("hidden");
  $("#task-ai-panel").classList.add("hidden");
  populateTaskSelects();
  openModal("modal-task");
}
function createStreamWriter(onUpdate) {
  let output = "";
  let queue = "";
  let timer = null;
  let generation = 0;
  function tick() {
    timer = null;
    if (!queue) return;
    const amount = Math.max(1, Math.min(7, Math.ceil(queue.length / 90)));
    const next = queue.slice(0, amount);
    queue = queue.slice(amount);
    output += next;
    onUpdate(output);
    timer = setTimeout(tick, 16);
  }
  return {
    push(text) {
      queue += text || "";
      if (!timer) tick();
    },
    async finish() {
      while (queue || timer) await delay(20);
      onUpdate(output);
      return output;
    },
    reset() {
      generation += 1;
      clearTimeout(timer);
      timer = null;
      queue = "";
      output = "";
      onUpdate("");
    },
    get value() { return output; },
    get generation() { return generation; }
  };
}
function getAIConfig() {
  try {
    return { ...DEFAULT_AI, ...JSON.parse(localStorage.getItem(AI_STORAGE_KEY) || "{}") };
  } catch {
    return { ...DEFAULT_AI };
  }
}
async function requestAI(messages, writer) {
  const config = getAIConfig();
  if (!config.key || !config.url || !config.model) throw new Error("AI configuration is incomplete");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);
  try {
    const response = await fetch(config.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.key}` },
      body: JSON.stringify({ model: config.model, messages, temperature: 0.35, max_tokens: 1800, stream: true }),
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`AI request failed: ${response.status}`);
    if (!response.body) {
      const data = await response.json();
      const text = data.choices?.[0]?.message?.content;
      if (!text) throw new Error("Empty AI response");
      writer.push(text);
      return;
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let received = false;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const payload = trimmed.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        try {
          const data = JSON.parse(payload);
          const token = data.choices?.[0]?.delta?.content || data.choices?.[0]?.message?.content || "";
          if (token) {
            received = true;
            writer.push(token);
          }
        } catch {}
      }
    }
    buffer += decoder.decode();
    if (buffer.includes("data:") && !buffer.includes("[DONE]")) {
      try {
        const data = JSON.parse(buffer.slice(buffer.indexOf("data:") + 5).trim());
        const token = data.choices?.[0]?.delta?.content || "";
        if (token) { received = true; writer.push(token); }
      } catch {}
    }
    if (!received) throw new Error("AI returned no content");
  } finally {
    clearTimeout(timeout);
  }
}
async function runAIWithFallback(messages, writer, fallbackText) {
  try {
    await requestAI(messages, writer);
    const text = await writer.finish();
    return { text, mode: "cloud" };
  } catch {
    writer.reset();
    writer.push(fallbackText());
    const text = await writer.finish();
    return { text, mode: "offline" };
  }
}
function offlineTaskDraft() {
  const idea = $("#new-task-idea").value.trim();
  const milestone = getMilestone($("#new-task-milestone").value);
  return `【任务标题】\n${idea.replace(/[。！？]$/, "")}\n\n【核心科学目的】\n围绕“${milestone.title}”阶段的${milestone.goals[0]}目标，获得可追溯的实验或工作证据，并将结果反哺至 X-BAT 下一轮方案优化。\n\n【建议工时】\n4\n\n【难度系数】\n1.2\n\n【实验 Protocol】\n1. 明确本次工作的输入、对照与预期交付物，复核关联目标“${milestone.goals[0]}”。\n2. 按团队现行 SOP 开展工作，统一命名并保留原始文件，不在草案中虚构具体试剂参数。\n3. 同步记录正常结果、异常现象、重复操作和偏离方案的原因。\n4. 整理原始数据、代表性结果与样本或文件存放位置。\n5. 提交前由负责人检查关键参数、对照完整性和下一步建议。`;
}
function extractDraftSection(text, label) {
  const labels = ["任务标题", "核心科学目的", "建议工时", "难度系数", "实验 Protocol"];
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`【\\s*${escaped}\\s*】\\s*([\\s\\S]*?)(?=\\s*【\\s*(?:${labels.join("|")})\\s*】|$)`, "i");
  return text.match(regex)?.[1]?.trim() || "";
}
function fillTaskDraft(text) {
  const idea = $("#new-task-idea").value.trim();
  const milestone = getMilestone($("#new-task-milestone").value);
  const title = extractDraftSection(text, "任务标题");
  const objective = extractDraftSection(text, "核心科学目的");
  const protocol = extractDraftSection(text, "实验 Protocol");
  const hours = parseFloat(extractDraftSection(text, "建议工时"));
  const difficulty = parseFloat(extractDraftSection(text, "难度系数"));
  $("#new-task-title").value = title || idea;
  $("#new-task-objective").value = objective || `服务${milestone.title}，形成可追溯的结果与下一步依据。`;
  $("#new-task-protocol").value = protocol || text;
  $("#new-task-hours").value = Number.isFinite(hours) ? clamp(hours, 0.5, 12) : 4;
  $("#new-task-difficulty").value = Number.isFinite(difficulty) ? clamp(difficulty, 0.5, 3) : 1.2;
  $("#new-task-details").classList.remove("hidden");
}
async function generateTaskProtocol() {
  if (taskGenerating) return;
  const idea = $("#new-task-idea").value.trim();
  if (!idea) {
    showToast("先用一句话描述你想安排的任务", "error");
    $("#new-task-idea").focus();
    return;
  }
  taskGenerating = true;
  const button = $("#generate-protocol");
  button.disabled = true;
  button.querySelector("span").textContent = "AI 正在生成…";
  $("#task-ai-panel").classList.remove("hidden");
  $("#task-ai-status").textContent = "AI 正在组织任务草案";
  $("#task-ai-model").textContent = "SiliconFlow · Qwen";
  $(".ai-pulse", $("#task-ai-panel")).classList.add("active");
  const milestone = getMilestone($("#new-task-milestone").value);
  const writer = createStreamWriter((text) => {
    $("#task-ai-draft").value = text;
    $("#task-ai-draft").scrollTop = $("#task-ai-draft").scrollHeight;
  });
  const messages = [
    { role: "system", content: "你是 iZJU-China 科研协作平台的任务设计助手。基于用户提供的任务想法与项目节点，输出清晰、可审核的中文任务草案。严格使用【任务标题】【核心科学目的】【建议工时】【难度系数】【实验 Protocol】五个字段。建议工时仅输出数字，难度系数在0.5到3之间。不得编造文献、实验结果或未经提供的精确参数；具体试剂浓度与生物安全条件应提示以团队SOP和负责人审核为准。Protocol写4到6条通用且可执行的工作步骤。" },
    { role: "user", content: `项目：X-BAT，以工程化长双歧杆菌靶向胰腺癌，研究Gal8异噬激活、抗原呈递与生物安全。关联节点：${milestone.title}。节点目标：${milestone.goals.join("、")}。任务想法：${idea}。` }
  ];
  const result = await runAIWithFallback(messages, writer, offlineTaskDraft);
  fillTaskDraft(result.text);
  $("#task-ai-status").textContent = result.mode === "cloud" ? "任务草案已生成，请在下方审核" : "云端暂不可用，已生成离线草案";
  $("#task-ai-model").textContent = result.mode === "cloud" ? "SiliconFlow · 已完成" : "离线合成引擎";
  $(".ai-pulse", $("#task-ai-panel")).classList.remove("active");
  button.disabled = false;
  button.querySelector("span").textContent = "重新生成任务草案";
  taskGenerating = false;
  if (result.mode === "offline") showToast("AI 连接失败，已无缝切换离线草案", "error");
}
async function publishTask() {
  const detailsHidden = $("#new-task-details").classList.contains("hidden");
  if (detailsHidden) {
    $("#new-task-details").classList.remove("hidden");
    showToast("请完善任务标题、科学目的与 Protocol", "error");
    return;
  }
  const title = $("#new-task-title").value.trim();
  const objective = $("#new-task-objective").value.trim();
  const protocol = $("#new-task-protocol").value.trim();
  if (!title || !objective || !protocol) {
    showToast("任务标题、核心科学目的和 Protocol 不能为空", "error");
    return;
  }
  const task = normalizeTask({
    id: `XBT-${Date.now().toString(36).toUpperCase()}`,
    title, objective, protocol,
    milestone: $("#new-task-milestone").value,
    tag: $("#new-task-tag").value,
    presetHours: clamp($("#new-task-hours").value, 0.5, 12),
    actualHours: clamp($("#new-task-hours").value, 0.5, 12),
    difficulty: clamp($("#new-task-difficulty").value, 0.5, 3),
    maxParticipants: Math.round(clamp($("#new-task-max").value, 1, 8)),
    owner: profiles[currentRole].name,
    assignedTo: $("#new-task-assigned").value,
    excludedMembers: $$("#excluded-members input:checked").map((input) => input.value),
    status: "open", participants: [], createdAt: nowISO(), updatedAt: nowISO()
  });
  state.tasks.unshift(task);
  closeModal("modal-task");
  switchView("board");
  currentTag = "全部";
  await saveTask(task, "任务已发布到今日看板");
}
function clearImagePreview() {
  activeImageFile = null;
  activeImageRemoved = true;
  $("#result-image").value = "";
  $("#image-preview").classList.add("hidden");
  $("#image-preview").removeAttribute("src");
  $("#upload-placeholder").classList.remove("hidden");
  $("#remove-image").classList.add("hidden");
  if (activePreviewUrl) URL.revokeObjectURL(activePreviewUrl);
  activePreviewUrl = "";
}
function showImagePreview(src, isObjectUrl = false) {
  if (activePreviewUrl && activePreviewUrl !== src) URL.revokeObjectURL(activePreviewUrl);
  activePreviewUrl = isObjectUrl ? src : "";
  $("#image-preview").src = src;
  $("#image-preview").classList.remove("hidden");
  $("#upload-placeholder").classList.add("hidden");
  $("#remove-image").classList.remove("hidden");
}
function openCheckin(id) {
  const task = findTask(id);
  if (!task) return;
  if (currentRole !== "member" || !task.participants.includes(profiles.member.name)) {
    showToast("请先以参与者身份认领这项任务", "error");
    return;
  }
  activeTaskId = id;
  activeImageFile = null;
  activeImageRemoved = false;
  $("#checkin-title").textContent = task.title;
  $("#checkin-objective").textContent = task.objective;
  $("#checkin-protocol").textContent = task.protocol;
  $("#checkin-protocol").classList.add("hidden");
  $("#toggle-protocol").classList.remove("open");
  $("#checkin-raw").value = task.rawNotes || "";
  $("#checkin-preset").textContent = round(task.presetHours);
  $("#checkin-hours").value = task.actualHours || task.presetHours;
  updateHoursLabel(task.actualHours || task.presetHours);
  $("#labbook-editor-wrap").classList.toggle("hidden", !task.labBook);
  $("#labbook-editor").innerText = task.labBook || "";
  if (task.labBook) highlightEditor();
  $("#confirm-labbook").disabled = !task.labBook;
  $("#labbook-ai-status").textContent = task.labBook ? "已载入上次记录，可修改后重新定稿" : "AI 正在整理实验记录";
  $("#labbook-ai-model").textContent = `第 ${task.version} 版`;
  clearImagePreview();
  activeImageRemoved = false;
  if (task.resultImageUrl) showImagePreview(task.resultImageUrl);
  openModal("modal-checkin");
}
function updateHoursLabel(value) {
  $("#checkin-hours-value").innerHTML = `${Number(value).toFixed(1)} <small>h</small>`;
}
function animateHours(target) {
  const slider = $("#checkin-hours");
  const start = Number(slider.value);
  const startTime = performance.now();
  function frame(now) {
    const progress = Math.min(1, (now - startTime) / 850);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round((start + (target - start) * eased) * 2) / 2;
    slider.value = value;
    updateHoursLabel(value);
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
function showWaveform(label) {
  $("#voice-waveform").classList.remove("hidden");
  $("#waveform-label").textContent = label;
}
function hideWaveform() {
  $("#voice-waveform").classList.add("hidden");
}
async function simulateVoice() {
  if (recognizing) {
    showToast("请先停止当前语音识别", "error");
    return;
  }
  const button = $("#demo-voice");
  button.disabled = true;
  showWaveform("正在转写：实验结果与超时吐槽…");
  await delay(1200);
  $("#checkin-raw").value = "今天按任务 Protocol 完成了主要操作，1、2 号样本结果比较清晰，3 号样本中途仪器报错，排查后重新做了一次。实际用了 6.5 小时，比预设多 2.5 小时。原始结果已存到团队文件夹，剩余样本放在 -80°C 冰箱 A2 盒。";
  animateHours(6.5);
  hideWaveform();
  button.disabled = false;
  showToast("演示记录已填入，工时同步调整为 6.5h");
}
function stopRecognition() {
  if (recognition && recognizing) recognition.stop();
  recognizing = false;
  $("#voice-button").querySelector("span").textContent = "开始语音输入";
  hideWaveform();
}
function startRecognition() {
  if (recognizing) {
    stopRecognition();
    return;
  }
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    showToast("当前浏览器不支持语音识别，已改用演示转写", "error");
    simulateVoice();
    return;
  }
  try {
    recognition = new SpeechRecognition();
    recognition.lang = "zh-CN";
    recognition.continuous = true;
    recognition.interimResults = true;
    const initialText = $("#checkin-raw").value.trim();
    recognition.onstart = () => {
      recognizing = true;
      $("#voice-button").querySelector("span").textContent = "停止并完成转写";
      showWaveform("正在聆听，再次点击按钮结束");
    };
    recognition.onresult = (event) => {
      let finalText = "";
      let interim = "";
      for (let index = 0; index < event.results.length; index += 1) {
        const transcript = event.results[index][0].transcript;
        if (event.results[index].isFinal) finalText += transcript;
        else interim += transcript;
      }
      $("#checkin-raw").value = [initialText, finalText, interim].filter(Boolean).join(initialText ? "，" : "");
    };
    recognition.onerror = (event) => {
      if (event.error !== "aborted" && event.error !== "no-speech") showToast("语音识别暂不可用，请直接输入文字", "error");
      stopRecognition();
    };
    recognition.onend = () => {
      recognizing = false;
      $("#voice-button").querySelector("span").textContent = "开始语音输入";
      hideWaveform();
    };
    recognition.start();
  } catch {
    showToast("无法启动麦克风，请检查浏览器权限", "error");
    stopRecognition();
  }
}
function buildOvertimeNote(task, hours) {
  const difference = round(hours - task.presetHours);
  return difference > 0 ? `实际工时 ${hours}h，较预设增加 ${difference}h。结合随手记录，额外时间主要用于异常排查、重复操作或结果整理；请成员确认是否符合实际情况。` : difference < 0 ? `实际工时 ${hours}h，较预设减少 ${Math.abs(difference)}h，可能来自流程优化或部分工作并行，请成员确认。` : `实际工时与负责人预设的 ${task.presetHours}h 一致，无额外工时变更。`;
}
function ensureLabBookFormat(text, task, hours) {
  let normalized = text.trim().replace(/^```(?:markdown|text)?\s*/i, "").replace(/\s*```$/, "");
  ["【实验目的】", "【核心操作】", "【结果与异常分析】", "【样本存放位置】"].forEach((section) => {
    if (!normalized.includes(section)) normalized += `\n\n${section}\n待成员补充。`;
  });
  if (!normalized.includes("[⏱️ AI 提取工时变更说明]")) normalized += `\n\n[⏱️ AI 提取工时变更说明] ${buildOvertimeNote(task, hours)}`;
  return normalized;
}
function offlineLabBook() {
  const task = findTask(activeTaskId);
  const raw = $("#checkin-raw").value.trim();
  const hours = Number($("#checkin-hours").value);
  return labText(task.objective, `依据负责人发布的任务 Protocol 完成本次工作，并保留原始数据与过程记录。\n成员原始记录：${raw}`, `成员反馈：${raw}\n以上内容为对原始记录的整理，不额外虚构定量结果。建议在定稿前核对代表性图片、对照完整性与异常描述。`, "请根据原始记录核对样本、原始数据与文件的存放位置；若上文已提及位置，则以成员确认信息为准。", buildOvertimeNote(task, hours));
}
function setEditorPlainText(text) {
  const editor = $("#labbook-editor");
  editor.textContent = text;
  editor.scrollTop = editor.scrollHeight;
}
function highlightEditor() {
  const editor = $("#labbook-editor");
  const text = editor.innerText;
  const marker = "[⏱️ AI 提取工时变更说明]";
  const index = text.indexOf(marker);
  editor.replaceChildren();
  if (index < 0) {
    editor.textContent = text;
    return;
  }
  const before = text.slice(0, index).replace(/\s+$/, "");
  editor.appendChild(document.createTextNode(before));
  const mark = document.createElement("mark");
  mark.textContent = text.slice(index).trim();
  editor.appendChild(mark);
}
async function generateLabBook() {
  if (labGenerating) return;
  const raw = $("#checkin-raw").value.trim();
  if (!raw) {
    showToast("先说一句实验结果，或使用演示语音填入记录", "error");
    $("#checkin-raw").focus();
    return;
  }
  labGenerating = true;
  const task = findTask(activeTaskId);
  const button = $("#generate-labbook");
  button.disabled = true;
  button.querySelector("span").textContent = "AI 正在流式生成…";
  $("#labbook-editor-wrap").classList.remove("hidden");
  $("#labbook-editor").setAttribute("contenteditable", "false");
  $("#labbook-ai-status").textContent = "AI 正在整理实验记录";
  $("#labbook-ai-model").textContent = "SiliconFlow · Qwen";
  $("#confirm-labbook").disabled = true;
  const writer = createStreamWriter(setEditorPlainText);
  const hours = Number($("#checkin-hours").value);
  const messages = [
    { role: "system", content: "你是科研团队的 Lab Book 整理助手。只能根据任务说明和成员原始记录整理，不得编造实验数值、结果、文献或样本位置。输出中文纯文本，严格包含【实验目的】【核心操作】【结果与异常分析】【样本存放位置】四节，最后另起一段以[⏱️ AI 提取工时变更说明]开头解释实际工时与预设工时的差异。信息不足时明确写“待成员补充”，不要使用Markdown代码块。语言专业、简洁、真实。" },
    { role: "user", content: `任务标题：${task.title}\n核心科学目的：${task.objective}\n负责人 Protocol：${task.protocol}\n预设工时：${task.presetHours}h\n实际工时：${hours}h\n成员原始记录：${raw}\n${activeImageFile ? "成员另附一张结果图片；图片仅作为证据保存，不要声称已读取图片内容。" : ""}` }
  ];
  const result = await runAIWithFallback(messages, writer, offlineLabBook);
  const normalizedText = ensureLabBookFormat(result.text, task, hours);
  setEditorPlainText(normalizedText);
  highlightEditor();
  $("#labbook-editor").setAttribute("contenteditable", "true");
  $("#labbook-ai-status").textContent = result.mode === "cloud" ? "初版 Lab Book 已生成，请核对后定稿" : "云端暂不可用，已用离线引擎整理";
  $("#labbook-ai-model").textContent = result.mode === "cloud" ? "SiliconFlow · 已完成" : "离线合成引擎";
  $("#confirm-labbook").disabled = false;
  button.disabled = false;
  button.querySelector("span").textContent = "根据当前记录重新生成";
  labGenerating = false;
  if (result.mode === "offline") showToast("AI 连接失败，已无缝切换离线合成", "error");
}
async function uploadResultImage(task) {
  if (!activeImageFile) return activeImageRemoved ? "" : task.resultImageUrl;
  if (!cloudReady || !supabaseClient) {
    showToast("云端未连接，图片暂不持久化，文字记录仍会保存", "error");
    return task.resultImageUrl;
  }
  const extension = activeImageFile.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${task.id}/${Date.now()}.${extension}`;
  const { error } = await supabaseClient.storage.from("lab-results").upload(path, activeImageFile, { contentType: activeImageFile.type, upsert: false });
  if (error) throw error;
  return supabaseClient.storage.from("lab-results").getPublicUrl(path).data.publicUrl;
}
function animateCardToDone(id, sourceRect) {
  requestAnimationFrame(() => {
    const target = $(`[data-task-card="${CSS.escape(id)}"]`);
    if (!target || !sourceRect) return;
    const targetRect = target.getBoundingClientRect();
    const source = document.createElement("div");
    source.className = "flying-card";
    source.style.left = `${sourceRect.left}px`;
    source.style.top = `${sourceRect.top}px`;
    source.style.width = `${sourceRect.width}px`;
    source.style.height = `${sourceRect.height}px`;
    source.innerHTML = `<div class="task-card" style="height:100%;background:white;border-radius:17px;box-shadow:0 20px 50px rgba(20,40,35,.18)"></div>`;
    document.body.appendChild(source);
    const dx = targetRect.left - sourceRect.left;
    const dy = targetRect.top - sourceRect.top;
    const scale = targetRect.width / sourceRect.width;
    source.animate([
      { transform: "translate(0,0) scale(1)", opacity: 0.85 },
      { transform: `translate(${dx * 0.55}px,${dy * 0.55 - 22}px) scale(${1 + (scale - 1) * 0.55})`, opacity: 0.55, offset: 0.55 },
      { transform: `translate(${dx}px,${dy}px) scale(${scale})`, opacity: 0 }
    ], { duration: 650, easing: "cubic-bezier(.22,1,.36,1)" }).onfinish = () => source.remove();
  });
}
async function confirmLabBook() {
  const task = findTask(activeTaskId);
  const content = $("#labbook-editor").innerText.trim();
  if (!task || !content) {
    showToast("请先生成并确认 Lab Book 内容", "error");
    return;
  }
  const button = $("#confirm-labbook");
  button.disabled = true;
  button.innerHTML = `${icon("refresh")}正在保存记录…`;
  const sourceCard = $(`[data-task-card="${CSS.escape(task.id)}"]`);
  const sourceRect = sourceCard?.getBoundingClientRect();
  let imageUrl = task.resultImageUrl;
  try {
    imageUrl = await uploadResultImage(task);
  } catch {
    showToast("图片上传失败，已继续保存文字记录", "error");
  }
  task.labBook = content;
  task.rawNotes = $("#checkin-raw").value.trim();
  task.actualHours = Number($("#checkin-hours").value);
  task.overtimeReason = content.includes("[⏱️ AI 提取工时变更说明]") ? content.split("[⏱️ AI 提取工时变更说明]").pop().trim() : "";
  task.resultImageUrl = imageUrl;
  task.status = "done";
  task.rejectedComment = "";
  task.version += 1;
  lastCompletedId = task.id;
  closeModal("modal-checkin");
  switchView("board");
  await saveTask(task, "Lab Book 已定稿入库");
  animateCardToDone(task.id, sourceRect);
  button.disabled = false;
  button.innerHTML = `${icon("check")}确认定稿并打卡下班`;
  setTimeout(() => openCelebration(), 420);
}
function openRejectModal(id) {
  if (currentRole === "member") return;
  activeRejectId = id;
  $("#reject-comment").value = "";
  openModal("modal-reject");
}
async function confirmReject() {
  const task = findTask(activeRejectId);
  const comment = $("#reject-comment").value.trim();
  if (!task || !comment) {
    showToast("请写明需要补充的具体内容", "error");
    return;
  }
  task.status = "progress";
  task.rejectedComment = comment;
  closeModal("modal-reject");
  await saveTask(task, "已打回补充，对应进度与贡献分暂时撤回");
}
function openTagModal() {
  if (currentRole === "member") return;
  $("#new-tag-name").value = "";
  openModal("modal-tag");
}
async function createTag() {
  const name = $("#new-tag-name").value.trim();
  if (!name) {
    showToast("请输入标签名称", "error");
    return;
  }
  if (state.tags.includes(name)) {
    showToast("这个标签已经存在", "error");
    return;
  }
  state.tags.push(name);
  saveLocalState();
  renderTagFilters();
  closeModal("modal-tag");
  showToast("新分组已创建");
  if (cloudReady && supabaseClient) {
    try {
      const { error } = await supabaseClient.from("custom_tags").insert({ name, created_by: profiles[currentRole].name });
      if (error) throw error;
    } catch {
      showToast("标签已保存在本地，云端暂未同步", "error");
    }
  }
}
function renderMilestones() {
  $("#milestone-track").innerHTML = milestones.map((item, index) => {
    const progress = milestoneProgress(item.id);
    return `<button class="milestone-node ${progress === 100 ? "complete" : item.id === "m4" ? "current" : ""} ${currentMilestone === item.id ? "active" : ""}" data-milestone="${item.id}"><span class="node-dot">${progress === 100 ? icon("check") : String(index + 1).padStart(2, "0")}</span><time>${item.time}</time><h3>${item.title}</h3><div class="node-progress"><i style="width:${progress}%"></i></div><small>${progress}% · ${item.goals.length} 项目标</small></button>`;
  }).join("");
  const selected = currentMilestone === "all" ? getMilestone("m4") : getMilestone(currentMilestone);
  $("#milestone-detail").innerHTML = `<div class="milestone-detail-inner"><span class="milestone-detail-icon">${icon("target")}</span><div><h3>${currentMilestone === "all" ? "当前攻坚：" : ""}${selected.title}</h3><p>${selected.desc}</p><div class="goal-chips">${selected.goals.map((goal) => `<span>${escapeHTML(goal)}</span>`).join("")}</div></div></div>`;
}
function renderLabBookRoleFilter() {
  const container = $("#labbook-role-filter");
  if (currentRole === "admin") {
    container.innerHTML = `<div class="role-filter-control"><select id="admin-member-filter" aria-label="查看指定成员成果"><option value="all">查看全部成员成果</option>${Object.keys(baseContributions).map((name) => `<option value="${name}" ${adminMember === name ? "selected" : ""}>${name} · ${memberGroups[name]}</option>`).join("")}</select></div>`;
  } else {
    const text = currentRole === "member" ? "只看我的历史成果" : "只看我负责的成果";
    container.innerHTML = `<div class="role-filter-control"><button id="toggle-mine" class="${onlyMine ? "active" : ""}">${icon("users")}${text}</button></div>`;
  }
}
function filteredLabBooks() {
  const query = $("#labbook-search").value.trim().toLowerCase();
  const name = profiles[currentRole].name;
  return state.tasks.filter((task) => {
    if (!task.labBook) return false;
    if (currentMilestone !== "all" && task.milestone !== currentMilestone) return false;
    if (currentRole === "member" && onlyMine && !task.participants.includes(name)) return false;
    if (currentRole === "leader" && onlyMine && task.owner !== name) return false;
    if (currentRole === "admin" && adminMember !== "all" && !task.participants.includes(adminMember) && task.owner !== adminMember) return false;
    const haystack = `${task.title} ${task.tag} ${task.objective} ${task.labBook} ${task.owner} ${task.participants.join(" ")}`.toLowerCase();
    return !query || haystack.includes(query);
  }).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}
function labBookEntryHTML(task) {
  const mine = currentRole === "member" && task.participants.includes(profiles.member.name) || currentRole === "leader" && task.owner === profiles.leader.name;
  const rejected = Boolean(task.rejectedComment);
  return `<article class="labbook-entry ${mine ? "mine" : ""} ${rejected ? "rejected-entry" : ""}"><div class="entry-top"><div class="entry-author"><span class="mini-avatar">${escapeHTML((task.participants[0] || task.owner).slice(0, 1))}</span><div><strong>${escapeHTML(task.participants.join("、") || task.owner)}</strong><small>${escapeHTML(memberGroups[task.participants[0]] || task.tag)}</small></div></div><span class="entry-status ${rejected ? "rejected" : ""}">${rejected ? "待补充" : "已定稿"}${mine ? " · 与我相关" : ""}</span></div><h3>${escapeHTML(task.title)}</h3><p>${escapeHTML(task.objective)}</p><div class="entry-tags"><span>${escapeHTML(task.tag)}</span><span>v${task.version}</span><time>${formatDate(task.updatedAt)}</time></div><details><summary>展开完整 Lab Book</summary><div class="entry-content">${formatRichText(task.labBook)}</div>${task.resultImageUrl ? `<img class="entry-image" src="${escapeHTML(task.resultImageUrl)}" alt="实验结果附件" loading="lazy">` : ""}${rejected ? `<div class="task-rejection"><strong>负责人反馈：</strong>${escapeHTML(task.rejectedComment)}</div>` : ""}</details></article>`;
}
function renderLabBooks() {
  if (!$("#labbook-list")) return;
  const books = filteredLabBooks();
  const totalHours = books.reduce((sum, task) => sum + task.actualHours, 0);
  $("#labbook-summary").innerHTML = `<span>找到 <strong>${books.length}</strong> 篇记录 · 累计 ${round(totalHours)} 小时</span><span>${currentMilestone === "all" ? "全部赛季阶段" : getMilestone(currentMilestone).title}</span>`;
  $("#labbook-list").innerHTML = books.length ? books.map(labBookEntryHTML).join("") : `<div class="empty-state">${icon("book")}<h3>没有找到匹配的 Lab Book</h3><p>试试清空关键词、切换阶段或调整成员筛选。</p></div>`;
}
function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function exportMarkdown() {
  const books = state.tasks.filter((task) => task.labBook && task.status === "done").sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt));
  if (!books.length) {
    showToast("当前还没有可导出的定稿记录", "error");
    return;
  }
  const content = ["---", "title: iZJU-China 2027 Lab Book", "project: X-BAT", "generated_by: iZJU-China CoLab", "---", "", "# iZJU-China 2027 · X-BAT Lab Book", "", "> 由 CoLab 定稿记录导出。AI 辅助内容均已经成员人工确认。", "", ...books.flatMap((task) => [`## ${task.title}`, "", `- **记录编号**：${task.id}`, `- **赛季节点**：${getMilestone(task.milestone).time} ${getMilestone(task.milestone).title}`, `- **分组**：${task.tag}`, `- **参与成员**：${task.participants.join("、")}`, `- **负责人**：${task.owner}`, `- **实际工时**：${task.actualHours} h`, `- **定稿版本**：v${task.version}`, `- **更新时间**：${formatDate(task.updatedAt, true)}`, "", "### 核心科学目的", "", task.objective, "", "### 任务 Protocol", "", task.protocol, "", "### Lab Book", "", task.labBook, "", task.resultImageUrl ? `![实验结果](${task.resultImageUrl})` : "", "", "---", ""])].join("\n");
  downloadFile(content, "iZJU-2027-LabBook.md", "text/markdown;charset=utf-8");
  showToast(`已导出 ${books.length} 篇定稿 Lab Book`);
}
function contributionRows() {
  return Object.entries(baseContributions).map(([name, base]) => {
    const row = { name, group: memberGroups[name], ...base };
    state.tasks.forEach((task) => {
      if (!task.participants.includes(name)) return;
      row.tasks += 1;
      if (task.status === "done" && task.labBook) {
        row.hours += Number(task.actualHours);
        row.books += 1;
        row.score += Number(task.actualHours) * Number(task.difficulty) + 10;
      }
    });
    row.hours = round(row.hours);
    row.score = round(row.score);
    return row;
  }).sort((a, b) => b.score - a.score);
}
function seededRandom(seed) {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => (value = value * 16807 % 2147483647) / 2147483647;
}
function renderHeatmap() {
  const random = seededRandom(20270714);
  const end = new Date("2027-07-14T12:00:00+08:00");
  const start = new Date(end);
  start.setDate(start.getDate() - 181);
  const activity = {};
  state.tasks.forEach((task) => {
    if (task.status !== "done" || !task.labBook) return;
    const key = new Date(task.updatedAt).toISOString().slice(0, 10);
    activity[key] = (activity[key] || 0) + Number(task.actualHours);
  });
  const cells = [];
  for (let index = 0; index < 182; index += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const isWeekend = [0, 6].includes(date.getDay());
    let hours = activity[key] || 0;
    if (!hours && random() > (isWeekend ? 0.76 : 0.34)) hours = Math.round(random() * 55) / 10;
    const level = hours === 0 ? 0 : hours < 1.5 ? 1 : hours < 3 ? 2 : hours < 5 ? 3 : 4;
    cells.push(`<span class="heat-cell" data-level="${level}" data-date="${key}" data-hours="${round(hours)}"></span>`);
  }
  $("#heatmap-grid").innerHTML = cells.join("");
  const months = ["2月", "3月", "4月", "5月", "6月", "7月"];
  $("#heatmap-months").innerHTML = months.map((month, index) => `<span style="grid-column:${index * 4 + 1} / span 4">${month}</span>`).join("");
}
function renderLeaderboard() {
  const rows = contributionRows();
  $("#leaderboard-body").innerHTML = rows.map((row, index) => `<tr data-member="${row.name}" class="${selectedEvidence === row.name ? "selected" : ""}"><td><span class="rank-number">${index + 1}</span></td><td><div class="member-cell"><span class="mini-avatar">${row.name.slice(0, 1)}</span><div><strong>${row.name}</strong><small>${row.group}</small></div></div></td><td>${row.hours} h</td><td>${row.books} 篇</td><td class="score-cell">${row.score}</td><td>${icon("chevron")}</td></tr>`).join("");
  renderEvidence(selectedEvidence);
}
function renderEvidence(name) {
  selectedEvidence = name;
  const row = contributionRows().find((item) => item.name === name) || contributionRows()[0];
  const current = state.tasks.filter((task) => task.participants.includes(name) && task.labBook).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  const staticItems = (historicEvidence[name] || []).map((title, index) => `<div class="evidence-item"><strong>${title}</strong><p>历史定稿记录 · 已核验</p><small>2027.0${index + 4} · 静态演示档案</small></div>`).join("");
  const currentItems = current.map((task) => `<div class="evidence-item ${task.rejectedComment ? "rejected" : ""}"><strong>${escapeHTML(task.title)}</strong><p>${task.rejectedComment ? "待补充 · 暂不计分" : `${task.actualHours}h × ${task.difficulty} + 10 定稿分`}</p><small>${formatDate(task.updatedAt)} · v${task.version}</small></div>`).join("");
  $("#evidence-panel").innerHTML = `<div class="evidence-person"><span class="mini-avatar">${name.slice(0, 1)}</span><div><strong>${name}</strong><small>${row.group} · ${row.hours}h · ${row.score} 分</small></div></div><div class="evidence-timeline">${currentItems}${staticItems || "<p class='footer-hint'>暂无更多历史记录</p>"}</div>`;
}
function renderAnalytics() {
  if (currentRole !== "admin") return;
  renderHeatmap();
  renderLeaderboard();
}
function exportCSV() {
  const rows = contributionRows();
  const quote = (value) => `"${String(value).replace(/"/g, '""')}"`;
  const csv = [["排名", "成员", "组别", "累计有效工时(h)", "参与任务", "定稿LabBook", "量化贡献分"], ...rows.map((row, index) => [index + 1, row.name, row.group, row.hours, row.tasks, row.books, row.score])].map((row) => row.map(quote).join(",")).join("\r\n");
  downloadFile(`\uFEFF${csv}`, "iZJU-2027-贡献度量化明细.csv", "text/csv;charset=utf-8");
  showToast("评优考核 CSV 已导出");
}
function renderAll() {
  renderBoard();
  renderMilestones();
  renderLabBookRoleFilter();
  renderLabBooks();
  renderAnalytics();
}
async function flushPendingTasks() {
  for (const id of [...pendingTaskIds]) {
    const task = findTask(id);
    if (!task) {
      pendingTaskIds.delete(id);
      continue;
    }
    const { error } = await supabaseClient.from("tasks").upsert(taskToRow(task));
    if (error) throw error;
    pendingTaskIds.delete(id);
  }
  saveLocalState();
}
async function connectCloud(manual = false) {
  if (cloudConnecting) return;
  cloudConnecting = true;
  setSyncStatus("connecting", "正在连接云端");
  try {
    if (!window.supabase) throw new Error("Supabase SDK unavailable");
    if (!supabaseClient) supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
    const { data, error } = await supabaseClient.from("tasks").select("*").order("updated_at", { ascending: false });
    if (error) throw error;
    const pendingTasks = state.tasks.filter((task) => pendingTaskIds.has(task.id));
    state.tasks = (data || []).map(taskFromRow);
    pendingTasks.forEach((task) => {
      const index = state.tasks.findIndex((cloudTask) => cloudTask.id === task.id);
      if (index >= 0) state.tasks[index] = task;
      else state.tasks.unshift(task);
    });
    const localCustomTags = state.tags.filter((tag) => !defaultTags.includes(tag));
    const tagResult = await supabaseClient.from("custom_tags").select("name").order("created_at", { ascending: true });
    const cloudTags = tagResult.error ? [] : tagResult.data.map((item) => item.name);
    state.tags = [...new Set([...defaultTags, ...cloudTags, ...localCustomTags])];
    cloudReady = true;
    saveLocalState();
    setSyncStatus("online", "云端实时同步");
    renderAll();
    if (!cloudChannel) {
      cloudChannel = supabaseClient.channel("colab-public-changes").on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, (payload) => {
        if (payload.eventType === "DELETE") state.tasks = state.tasks.filter((task) => task.id !== payload.old.id);
        else {
          const incoming = taskFromRow(payload.new);
          const index = state.tasks.findIndex((task) => task.id === incoming.id);
          if (index >= 0 && pendingTaskIds.has(incoming.id) && new Date(state.tasks[index].updatedAt) > new Date(incoming.updatedAt)) return;
          if (index >= 0) state.tasks[index] = incoming;
          else state.tasks.unshift(incoming);
        }
        saveLocalState();
        renderAll();
      }).on("postgres_changes", { event: "*", schema: "public", table: "custom_tags" }, (payload) => {
        if (payload.eventType === "INSERT" && payload.new.name && !state.tags.includes(payload.new.name)) {
          state.tags.push(payload.new.name);
          saveLocalState();
          renderTagFilters();
        }
      }).subscribe((status) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") setSyncStatus("online", "云端已连接 · 实时频道待恢复");
      });
    }
    try {
      await flushPendingTasks();
      for (const tag of localCustomTags) {
        await supabaseClient.from("custom_tags").upsert({ name: tag, created_by: "本地同步" }, { onConflict: "name", ignoreDuplicates: true });
      }
    } catch {
      setSyncStatus("online", "云端已连接 · 有待同步修改");
    }
    if (manual) showToast("Supabase 云端连接成功");
  } catch {
    cloudReady = false;
    setSyncStatus("", "本地演示 · 云端离线");
    if (manual) showToast("云端尚未初始化或网络不可用，继续使用本地模式", "error");
  } finally {
    cloudConnecting = false;
  }
}
function fallbackMemeSVG(index) {
  const configs = [
    { bg: "#e9f7df", color: "#70bd36", label: "蛙蛙给你举大绿勾", shape: '<circle cx="85" cy="78" r="48"/><circle cx="58" cy="39" r="17"/><circle cx="111" cy="39" r="17"/><path d="M52 82q33 46 66 0" fill="#ef7380" stroke="#263b32" stroke-width="5"/>' },
    { bg: "#f1f3f4", color: "#9aa7ad", label: "猫猫认证通过", shape: '<path d="M35 55 43 17l30 25q18-5 35 0l30-25 8 42q14 55-55 62Q23 111 35 55Z"/><path d="M57 78h1M113 78h1" stroke="#263b32" stroke-width="8" stroke-linecap="round"/><path d="q76 92 13 8 13-8" fill="none" stroke="#263b32" stroke-width="4"/>' },
    { bg: "#e9f0f5", color: "#7d9bb0", label: "稳得一批", shape: '<rect x="28" y="40" width="105" height="82" rx="35"/><circle cx="49" cy="36" r="16"/><circle cx="112" cy="36" r="16"/><path d="M58 82q22 17 44 0" fill="none" stroke="#263b32" stroke-width="5"/>' },
    { bg: "#fff1d7", color: "#efa83d", label: "反耳给我一些古丽", shape: '<circle cx="81" cy="76" r="54"/><path d="M81 22q7-21 27-16" fill="none" stroke="#4c8b55" stroke-width="8"/><path d="M47 70q8-10 16 0M96 70q8-10 16 0M57 94q24 19 48 0" fill="none" stroke="#704b29" stroke-width="5" stroke-linecap="round"/>' }
  ];
  const config = configs[index] || configs[0];
  return `<svg viewBox="0 0 250 190" role="img" aria-label="${config.label}"><rect width="250" height="190" rx="20" fill="${config.bg}"/><g transform="translate(5 5)" fill="${config.color}" stroke="#33443c" stroke-width="4" stroke-linejoin="round">${config.shape}</g><circle cx="190" cy="75" r="37" fill="#58ad47" stroke="#315c36" stroke-width="5"/><path d="m172 75 12 12 25-29" fill="none" stroke="white" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><text x="125" y="169" text-anchor="middle" fill="#42554c" font-size="13" font-family="sans-serif" font-weight="700">${config.label}</text></svg>`;
}
function handleMemeError(image) {
  const index = Number(image.dataset.index || 0);
  const fallback = document.createElement("div");
  fallback.innerHTML = fallbackMemeSVG(index);
  image.replaceWith(fallback.firstElementChild);
}
window.handleMemeError = handleMemeError;
function renderMeme() {
  const meme = memes[memeIndex];
  $("#meme-frame").innerHTML = `<img id="meme-image" src="${meme.src}" alt="收工鼓励表情包" data-index="${memeIndex}" onerror="handleMemeError(this)">`;
  $("#meme-caption").textContent = meme.caption;
}
function openCelebration() {
  memeIndex = Math.floor(Math.random() * memes.length);
  renderMeme();
  openModal("modal-celebration");
}
function openSettings() {
  const config = getAIConfig();
  $("#setting-api-url").value = config.url;
  $("#setting-model").value = config.model;
  $("#setting-api-key").value = config.key;
  openModal("modal-settings");
}
function saveSettings() {
  const config = { url: $("#setting-api-url").value.trim(), model: $("#setting-model").value.trim(), key: $("#setting-api-key").value.trim() };
  if (!config.url || !config.model || !config.key) {
    showToast("请完整填写 AI URL、Model 和 Key", "error");
    return;
  }
  try {
    new URL(config.url);
    localStorage.setItem(AI_STORAGE_KEY, JSON.stringify(config));
    closeModal("modal-settings");
    showToast("AI 配置已保存到当前浏览器");
  } catch {
    showToast("请输入有效的 AI API URL", "error");
  }
}
function bindEvents() {
  document.addEventListener("click", (event) => {
    const nav = event.target.closest("[data-nav]");
    if (nav) switchView(nav.dataset.nav);
    const close = event.target.closest("[data-close]");
    if (close) closeModal(close.dataset.close);
    const tag = event.target.closest("[data-tag]");
    if (tag) {
      currentTag = tag.dataset.tag;
      renderBoard();
    }
    const milestone = event.target.closest("[data-milestone]");
    if (milestone) {
      currentMilestone = currentMilestone === milestone.dataset.milestone ? "all" : milestone.dataset.milestone;
      renderMilestones();
      renderLabBooks();
    }
    const action = event.target.closest("[data-action]");
    if (action) {
      const id = action.dataset.id;
      if (action.dataset.action === "scroll-board") $("#today-workspace").scrollIntoView({ behavior: "smooth" });
      if (action.dataset.action === "claim") toggleClaim(id);
      if (action.dataset.action === "cancel") toggleClaim(id, true);
      if (action.dataset.action === "detail") openTaskDetail(id);
      if (action.dataset.action === "checkin") openCheckin(id);
      if (action.dataset.action === "reject") openRejectModal(id);
    }
    const memberRow = event.target.closest("tr[data-member]");
    if (memberRow) {
      selectedEvidence = memberRow.dataset.member;
      $$("#leaderboard-body tr").forEach((row) => row.classList.toggle("selected", row.dataset.member === selectedEvidence));
      renderEvidence(selectedEvidence);
    }
    if (event.target.classList.contains("modal-backdrop")) closeModal(event.target.id);
  });
  $("#role-select").addEventListener("change", (event) => setRole(event.target.value));
  $("#new-task-button").addEventListener("click", openNewTaskModal);
  $("#add-tag-button").addEventListener("click", openTagModal);
  $("#generate-protocol").addEventListener("click", generateTaskProtocol);
  $("#manual-task").addEventListener("click", () => {
    $("#new-task-details").classList.remove("hidden");
    if (!$("#new-task-title").value) $("#new-task-title").value = $("#new-task-idea").value.trim();
    if (!$("#new-task-objective").value) $("#new-task-objective").value = getMilestone($("#new-task-milestone").value).desc;
  });
  $("#publish-task").addEventListener("click", publishTask);
  $("#voice-button").addEventListener("click", startRecognition);
  $("#demo-voice").addEventListener("click", simulateVoice);
  $("#checkin-hours").addEventListener("input", (event) => updateHoursLabel(event.target.value));
  $("#generate-labbook").addEventListener("click", generateLabBook);
  $("#confirm-labbook").addEventListener("click", confirmLabBook);
  $("#toggle-protocol").addEventListener("click", () => {
    $("#checkin-protocol").classList.toggle("hidden");
    $("#toggle-protocol").classList.toggle("open");
  });
  $("#result-image").addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      showToast("请选择 5 MB 以内的 JPG、PNG 或 WebP 图片", "error");
      event.target.value = "";
      return;
    }
    activeImageFile = file;
    activeImageRemoved = false;
    showImagePreview(URL.createObjectURL(file), true);
  });
  $("#remove-image").addEventListener("click", clearImagePreview);
  $("#confirm-reject").addEventListener("click", confirmReject);
  $("#confirm-tag").addEventListener("click", createTag);
  $("#new-tag-name").addEventListener("keydown", (event) => { if (event.key === "Enter") createTag(); });
  $("#show-all-milestones").addEventListener("click", () => {
    currentMilestone = "all";
    renderMilestones();
    renderLabBooks();
  });
  $("#labbook-search").addEventListener("input", renderLabBooks);
  $("#labbook-role-filter").addEventListener("click", (event) => {
    if (event.target.closest("#toggle-mine")) {
      onlyMine = !onlyMine;
      renderLabBookRoleFilter();
      renderLabBooks();
    }
  });
  $("#labbook-role-filter").addEventListener("change", (event) => {
    if (event.target.id === "admin-member-filter") {
      adminMember = event.target.value;
      renderLabBooks();
    }
  });
  $("#export-markdown").addEventListener("click", exportMarkdown);
  $("#export-csv").addEventListener("click", exportCSV);
  $("#next-meme").addEventListener("click", () => { memeIndex = (memeIndex + 1) % memes.length; renderMeme(); });
  $("#random-meme").addEventListener("click", () => {
    let next = memeIndex;
    while (next === memeIndex) next = Math.floor(Math.random() * memes.length);
    memeIndex = next;
    renderMeme();
  });
  $("#open-settings").addEventListener("click", openSettings);
  $("#save-settings").addEventListener("click", saveSettings);
  $("#reset-ai-config").addEventListener("click", () => {
    localStorage.removeItem(AI_STORAGE_KEY);
    $("#setting-api-url").value = DEFAULT_AI.url;
    $("#setting-model").value = DEFAULT_AI.model;
    $("#setting-api-key").value = DEFAULT_AI.key;
    showToast("已恢复默认 SiliconFlow 配置");
  });
  $("#retry-cloud").addEventListener("click", () => connectCloud(true));
  $("#heatmap-grid").addEventListener("mouseover", (event) => {
    const cell = event.target.closest(".heat-cell");
    if (!cell) return;
    const tooltip = $("#heat-tooltip");
    tooltip.textContent = `${cell.dataset.date} · ${cell.dataset.hours} 小时有效投入`;
    tooltip.classList.remove("hidden");
  });
  $("#heatmap-grid").addEventListener("mousemove", (event) => {
    const tooltip = $("#heat-tooltip");
    tooltip.style.left = `${Math.min(window.innerWidth - 225, event.clientX + 12)}px`;
    tooltip.style.top = `${Math.max(8, event.clientY - 40)}px`;
  });
  $("#heatmap-grid").addEventListener("mouseout", () => $("#heat-tooltip").classList.add("hidden"));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      const openModals = $$(".modal-backdrop:not(.hidden)");
      if (openModals.length) closeModal(openModals[openModals.length - 1].id);
    }
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter" && !$("#modal-checkin").classList.contains("hidden") && !$("#confirm-labbook").disabled) confirmLabBook();
  });
}
function initializeReveal() {
  if (!("IntersectionObserver" in window)) {
    $$(".reveal").forEach((element) => element.classList.add("visible"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  $$(".reveal").forEach((element, index) => {
    element.style.animationDelay = `${Math.min(index, 2) * 60}ms`;
    observer.observe(element);
  });
}
function init() {
  loadLocalState();
  bindEvents();
  populateTaskSelects();
  renderAll();
  initializeReveal();
  setTimeout(() => connectCloud(false), 250);
}
document.addEventListener("DOMContentLoaded", init);

# iZJU-China CoLab

让每一次实验，都有迹可循。

iZJU-China CoLab 是面向 iGEM 团队的轻量科研协作原型。它把今日任务、项目目标、Lab Book 和贡献证据放进同一个安静、清晰的工作空间，重点解决“任务被群消息淹没”“个人工作不理解项目目标”“做完八小时实验还要写长报告”三个实际问题。

本原型模拟 **X-BAT 项目推进至 2027 年 7 月中旬** 的状态，预置五个赛季阶段与跨湿实验、干实验、Human Practices 的项目数据。真实 AI 已在开发环境中完成连通性验证；公开网页首次使用时需在设置中粘贴演示 Key。视觉采用冷灰白、低饱和科研青和克制的 Bento 布局，仅在 SVG 邮戳、AI 打字机和收工表情包中加入轻量趣味反馈。

## 在线访问与源码

- GitHub 仓库：https://github.com/ShenBlissard/izju-colab
- GitHub Pages：https://shenblissard.github.io/izju-colab/

Pages 链接在完成发布后生效。

## 核心体验

### 今日工作台

- 高完成度科研风首页，展示当前赛季阶段、X-BAT 机制链和动态项目进度。
- 三栏任务看板：待认领、进行中、已入库。
- 四种纯 SVG 波浪线邮戳：`快来人`、`来晚了`、`被打回`、`做完了`，状态变化时播放盖章回弹动画。
- 普通成员可以一键报名、退出任务、筛选分组并完成打卡。
- 负责人和管理员可以发布任务、新增标签、指定或限制成员，并打回缺漏的 Lab Book。

### 负责人 AI 写任务

1. 选择关联的全景目标节点。
2. 输入一句任务想法，例如“整理 Gal8 qPCR 的现有结果并列出缺失对照”。
3. 点击“AI 生成任务草案”。
4. SiliconFlow 流式返回任务标题、核心科学目的、建议工时、难度系数和 Protocol。
5. 负责人审核并修改所有字段，确认后发布到看板。

AI 被要求不得编造文献、实验结果和精确参数。真实科研任务仍须由负责人依据团队 SOP 审核。

### 成员 AI 写 Lab Book

1. 认领任务后点击“完工打卡”。
2. 上传 JPG、PNG 或 WebP 结果图，单张最大 5 MB。
3. 使用浏览器中文语音识别，或直接输入大白话；也可点击“演示：填入超时记录”体验完整流程。
4. 调整实际工时，点击“AI 合成初版 Lab Book”。
5. AI 流式整理实验目的、核心操作、结果与异常分析、样本位置，并高亮工时变更说明。
6. 成员可以编辑全文，确认定稿后入库，触发卡片飞入、进度更新和随机表情包盲盒。

文字模型不会声称已经理解图片内容；图片作为结果证据单独保存。表情包加载失败时会自动替换为手绘 SVG，不会出现裂图。

### 全景进度与 Lab Book

- 严格对齐 2027 赛季五大时间线节点。
- 点击阶段节点过滤记录，支持关键词实时搜索。
- 普通成员可筛选自己的成果，负责人可筛选自己负责的成果，管理员可指定成员。
- 一键下载真实的 `iZJU-2027-LabBook.md` 文件。

### 贡献度量化中心

- 仅管理员演示视角显示，避免普通成员前台内卷。
- GitHub 风格活跃度热力图，带日期和工时 Tooltip。
- 按 `Σ（最终有效工时 × 难度系数 + 定稿加分 10）` 计算贡献分。
- 打回未修正的记录不计分，重新定稿后自动恢复。
- 点击成员可回溯任务、工时、版本和打回状态。
- 一键下载带 UTF-8 BOM 的 `iZJU-2027-贡献度量化明细.csv`，便于 Excel 打开。

## 技术架构

```text
GitHub Pages
  └─ HTML + CSS + 原生 JavaScript
       ├─ Supabase PostgreSQL：任务与标签实时读写
       ├─ Supabase Storage：实验结果图片
       ├─ SiliconFlow：Qwen/Qwen2.5-7B-Instruct 流式生成
       ├─ Web Speech API：浏览器中文语音识别
       └─ localStorage + 内置 X-BAT 数据：离线降级与待同步队列
```

项目无需 npm 安装或构建，部署后可直接访问。数据库异常、表未初始化或网络离线时，页面会先使用内置数据并回退到 localStorage，不阻断核心演示。离线修改会进入持久化待同步队列，重新连接后自动上传；同一任务的连续修改按顺序写入，避免快速点击造成覆盖。

## 本地运行

在本目录打开终端：

```powershell
python -m http.server 4173
```

然后访问 `http://127.0.0.1:4173`。建议使用最新版 Edge 或 Chrome，以获得语音识别和流式响应支持。

也可以直接双击 `index.html` 查看静态界面，但麦克风权限、云数据库和部分浏览器能力在 HTTP/HTTPS 环境下更可靠。

## 初始化 Supabase

本项目使用 Supabase 项目：

```text
https://ifzkziawqtgfmypsrzhn.supabase.co
```

只需初始化一次：

1. 打开 Supabase Dashboard，进入该项目。
2. 在左侧选择 **SQL Editor**，点击 **New query**。
3. 将仓库根目录 `supabase_init.sql` 的完整内容粘贴进去。
4. 点击 **Run**。
5. 刷新网页，右上角应从“本地演示”变为“云端实时同步”。

脚本可重复执行，预置任务使用固定 ID 和 `ON CONFLICT DO NOTHING`，不会重复插入或覆盖后续修改。

初始化内容包括：

- `tasks` 表与必要约束、索引、更新时间触发器。
- `custom_tags` 表。
- `lab_books` 安全调用者视图，用于读取已定稿或待补充的实验记录。
- `tasks`、`custom_tags` 的 Realtime publication。
- `lab-results` 公开图片 Bucket，5 MB 和 MIME 类型限制。
- 面向匿名演示角色的读取、新增和更新 RLS 策略。
- 12 条 X-BAT 半程项目预置任务与 Lab Book。

可在 SQL Editor 中检查初始化结果：

```sql
select status, count(*) from public.tasks group by status;
select count(*) from public.lab_books;
```

**安全边界：** 当前角色切换用于评审原型，不是真实登录鉴权。RLS 允许匿名访客读写演示数据，适合选拔展示，不适合直接存放敏感科研数据。实际团队使用前应接入 Supabase Auth、团队成员表和更严格的按角色策略。

## SiliconFlow 配置

默认接口与模型已经内置：

```text
API URL: https://api.siliconflow.cn/v1/chat/completions
Model: Qwen/Qwen2.5-7B-Instruct
```

真实 API Key 不提交到公开仓库。点击右上角齿轮，粘贴自己的 SiliconFlow Key 并保存，即可使用真实直连生成。Key 只保存在当前浏览器的 localStorage 中，其他设备或评审浏览器需要分别配置；未配置时会明确使用离线合成引擎。

**当前按项目选择采用浏览器直连。** 即使不写入源码，在浏览器中配置后，本机仍可能通过开发者工具读取该 Key。请设置额度限制，使用演示专用 Key，并在展示结束或出现异常调用时及时轮换。正式版本建议改为 Supabase Edge Function 代理，让密钥只保存在服务端。

AI 请求具备 45 秒超时、重复点击防护和异常捕获。请求失败时会明确标记“离线合成引擎”，并流式生成不虚构结果的保底草案。

## GitHub Pages 发布

仓库已经创建时，在项目目录执行：

```powershell
git init
git add index.html styles.css app.js supabase_init.sql README.md meme1.jpg meme2.jpg meme3.jpg meme4.jpg
git commit -m "Build iZJU-China CoLab prototype"
git branch -M main
git remote add origin https://github.com/ShenBlissard/izju-colab.git
git push -u origin main
```

如果已经关联远程仓库，不要重复执行 `git remote add`。

然后在 GitHub 仓库页面操作：

1. 点击 **Settings**。
2. 左侧选择 **Pages**。
3. 在 **Build and deployment** 下选择 **Deploy from a branch**。
4. Branch 选择 **main**，目录选择 **/(root)**。
5. 点击 **Save**，等待部署完成。
6. 打开 `https://shenblissard.github.io/izju-colab/` 验收。

首次部署通常需要几分钟。更新网页后，只需提交并推送修改，Pages 会自动重新部署。

## 推荐评审演示路线

1. 在首页说明 X-BAT 半程项目背景，滚动至三栏看板，观察四种邮戳和标签筛选。
2. 切换“任务负责人”，发布任务，输入一句任务想法并体验真实 AI 流式生成 Protocol。
3. 切回“普通成员”，认领任务，点击“完工打卡”。
4. 上传图片，点击“演示：填入超时记录”，观察声波、文字和工时滑块联动。
5. 生成 Lab Book，编辑后定稿，观察卡片飞入、进度变化和表情包盲盒。
6. 在“全景与 Lab Book”中按阶段、关键词和“我的成果”过滤，并导出 Markdown。
7. 切换“管理员”，查看热力图、积分排行、证据链，打回一篇记录并观察撤分，再导出 CSV。

## 文件结构

```text
index.html          页面结构、SVG 图标和弹窗
styles.css          视觉系统、响应式布局与场景动画
app.js              状态管理、双 AI、数据库、语音、图片和导出
supabase_init.sql   数据库、RLS、Realtime、Storage 与预置数据
meme1.jpg           收工表情包
meme2.jpg           收工表情包
meme3.jpg           收工表情包
meme4.jpg           收工表情包
README.md           产品、运行、部署与 AI 协同说明
```

## 验证情况

已使用本机 Edge 和 Playwright Core 完成真实浏览器验证：

- 首页、看板、全景页和管理员页真实渲染。
- 三角色切换、任务发布、报名、退出、打回与重新定稿。
- 双端 AI SSE 流式解析、字段提取、Lab Book 编辑和工时高亮。
- SiliconFlow 真实请求已成功返回任务草案。
- 语音演示、图片预览、表情包切换和图片异常 SVG 兜底。
- 阶段过滤、关键词搜索、成员筛选、热力图与证据链。
- Markdown 和 CSV 真实浏览器下载。
- 390px 移动端无横向溢出。
- 自动化流程未发现 JavaScript 页面运行错误。

Supabase 云端联调已通过：任务报名真实入库、模拟时间戳保留、Storage 图片上传与公网读取、Lab Book 检索、第二浏览器同步均正常；验收结束后任务已恢复至原始状态，未在看板遗留测试任务。

## AI 协同开发说明与关键取舍

本项目使用对话式 AI 辅助梳理产品结构，并使用 OpenCode Agent 完成代码生成、接口接入、浏览器自动化验证和问题修复。AI 的角色是提高探索与实现效率，而不是代替产品判断。

本轮开发作出的主要取舍：

- **把视觉完成度置于功能数量之前。** 首页只保留项目叙事、今日状态和任务入口，避免做成臃肿的后台管理模板。
- **以“项目进行到一半”的静态切片承载内容。** 前期里程碑、历史贡献和项目资料用于建立真实感；工程精力集中在首页与双端 AI 闭环。
- **两条 AI 链路都必须人工确认。** AI 生成的是可编辑草案，不直接替负责人发布，也不替成员自动定稿。
- **默认入库、事后打回。** 减少审批等待，同时保留负责人纠正缺漏的能力。
- **前台克制、后台可量化。** 普通成员不看到排行榜，管理员仍可回溯连续证据。
- **所有降级都必须诚实。** 云端 AI 失败会显示离线引擎；浏览器不支持语音识别时提供文字与演示输入；文字模型不会假装读取图片。
- **不追求虚假的全能。** 角色切换、历史活跃度和部分成果数据明确属于原型演示，正式使用仍需鉴权、权限和更完整的数据治理。

需求分析体现了项目提出者对真实协作痛点的理解。AI 生成的设计和说明内容仍建议由本人逐条复审，并在最终提交前用自己的语言补充判断、调整和开发复盘。

## 后续迭代方向

- 接入 Supabase Auth 和真实团队成员身份。
- 使用 Edge Function 隐藏 AI Key，并配置调用额度和审计日志。
- 将结果图片迁移到私有 Bucket，通过签名 URL 授权访问。
- 为全景目标节点增加负责人可视化编辑和版本历史。
- 引入向量检索，让 AI 在明确的团队文献库中引用可核查来源。
- 增加数据库迁移、自动化集成测试和云端备份策略。

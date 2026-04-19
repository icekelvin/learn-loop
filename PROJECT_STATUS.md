# 错题本 App 项目状态

> 最后更新: 2026-04-19

## 项目概览

面向中学生的智能错题管理 Web 应用，核心闭环：**录入错题 → 标签分类 → FSRS 间隔复习 → 导出打印**。

### 技术栈

- **框架**: Next.js 16 (App Router)
- **语言**: TypeScript
- **ORM**: Prisma + SQLite
- **复习算法**: ts-fsrs v5
- **公式渲染**: KaTeX
- **PDF 导出**: @react-pdf/renderer
- **AI**: @anthropic-ai/sdk (Claude)
- **UI**: Tailwind CSS + shadcn/ui

### 数据库模型

```
Subject (1) ──→ (N) Mistake ──→ (1) FsrCard ──→ (N) ReviewLog
                     │
                     ├─→ (1) AiAnalysis
                     ├─→ (N) ClozeCard
                     └─→ (N) ImageOverlay
```

### API 路由

| 方法 | 路径 | 说明 |
|------|------|------|
| GET/POST | `/api/mistakes` | 错题列表/创建 |
| GET/PUT/DELETE | `/api/mistakes/:id` | 错题详情/编辑/删除 |
| POST | `/api/upload` | 图片上传 |
| GET | `/api/subjects` | 科目列表 |
| GET | `/api/review` | 今日复习队列 |
| POST | `/api/review/:cardId` | 提交复习评分 |
| POST | `/api/export` | 生成 PDF |
| POST | `/api/ai/analyze` | AI 错因诊断 |
| POST | `/api/ai/report` | AI 薄弱点报告 |
| POST/GET/PUT/DELETE | `/api/cloze` | 挖空卡片 CRUD |
| POST/GET/PUT/DELETE | `/api/overlay` | 图像遮挡 CRUD |
| POST | `/api/ocr` | OCR 图片识别 |
| POST | `/api/clean-image` | 笔迹消除 |

### 页面路由

| 路径 | 说明 |
|------|------|
| `/` | 首页（统计概览） |
| `/mistakes` | 错题列表（筛选/搜索） |
| `/mistakes/new` | 新增错题（支持 OCR） |
| `/mistakes/[id]` | 错题详情/编辑（AI 诊断） |
| `/review` | FSRS 翻卡复习 |
| `/cloze` | 挖空练习 |
| `/overlay` | 图像遮挡练习 |
| `/export` | PDF 导出 |
| `/report` | AI 薄弱点报告 |

---

## 已完成任务

- [x] 项目初始化（Next.js 16 + TypeScript + Tailwind + shadcn/ui + Prisma + SQLite + ts-fsrs + KaTeX + @react-pdf/renderer）
- [x] 数据库模型 + 基础布局（Prisma schema、侧边栏导航、9科种子数据）
- [x] 错题录入页面（表单、LaTeX预览、图片上传、答案解析、多维标签）
- [x] 错题列表与详情（筛选/搜索、编辑/删除、FSRS 状态显示）
- [x] FSRS 算法集成（ts-fsrs 封装、自动创建 FsrCard、复习 API）
- [x] 复习页面（翻卡 UI、4 级评分、进度条、键盘快捷键）
- [x] PDF 导出（按科目/难度筛选、纯净版/完整版）
- [x] 代码审查修复（共享类型/常量、搜索防抖、并行查询、上传安全验证）
- [x] **AI 错因诊断** — Claude API 对错题生成错误原因分析、知识点提示，带结果缓存
- [x] **OCR 拍照识别** — Claude 视觉识别图片中的题目（含 LaTeX 公式），录入页点击即可识别
- [x] **Cloze 挖空练习** — API + 页面，支持为错题创建挖空卡片
- [x] **图像遮挡练习** — API + 页面，支持在图片上添加遮挡块，点击揭开/隐藏
- [x] **笔迹消除** — Claude 视觉提取图片题目（去除手写答案），还原空白题目
- [x] **AI 薄弱点报告** — 基于错题记录生成薄弱知识点分析、整体评价、学习建议

---

## 未完成任务

### Phase 3 — 增长与扩展

- [ ] **智能组卷** — 按条件筛选题目生成复习卷
- [ ] **考前冲刺模式** — 考前 N 天智能抽题（高频错题+新错题+即将遗忘题）
- [ ] **数据统计看板** — 错题趋势、复习完成率、掌握度热力图
- [ ] **用户认证系统** — 手机号/微信登录，多用户支持
- [ ] **PostgreSQL 迁移** — 从 SQLite 迁移到 Supabase，支持云同步
- [ ] **老师端** — 班级管理、班级错题热力图、批量分配复习作业
- [ ] **家长端** — 查看学习统计、设置复习提醒、接收周报

### 已知待优化项

- [ ] **数据库索引** — `due`、`subjectId`、`createdAt` 等字段缺少索引
- [ ] **分页** — 错题列表/复习队列无分页，数据量大时全量加载
- [ ] **事务包装** — 复习评分的 `fsrCard.update` + `reviewLog.create` 不在同一事务
- [ ] **图片清理** — 删除错题时上传的图片文件留在 `public/uploads/`
- [ ] **错误处理** — 客户端 fetch 无错误处理，API 无 try/catch
- [ ] **输入校验** — API 路由无字段级验证（难度/错误原因等枚举值）

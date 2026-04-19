# 错题本 - 中学智能错题管理系统

面向中学生的智能错题管理 Web 应用，核心闭环：**录入错题 → 标签分类 → FSRS 间隔复习 → 导出打印**。

## 功能

### 基础功能

| 模块 | 说明 |
|------|------|
| 错题录入 | 手动输入题目（支持 LaTeX 公式 + KaTeX 实时预览）、上传图片、填写答案解析 |
| OCR 识别 | 上传图片后一键 OCR 识别题目文字（含数学公式），自动填入内容 |
| 多维标签 | 科目 / 难度（简单/中等/困难）/ 错误原因（概念不清/粗心/方法错/不会）/ 知识点 / 来源 |
| FSRS 复习 | 基于 [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) 间隔重复算法，翻卡复习 + 4 级自评 + 键盘快捷键 |
| PDF 导出 | 按科目/难度筛选，支持纯净版（仅题目）和完整版（含答案解析） |
| 数据统计 | 首页展示总错题数、今日待复习、科目数等概览信息 |

### AI 功能（需要配置 ANTHROPIC_API_KEY）

| 模块 | 说明 |
|------|------|
| AI 错因诊断 | 对每道错题生成错误原因分析、涉及知识点、学习建议，结果自动缓存 |
| AI 薄弱点报告 | 基于全部错题记录分析薄弱知识点（按严重程度排序），生成整体评价和本周学习建议 |
| 笔迹消除 | 对有手写答案的试卷图片，AI 提取空白题目内容 |

### 练习模式

| 模块 | 说明 |
|------|------|
| 挖空练习 | 为错题创建挖空卡片（如古诗默写、化学方程式），支持多个独立挖空点 |
| 图像遮挡 | 上传图表/地图/结构图后添加遮挡块，复习时逐块揭开测试记忆 |

## 技术栈

- **框架**: Next.js 16 (App Router)
- **语言**: TypeScript
- **ORM**: Prisma + SQLite
- **复习算法**: [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) v5
- **公式渲染**: [KaTeX](https://katex.org/)
- **PDF 导出**: [@react-pdf/renderer](https://react-pdf.org/)
- **AI**: [@anthropic-ai/sdk](https://github.com/anthropics/anthropic-sdk-typescript) (Claude)
- **UI**: Tailwind CSS + [shadcn/ui](https://ui.shadcn.com/)

## 安装与运行

### 前提条件

- Node.js >= 20
- npm >= 10

### 安装依赖

```bash
npm install
```

### 初始化数据库

```bash
npx prisma migrate dev
npx prisma db seed
```

### 配置环境变量

在 `.env` 文件中添加（AI 功能必需）：

```
ANTHROPIC_API_KEY=sk-ant-xxx
```

### 启动开发服务器

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 访问应用。

## 项目结构

```
src/
├── app/
│   ├── page.tsx                  # 首页（统计概览）
│   ├── mistakes/
│   │   ├── page.tsx              # 错题列表（筛选/搜索）
│   │   ├── new/page.tsx          # 新增错题（支持 OCR）
│   │   └── [id]/page.tsx         # 错题详情/编辑（AI 诊断）
│   ├── review/page.tsx           # FSRS 翻卡复习
│   ├── cloze/page.tsx            # 挖空练习
│   ├── overlay/page.tsx          # 图像遮挡练习
│   ├── export/page.tsx           # PDF 导出
│   ├── report/page.tsx           # AI 薄弱点报告
│   └── api/
│       ├── mistakes/             # 错题 CRUD
│       ├── upload/               # 图片上传
│       ├── review/               # 复习队列/评分
│       ├── export/               # PDF 生成
│       ├── subjects/             # 科目列表
│       ├── ai/
│       │   ├── analyze/          # AI 错因诊断
│       │   └── report/           # AI 薄弱点报告
│       ├── cloze/                # 挖空卡片 CRUD
│       ├── overlay/              # 图像遮挡 CRUD
│       ├── ocr/                  # OCR 图片识别
│       └── clean-image/          # 笔迹消除
├── components/
│   ├── Sidebar.tsx               # 侧边栏导航
│   ├── KatexRenderer.tsx         # LaTeX 公式渲染
│   └── ui/                       # shadcn/ui 组件
└── lib/
    ├── db.ts                     # Prisma 客户端单例
    ├── fsrs.ts                   # FSRS 算法封装
    ├── ai.ts                     # Claude API 封装（错因分析 + 报告生成）
    ├── types.ts                  # 共享类型定义
    ├── constants.ts              # 共享常量（难度/错误原因等）
    └── utils.ts                  # 工具函数
```

## 使用方式

### 基础流程

1. **添加错题**: 侧边栏「错题本 → 添加错题」，输入题目（支持 `$...$` LaTeX 公式），选择科目/难度/错误原因等标签
2. **OCR 录入**: 上传题目图片后，点击图片上的「OCR」按钮，自动识别文字填入内容
3. **查看错题**: 错题本页面按科目/难度/错误原因筛选，搜索题目内容
4. **开始复习**: 首页点击「开始复习」，按空格显示答案，按 1-4 评分（1=完全忘了, 4=很熟练）
5. **导出 PDF**: 导出页面选择科目和难度，点击「导出 PDF」

### AI 功能

6. **AI 诊断**: 错题详情页点击「AI 诊断」按钮，生成错误原因分析和学习建议
7. **薄弱点报告**: 侧边栏「AI 报告」，基于全部错题生成知识点薄弱分析和学习计划

### 练习模式

8. **挖空练习**: 侧边栏「挖空练习」，查看和管理挖空卡片
9. **图像遮挡**: 侧边栏「图像遮挡」，点击遮挡块揭开/隐藏，测试记忆

## 数据库模型

```
Subject (1) ──→ (N) Mistake ──→ (1) FsrCard ──→ (N) ReviewLog
                     │
                     ├─→ (0..1) AiAnalysis
                     ├─→ (N) ClozeCard
                     └─→ (N) ImageOverlay
```

## 未来规划

- 智能组卷（按条件筛选题目生成复习卷）
- 考前冲刺模式（考前 N 天智能抽题）
- 数据统计看板（错题趋势、掌握度热力图）
- 用户认证系统 + PostgreSQL 迁移（多用户支持）
- 老师端/家长端

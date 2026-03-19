
---

# 📡 Paradise — 自治 AI 监控与趋势推理平台

> **告诉 AI 你想追踪什么，它会自动去行动、持续抓取、分析并周期性汇报结果**

Paradise 是一个 **Agent 驱动** 的自动化监控系统，接受自然语言指令生成监控任务，调度多个爬虫 & 分析 Agent 持续跟踪跨平台动态（GitHub/Reddit/HackerNews/Twitter/X），并输出结构化趋势报告与可视化结果。
它既是一个 **实时监控系统**，也是一个 **自主行动的智能体管道**——让 AI 不再只是回答，而是 *执行与持续推进*。

---

## 🚀 项目定位

Paradise 面向以下场景：

✅ 不想手动写脚本却需要定期监控内容的人
✅ 需要跨平台趋势分析（开源生态/社媒动态）
✅ 希望把自然语言转成自动执行任务
✅ 想构建自治型智能监控 + 报告管道

---

## 🧠 核心特点

### 🗣️ 自然语言任务创建

用户在对话界面输入一句话：

> “帮我监控马斯克最近一周的动态趋势。”

系统会：

* 自动解析意图
* 抽取关键词与目标平台
* 设定监控周期
* 构建完整监控管道

不再需要手工配置参数、写配置文件。

---

### 🤖 多 Agent 协同执行

Paradise 中存在三类智能体（Agent）：

* **爬虫 Agent** — 并行抓取结构化数据（GitHub/Reddit/X/HN）
* **分析 Agent** — 由 LLM （如 OpenAI）生成趋势报告与情感分析
* **报告 Agent** — 整理分析结果并推动可视化展示

每个 Agent 都是自治的模块，可独立替换与扩展。([GitHub][1])

---

### 📆 自动化与持续运行

* 使用 **Celery + Redis（任务队列与调度）**
* 利用 **Celery Beat** 实现周期性触发监控执行
* 自动按检查点执行采集与分析
* 输出趋势对比与情感评分报告

无人值守运行，真正实现 *AI 自行落地执行任务*。

---

## 🧬 架构图

```
User (Browser)
 │
 ├─ Chat UI — 自然语言创建任务
 │                 ↕
 │             REST API
 │                 ↕
 │         FastAPI Backend
 │                 ↕
 │       Redis (Broker) + PostgreSQL (存储)
 │                 ↕
 │       Celery Worker Pool (任务执行)
 │            ┌──────────────┐
 │            │ Agent System │
 │            │              │
 │    +--- Scraper Agents ---+  → GitHub/Reddit/HN/Twitter API
 │    +--- Analysis Agent ---+  → LLM (趋势推断)
 │    +--- Report Agent -----+  → 结构化报告
 │
 └── Dashboard / Recharts 可视化
```

> 多 Agent 构成自治执行管道，拥有明确分工与可扩展接口设计。

---

## 📁 项目结构（整体目录）

保持现有结构，便于理解与扩展：

```
paradise/
├── backend/
│   ├── app/
│   │   ├── agents/            # 多 Agent 实现
│   │   │   ├── scraper.py     # 爬虫 Agent
│   │   │   └── analyzer.py    # 分析 Agent
│   │   ├── api/               # REST API 路由模块
│   │   │   ├── monitors.py
│   │   │   ├── tasks.py
│   │   │   └── reports.py
│   │   ├── core/              # 配置、数据库 & Celery
│   │   ├── models/            # DB ORM models
│   │   ├── schemas/           # Pydantic schema
│   │   └── tasks/             # Celery tasks
│   ├── alembic/               # DB migrations
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/        # UI 组件（聊天、仪表板）
│   │   ├── pages/             # 所有页面
│   │   └── api/client.ts      # Axios API 客户端
│   └── package.json
└── README.md
```

> 目录清晰区分爬虫、分析、API 与前端展示。

---

## 🧪 快速开始

### 🌱 环境准备

* Python 3.10+
* Node.js 18+
* PostgreSQL 14+
* Redis 7+

---

### 🐍 后端部署

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env      # 填入 API key 与 DB 配置
createdb paradise
alembic upgrade head
```

分别启动核心服务：

```bash
redis-server
celery -A app.core.celery_app worker --loglevel=info
celery -A app.core.celery_app beat --loglevel=info
uvicorn app.main:app --reload --port 8000
```

---

### 🧠 前端启动

```bash
cd frontend
npm install
npm run dev
```

界面默认访问：

```
http://localhost:5173
```

---

## 📘 API 与文档

内置 Swagger 文档：

```
http://localhost:8000/docs
```

支持以下主要接口：

* `POST /api/monitors` — 创建监控任务
* `GET /api/monitors` — 列出监控任务
* `PATCH /api/monitors/{id}/pause` — 暂停某任务
* `GET /api/tasks/monitor/{id}` — 获取关联任务
* `GET /api/reports/monitor/{id}` — 获取监控报告

所有接口均支持 JSON 输入输出，便于扩展与集成。

---

## 🧠 OpenClaw 式智能体设计 说明（强化）

Paradise 的设计灵感来自 **自治智能体系统**（类似 OpenClaw 核心想法）：

📌 **自治行动** — 系统不再等待用户触发，而是根据定义执行。
📌 **多 Agent 协作** — 分布式、按责任分工明确，更易扩展。
📌 **可组合与可插拔** — 你可以替换爬虫、分析模型或输出通道。
📌 **完整闭环任务生命周期** — 从创建、调度、运行、存储、可视化全链路支持。

这种机制让你构建智能监控像玩乐高一样可组合，每个 Agent 是一个“Skill”。整体策略接近未来自治 AI 产品设计理念。

---

## 🧩 可扩展方向

📈 接入更多数据源（YouTube/StackOverflow/Discord）
📊 换用开源 LLM 或自托管模型
🚀 输出扩展到邮件/Slack/Teams 通知
🔐 增加权限体系与团队协作视图

---

## 📜 开源协议

MIT License


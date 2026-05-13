---
name: ai-news
description: AI 每日简报 — 全球 AI 资讯爬取 + MiniMax 摘要 + 邮件订阅发送 + 飞书推送 + Next.js 独立网站
triggers:
  - AI 简报
  - 每日简报
  - 新闻简报
  - 订阅邮件
  - 飞书推送
category: productivity
author: relunctance
created: 2026-05-13
updated: 2026-05-13
tags:
  - newsletter
  - ai-news
  - crawler
  - email
  - feishu
---

# ai-news

> 全球 AI 每日简报：爬取 + 摘要 + 邮件发送 + 飞书推送 + 独立网站

## 项目概述

**目标**：做一个 AI 每日简报网站，每天自动爬取全球 AI 资讯，生成摘要，发送邮件，推送飞书。

**域名**：ai-news.com

**核心功能**：

1. 爬取全球 AI 新闻源
2. LLM 生成英文摘要
3. 邮件发送（QQ邮箱 SMTP）
4. 飞书 Webhook 推送
5. Next.js 独立网站展示
6. 每日 GitHub Actions Cron 自动触发

## 数据源

| 来源 | URL | 类型 |
|------|-----|------|
| Hacker News AI | news.ycombinator.com | AI 最热讨论 |
| TechCrunch AI | techcrunch.com/category/artificial-intelligence | AI 行业新闻 |
| VentureBeat AI | venturebeat.com/category/ai | AI 深度报道 |
| Anthropic News | anthropic.com/news | 官方动态 |
| Vercel Blog | vercel.com/blog | AI 产品更新 |

## 技术方案

| 组件 | 选择 | 说明 |
|------|------|------|
| 爬虫 | crawl4ai | 专为 AI 设计的爬虫，支持 JS 渲染 |
| LLM 摘要 | MiniMax API | MiniMax-Text-01 模型 |
| 邮件发送 | QQ邮箱 SMTP | nodemailer 发送 |
| 飞书推送 | 飞书 Webhook | 机器人消息 |
| 网站 | Next.js + Tailwind | 静态生成 |
| 定时 | GitHub Actions Cron | 每天 UTC 8:00 |
| 部署 | Vercel | 静态网站托管 |

## 项目结构

```
ai-news/
├── SKILL.md                    # 本文件
├── README.md                   # 安装 + 使用说明
├── .env.example                # 环境变量模板
├── package.json                # Node.js 依赖
├── tsconfig.json               # TypeScript 配置
├── scripts/
│   ├── crawl.ts               # 爬虫脚本
│   ├── summarize.ts           # LLM 摘要生成
│   └── send.ts                # 邮件 + 飞书发送
├── website/                   # Next.js 独立网站
│   ├── package.json
│   ├── app/
│   │   ├── page.tsx          # 首页
│   │   ├── layout.tsx        # 布局
│   │   └── globals.css       # 全局样式
│   ├── components/
│   │   └── NewsCard.tsx      # 新闻卡片组件
│   └── next.config.js
├── public/
│   └── data/                  # 每日生成的 JSON 数据
└── .github/
    └── workflows/
        └── daily.yml          # 每日 Cron 触发
```

## 环境变量

```bash
# LLM 配置
MINIMAX_API_KEY=your_key
MINIMAX_BASE_URL=https://api.minimax.chat/v1

# 邮件配置（QQ邮箱 SMTP）
SMTP_HOST=smtp.qq.com
SMTP_PORT=587
SMTP_USER=your_qq@qq.com
SMTP_PASS=your_smtp_auth_code
EMAIL_FROM=your_qq@qq.com

# 飞书 Webhook
FEISHU_WEBHOOK_URL=https://open.feishu.cn/open-apis/bot/v2/hook/xxx

# 网站
NEXT_PUBLIC_SITE_URL=https://ai-news.com
```

## 工作流程

### 每日自动流程（GitHub Actions Cron）

```
1. trigger: GitHub Actions Cron (每天 UTC 8:00)
2. 执行: scripts/crawl.ts     → 爬取新闻
3. 执行: scripts/summarize.ts → LLM 生成摘要
4. 执行: scripts/send.ts      → 邮件发送 + 飞书推送
5. 执行: website build         → 构建网站
6. 部署: Vercel               → 发布网站
```

### 手动触发

```bash
# 1. 安装依赖
npm install

# 2. 爬取新闻
npx tsx scripts/crawl.ts

# 3. 生成摘要
npx tsx scripts/summarize.ts

# 4. 发送邮件 + 飞书
npx tsx scripts/send.ts
```

## 输出格式

### summaries.json

```json
{
  "fetchedAt": "2026-05-13T08:00:00Z",
  "summarizedAt": "2026-05-13T08:05:00Z",
  "summaries": [
    {
      "title": "Anthropic releases Claude 4",
      "url": "https://...",
      "source": "Anthropic News",
      "summary": "Anthropic announced...",
      "keyPoints": ["...", "..."]
    }
  ]
}
```

### 邮件格式

```
Subject: AI Daily - {日期}

# AI Daily | {日期}

## Top Stories

1. [Title](url)
   Summary...
   Key Points:
   - ...

2. ...

---
Subscribe: https://ai-news.com
Unsubscribe: https://ai-news.com/unsubscribe
```

## 下一步

1. 配置 .env 文件
2. 本地运行 `npm install && npx tsx scripts/crawl.ts` 验证爬虫
3. 配置 Vercel 部署
4. 配置 GitHub Actions Cron

## 参考文档

- [crawl4ai](https://github.com/unclecode/crawl4ai)
- [MiniMax API](https://www.minimax.chat/)
- [nodemailer](https://nodemailer.com/)
- [飞书 Webhook](https://open.feishu.cn/document/ukTMukTMukTM/ucTM5YjL3ETO24yNxkj)

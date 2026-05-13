# AI Daily

> 全球 AI 每日简报：爬取 + 摘要 + 邮件发送 + 飞书推送 + 独立网站

## 功能特性

- **爬取**: 使用 crawl4ai 从多个 AI 新闻源爬取最新资讯
- **摘要**: 使用 MiniMax-Text-01 模型生成英文摘要
- **发送**: 通过 QQ邮箱 SMTP 发送邮件 + 飞书 Webhook 推送
- **展示**: Next.js + Tailwind CSS 独立网站
- **自动化**: GitHub Actions Cron 每天 UTC 8:00 自动运行

## 项目结构

```
ai-news/
├── scripts/
│   ├── crawl.ts       # 爬虫脚本
│   ├── summarize.ts  # LLM 摘要生成
│   └── send.ts       # 邮件 + 飞书发送
├── website/          # Next.js 网站
│   ├── app/          # Next.js App Router
│   ├── components/   # React 组件
│   └── public/data/  # 每日 JSON 数据
└── .github/workflows/
    └── daily.yml     # GitHub Actions
```

## 快速开始

### 1. 安装依赖

```bash
npm install
npm --prefix website install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并填写配置：

```bash
cp .env.example .env
```

必需的环境变量：

| 变量 | 说明 |
|------|------|
| `MINIMAX_API_KEY` | MiniMax API 密钥 |
| `MINIMAX_BASE_URL` | MiniMax API 地址 (默认: https://api.minimax.chat/v1) |
| `SMTP_HOST` | QQ邮箱 SMTP 服务器 (smtp.qq.com) |
| `SMTP_PORT` | SMTP 端口 (587) |
| `SMTP_USER` | QQ邮箱账号 |
| `SMTP_PASS` | QQ邮箱 SMTP 授权码 |
| `EMAIL_FROM` | 发件人邮箱 |
| `EMAIL_RECIPIENTS` | 收件人邮箱 (逗号分隔) |
| `FEISHU_WEBHOOK_URL` | 飞书 Webhook 地址 |

### 3. 手动运行

```bash
# 爬取新闻
npm run crawl

# 生成摘要
npm run summarize

# 发送邮件 + 飞书
npm run send

# 构建网站
npm run build:website

# 启动网站
npm run start
```

## 数据源

| 来源 | URL |
|------|-----|
| Hacker News AI | news.ycombinator.com |
| TechCrunch AI | techcrunch.com/category/artificial-intelligence |
| VentureBeat AI | venturebeat.com/category/ai |
| Anthropic News | anthropic.com/news |
| Vercel Blog | vercel.com/blog |

## GitHub Actions 部署

1. 在 GitHub 仓库 Settings > Secrets 中配置以下密钥：
   - `MINIMAX_API_KEY`
   - `MINIMAX_BASE_URL`
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
   - `EMAIL_FROM`, `EMAIL_RECIPIENTS`
   - `FEISHU_WEBHOOK_URL`
   - `NEXT_PUBLIC_SITE_URL`
   - `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`

2. 工作流每天 UTC 8:00 自动触发

3. 也可以手动触发：GitHub Actions > Daily AI News > Run workflow

## 输出文件

- `website/public/data/raw-news.json` - 原始爬取数据
- `website/public/data/summaries.json` - 摘要数据

## 技术栈

- **爬虫**: [crawl4ai](https://github.com/unclecode/crawl4ai)
- **LLM**: [MiniMax API](https://www.minimax.chat/) (MiniMax-Text-01)
- **邮件**: [nodemailer](https://nodemailer.com/) + QQ邮箱 SMTP
- **飞书**: [飞书 Webhook](https://open.feishu.cn/document/ukTMukTMukTM/ucTM5YjL3ETO24yNxkj)
- **网站**: [Next.js](https://nextjs.org/) + [Tailwind CSS](https://tailwindcss.com/)
- **CI/CD**: [GitHub Actions](https://github.com/features/actions)
- **部署**: [Vercel](https://vercel.com/)

import * as fs from 'fs'
import * as path from 'path'
import nodemailer from 'nodemailer'

interface SummaryItem {
  title: string
  url: string
  source: string
  summary: string
  keyPoints: string[]
}

interface SummariesResult {
  fetchedAt: string
  summarizedAt: string
  summaries: SummaryItem[]
}

// Email sending
async function sendEmail(summaries: SummaryItem[]) {
  const smtpHost = process.env.SMTP_HOST
  const smtpPort = parseInt(process.env.SMTP_PORT || '587')
  const smtpUser = process.env.SMTP_USER
  const smtpPass = process.env.SMTP_PASS
  const emailFrom = process.env.EMAIL_FROM || smtpUser
  const recipients = process.env.EMAIL_RECIPIENTS?.split(',').map((r) => r.trim()) || []

  if (!smtpHost || !smtpUser || !smtpPass || recipients.length === 0) {
    console.log('Email configuration not set, skipping email sending.')
    return
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  })

  const date = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const emailBody = generateEmailBody(summaries, date)

  const mailOptions = {
    from: `"AI News" <${emailFrom}>`,
    to: recipients.join(', '),
    subject: `AI Daily | ${date}`,
    html: emailBody,
  }

  try {
    const info = await transporter.sendMail(mailOptions)
    console.log(`Email sent: ${info.messageId}`)
  } catch (error) {
    console.error('Email send error:', error instanceof Error ? error.message : 'Unknown error')
  }
}

function generateEmailBody(summaries: SummaryItem[], date: string): string {
  const itemsHtml = summaries
    .slice(0, 10)
    .map(
      (item) => `
    <div style="margin-bottom: 24px; padding: 16px; border: 1px solid #e5e7eb; border-radius: 8px;">
      <h3 style="margin: 0 0 8px; color: #1f2937;">
        <a href="${item.url}" style="color: #2563eb; text-decoration: none;">${item.title}</a>
      </h3>
      <p style="margin: 0 0 8px; font-size: 13px; color: #6b7280;">Source: ${item.source}</p>
      <p style="margin: 0 0 12px; color: #374151; line-height: 1.6;">${item.summary}</p>
      ${
        item.keyPoints.length > 0
          ? `
        <ul style="margin: 0; padding-left: 20px; color: #4b5563;">
          ${item.keyPoints.map((point) => `<li style="margin-bottom: 4px;">${point}</li>`).join('')}
        </ul>
      `
          : ''
      }
    </div>
  `
    )
    .join('')

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; max-width: 700px; margin: 0 auto; padding: 20px; background-color: #f9fafb;">
      <div style="background: white; padding: 32px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
        <h1 style="margin: 0 0 8px; color: #111827; font-size: 28px;">AI Daily</h1>
        <p style="margin: 0 0 24px; color: #6b7280; font-size: 14px;">${date}</p>

        <div style="border-top: 1px solid #e5e7eb; padding-top: 24px;">
          ${itemsHtml}
        </div>

        <div style="border-top: 1px solid #e5e7eb; margin-top: 24px; padding-top: 16px;">
          <p style="margin: 0; font-size: 12px; color: #9ca3af; text-align: center;">
            <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'https://ai-news.com'}" style="color: #2563eb;">Visit Website</a> |
            <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'https://ai-news.com'}/unsubscribe" style="color: #2563eb;">Unsubscribe</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `
}

// Feishu Webhook
async function sendFeishu(summaries: SummaryItem[]) {
  const webhookUrl = process.env.FEISHU_WEBHOOK_URL

  if (!webhookUrl) {
    console.log('FEISHU_WEBHOOK_URL not set, skipping Feishu notification.')
    return
  }

  const date = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const topItems = summaries.slice(0, 5)

  const content = {
    msg_type: 'interactive',
    card: {
      header: {
        title: {
          tag: 'plain_text',
          content: `AI Daily | ${date}`,
        },
        template: 'blue',
      },
      elements: topItems.map((item) => ({
        tag: 'div',
        text: {
          tag: 'lark_md',
          content: `**${item.title}**\n${item.summary}\n[Read more](${item.url})`,
        },
      })),
    },
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(content),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Feishu API error: ${response.status} - ${errorText}`)
    }

    console.log('Feishu notification sent successfully')
  } catch (error) {
    console.error('Feishu send error:', error instanceof Error ? error.message : 'Unknown error')
  }
}

async function main() {
  console.log('Starting send...\n')

  const summariesPath = path.join(process.cwd(), 'public', 'data', 'summaries.json')

  if (!fs.existsSync(summariesPath)) {
    console.error('Error: summaries.json not found. Run summarize.ts first.')
    process.exit(1)
  }

  const data: SummariesResult = JSON.parse(fs.readFileSync(summariesPath, 'utf-8'))
  console.log(`Loaded ${data.summaries.length} summaries\n`)

  await sendEmail(data.summaries)
  await sendFeishu(data.summaries)

  console.log('\nSend complete!')
}

main().catch(console.error)

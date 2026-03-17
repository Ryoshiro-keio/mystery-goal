import { NextRequest, NextResponse } from 'next/server'
import { appendRow, ensureHeader } from '@/lib/sheets'

const PASSWORD = 'YUKICHI'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { team, answer } = body as { team: string; answer: string }

    if (!answer || typeof answer !== 'string') {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
    }

    const correct = answer.toUpperCase() === PASSWORD
    const timestamp = new Date().toLocaleString('ja-JP', {
      timeZone: 'Asia/Tokyo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })

    // ヘッダー確認 & 行追加
    await ensureHeader()
    await appendRow(timestamp, team || '未入力', answer.toUpperCase(), correct)

    return NextResponse.json({ success: true, correct })
  } catch (err) {
    console.error('Sheets API error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

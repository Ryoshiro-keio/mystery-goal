import { google } from 'googleapis'

const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID!
const SHEET_NAME = 'Sheet1'

function getAuth() {
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!
  // Vercelでは\nがそのまま文字列として渡されるため置換が必要
  const privateKey = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n')

  return new google.auth.GoogleAuth({
    credentials: {
      client_email: clientEmail,
      private_key: privateKey,
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
}

export async function appendRow(
  timestamp: string,
  team: string,
  answer: string,
  correct: boolean
) {
  const auth = getAuth()
  const sheets = google.sheets({ version: 'v4', auth })

  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET_NAME}!A:D`,
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: {
      values: [[timestamp, team, answer, correct ? '正解' : '不正解']],
    },
  })
}

export async function ensureHeader() {
  const auth = getAuth()
  const sheets = google.sheets({ version: 'v4', auth })

  // A1セルを確認してヘッダーがなければ追加
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `${SHEET_NAME}!A1`,
  })

  const firstCell = res.data.values?.[0]?.[0]
  if (!firstCell || firstCell !== 'タイムスタンプ') {
    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `${SHEET_NAME}!A1:D1`,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [['タイムスタンプ', '班名', '入力コード', '結果']],
      },
    })
  }
}

# 三学部合同教育 謎解きゲーム — SYSTEM RECOVERY TERMINAL

三学部合同教育の謎解きゲーム最終ステージ用パスワード認証システムです。

## 機能

- 班名とアクセスコード（7文字）の入力フォーム
- 正解時：全画面 GOAL 表示 + 花火アニメーション + 「病院のシステムが完全復帰しました」
- 不正解時：エラー表示 + シェイクアニメーション
- バックエンド：Google スプレッドシートへのタイムスタンプ付き記録

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. Google Cloud / Sheets API の準備

1. [Google Cloud Console](https://console.cloud.google.com/) でプロジェクトを作成
2. Google Sheets API を有効化
3. サービスアカウントを作成し、JSON キーをダウンロード
4. 記録先スプレッドシートをサービスアカウントのメールアドレスと共有（編集者権限）

### 3. 環境変数の設定

`.env.example` を `.env.local` にコピーして値を設定：

```bash
cp .env.example .env.local
```

`GOOGLE_SERVICE_ACCOUNT_BASE64` には、ダウンロードした JSON キーを Base64 エンコードした文字列を設定：

```bash
base64 -i service-account-key.json | tr -d '\n'
```

### 4. 開発サーバーの起動

```bash
npm run dev
```

## Vercel へのデプロイ

Vercel のプロジェクト設定 > Environment Variables に以下を追加：

| 変数名 | 値 |
|--------|-----|
| `GOOGLE_SERVICE_ACCOUNT_BASE64` | サービスアカウント JSON の Base64 文字列 |
| `SPREADSHEET_ID` | スプレッドシートの ID |
| `SHEET_NAME` | シート名（デフォルト: `Sheet1`） |

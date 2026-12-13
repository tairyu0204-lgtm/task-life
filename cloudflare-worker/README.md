# TASK LIFE AI画像認識 Worker

写真から課題名・教科・期限・メモを抽出するWorkerです。APIキーはCloudflareのSecretに保存し、GitHubには置きません。

## セットアップ
1. Cloudflare Workers & Pagesで新しいWorkerを作り、このフォルダの `worker.js` をデプロイします。
2. WorkerのSettings → Variables and SecretsでSecret `OPENAI_API_KEY` を追加します。
3. 必要なら通常の変数 `OPENAI_MODEL` に `gpt-4.1-mini` を設定します。
4. Worker URLを `index.html` の `AI_OCR_ENDPOINT` に設定してGitHub Pagesへ反映します。

OpenAI APIはChatGPTの契約とは別で、APIキーと利用可能なAPI課金設定が必要になる場合があります。キーをブラウザやGitHubに置かないでください。写真は認識のためOpenAI APIへ送信されます。個人情報や他人の顔が写った写真は避け、結果を確認・修正してから保存してください。
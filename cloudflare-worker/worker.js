const ORIGIN = "https://tairyu0204-lgtm.github.io";
const respond = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": ORIGIN, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin" } });
export default {
 async fetch(request, env) {
  const origin = request.headers.get("Origin");
  if (origin && origin !== ORIGIN) return respond({ error: "許可されていないアクセスです。" }, 403);
  if (request.method === "OPTIONS") return new Response(null, { headers: { "Access-Control-Allow-Origin": ORIGIN, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" } });
  if (request.method !== "POST") return respond({ error: "POST only" }, 405);
  if (!env.OPENAI_API_KEY) return respond({ error: "サーバーにAPIキーが設定されていません。" }, 503);
  let body; try { body = await request.json(); } catch { return respond({ error: "送信データが不正です。" }, 400); }
  const image = body && body.image;
  if (typeof image !== "string" || image.length > 11000000 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image)) return respond({ error: "画像形式が不正か、サイズが大きすぎます。" }, 400);
  const prompt = "学校課題の写真を読み取ります。黒板・ホワイトボードの手書き、プリントの印刷文字と書き込み、教科書・ワークのページや問題番号を対象にします。写真にある情報だけを使い、期限や教科を推測しないでください。読み取れない項目は空文字。nameは短い課題名。subjectは数学/英語/国語/理科/社会/専門/その他。dueは明記された期限だけYYYY-MM-DD。memoには範囲・ページ・問題番号・先生の指示。JSONだけで {\"name\":\"...\",\"subject\":\"...\",\"due\":\"\",\"memo\":\"...\"} を返す。";
  try {
   const upstream = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { "Authorization": "Bearer " + env.OPENAI_API_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ model: env.OPENAI_MODEL || "gpt-4.1-mini", input: [{ role: "user", content: [{ type: "input_text", text: prompt }, { type: "input_image", image_url: image, detail: "high" }] }], max_output_tokens: 700 }) });
   const result = await upstream.json();
   if (!upstream.ok) return respond({ error: "画像認識サービスでエラーが発生しました。設定を確認してください。" }, 502);
   const output = (result.output || []).flatMap(x => x.content || []).filter(x => x.type === "output_text").map(x => x.text).join("\n");
   const parsed = JSON.parse(output.replace(/^\s*```json\s*/i, "").replace(/\s*```\s*$/, ""));
   const subjects = ["数学","英語","国語","理科","社会","専門","その他"];
   return respond({ name: String(parsed.name || "").slice(0,120), subject: subjects.includes(parsed.subject) ? parsed.subject : "その他", due: /^\d{4}-\d{2}-\d{2}$/.test(parsed.due || "") ? parsed.due : "", memo: String(parsed.memo || "").slice(0,3000) });
  } catch { return respond({ error: "AIの応答を処理できませんでした。" }, 502); }
 }
};
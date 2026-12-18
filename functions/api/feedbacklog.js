// GET /api/feedbacklog?key=<FINDLOG_KEY> —— 站长拉取反馈存档（新网站推荐/假网站反馈），按时间倒序。
// 与 /api/findlog 共用 FINDLOG_KEY；未配置时返回 not_configured。
export async function onRequestGet(context) {
  const { request, env } = context;
  try {
    if (!env || !env.FINDLOG_KEY) return json({ ok: false, msg: "not_configured" }, 503);
    const url = new URL(request.url);
    if (url.searchParams.get("key") !== env.FINDLOG_KEY) return json({ ok: false, msg: "forbidden" }, 403);
    const kv = env.RGW_KV || env.RGW_kv;
    if (!kv) return json({ ok: false, msg: "no_kv" }, 503);
    const list = await kv.list({ prefix: "feedback:", limit: 500 });
    const records = [];
    for (const k of list.keys || []) {
      try {
        const rec = JSON.parse((await kv.get(k.name)) || "null");
        if (rec) records.push(rec);
      } catch (e) { /* 跳过坏记录 */ }
    }
    records.sort((a, b) => (b.ts || 0) - (a.ts || 0));
    return json({ ok: true, total: records.length, records });
  } catch (e) {
    return json({ ok: false, msg: "error" }, 500);
  }
}

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { "Content-Type": "application/json" },
  });
}

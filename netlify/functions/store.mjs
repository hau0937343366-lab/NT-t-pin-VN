import { getStore } from "@netlify/blobs";

const KEY_OK = /^(nt\/c\d{1,2}|meta\/notes)$/;
const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export default async (req) => {
  // Mật khẩu (tuỳ chọn): đặt biến môi trường ACCESS_KEY trên Netlify để bắt buộc nhập mật khẩu
  const need = Netlify.env.get("ACCESS_KEY");
  if (need && req.headers.get("x-access-key") !== need) return json({ error: "unauthorized" }, 401);

  const store = getStore({ name: "nghiemthu", consistency: "strong" });
  const url = new URL(req.url);

  if (req.method === "GET") {
    const prefix = url.searchParams.get("prefix");
    if (prefix) {
      if (prefix !== "nt/") return json({ error: "bad prefix" }, 400);
      const { blobs } = await store.list({ prefix });
      const docs = await Promise.all(
        blobs.map(async (b) => ({ id: b.key.slice(prefix.length), data: await store.get(b.key, { type: "json" }) }))
      );
      return json({ docs });
    }
    const key = url.searchParams.get("key");
    if (!KEY_OK.test(key || "")) return json({ error: "bad key" }, 400);
    return json({ data: await store.get(key, { type: "json" }) });
  }

  if (req.method === "POST") {
    let body;
    try { body = await req.json(); } catch { return json({ error: "bad json" }, 400); }
    const key = body?.key, data = body?.data;
    if (!KEY_OK.test(key || "") || typeof data !== "object" || data === null) return json({ error: "bad request" }, 400);

    if (data.patch !== undefined) {
      // Gộp thay đổi theo từng trạm vào nhóm dữ liệu (không ghi đè trạm của người khác)
      if (!/^nt\/c\d{1,2}$/.test(key) || typeof data.patch !== "object" || data.patch === null) return json({ error: "bad patch" }, 400);
      const entries = Object.entries(data.patch);
      const bad = entries.length > 3000 || entries.some(([id, v]) => !/^[A-Za-z0-9_.-]{1,40}$/.test(id) || id === "__proto__" || (v !== null && (typeof v !== "object" || Array.isArray(v))));
      if (bad) return json({ error: "bad patch" }, 400);
      const has = (v) => v && Object.keys(v).length > 0;
      for (let i = 0; i < 12; i++) {
        // Ghi có điều kiện: chỉ ghi nếu nhóm dữ liệu chưa bị ai thay đổi kể từ lúc đọc
        const have = typeof store.getWithMetadata === "function";
        const m = have ? await store.getWithMetadata(key, { type: "json" }) : null;
        const cur = (m ? m.data : await store.get(key, { type: "json" })) || {};
        const d = cur.d && typeof cur.d === "object" ? cur.d : {};
        for (const [id, v] of entries) { if (has(v)) d[id] = v; else delete d[id]; }
        const opts = m ? (m.etag ? { onlyIfMatch: m.etag } : {}) : have ? { onlyIfNew: true } : {};
        const r = await store.setJSON(key, { d, t: Date.now() }, opts);
        if (r && r.modified === false) { await new Promise((ok) => setTimeout(ok, 20 + Math.random() * 80)); continue; }
        // Đọc lại để chắc chắn dữ liệu đã nằm trong kho (phòng khi thư viện không hỗ trợ ghi có điều kiện)
        const chk = ((await store.get(key, { type: "json" })) || {}).d || {};
        if (entries.every(([id, v]) => (has(v) ? JSON.stringify(chk[id]) === JSON.stringify(v) : !(id in chk)))) return json({ ok: true });
      }
      return json({ error: "conflict" }, 409);
    }

    await store.setJSON(key, data);
    return json({ ok: true });
  }

  return json({ error: "method not allowed" }, 405);
};

export const config = { path: "/api/store" };

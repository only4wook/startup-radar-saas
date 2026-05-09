// ============================================================
// /api/cron/daily — Vercel Cron 매일 00:00 UTC = 09:00 KST
// 1) Google News RSS 8쿼리 수집
// 2) announcements_cache upsert
// 3) active 구독 사용자별로 점수 계산 + 임계점수 통과만 메일·텔레그램 발송
// ============================================================
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

const QUERIES = [
  "예비창업패키지 모집",
  "창업중심대학 모집",
  "초기창업패키지 모집",
  "TIPS 모집공고",
  "창업진흥원 공고",
  "지자체 예비창업자 지원",
];

const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/124";

export default async function handler(req, res) {
  // Vercel Cron 인증
  if (req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  // 1) 라이브 수집
  const items = [];
  for (const q of QUERIES) {
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=ko&gl=KR&ceid=KR:ko`;
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA } });
      const xml = await r.text();
      items.push(...parseRss(xml).filter(isRelevant).map(it => toCacheRow(it, q)));
    } catch (e) {
      console.error(`[gnews][${q}]`, e.message);
    }
  }
  // dedupe by id
  const byId = new Map();
  for (const it of items) byId.set(it.id, it);
  const fresh = [...byId.values()];

  // 2) cache upsert
  if (fresh.length) {
    const { error } = await supabase.from("announcements_cache").upsert(fresh, { onConflict: "id" });
    if (error) console.error("[cache upsert]", error.message);
  }

  // 3) 구독자별 발송
  const { data: subs } = await supabase
    .from("subscriptions")
    .select("user_id, profiles(email, oneliner, keywords, domain, region, stage), notify_settings(email, email_enabled, telegram_chat_id, telegram_enabled, threshold)")
    .eq("status", "active")
    .gte("expires_at", new Date().toISOString());

  let sent = 0;
  for (const s of subs || []) {
    try { await processUser(s, fresh); sent++; } catch (e) { console.error("[user]", e.message); }
  }

  return res.status(200).json({ ok: true, fetched: fresh.length, users_processed: sent });
}

// ---------------- helpers ----------------

function parseRss(xml) {
  const items = [];
  const re = /<item>([\s\S]+?)<\/item>/g;
  let m;
  while ((m = re.exec(xml))) {
    const raw = m[1];
    const grab = t => {
      const x = new RegExp(`<${t}[^>]*>([\\s\\S]*?)<\\/${t}>`).exec(raw);
      return x ? x[1].replace(/^<!\[CDATA\[|\]\]>$/g, "").trim() : "";
    };
    items.push({
      title: grab("title"),
      link: grab("link"),
      pubDate: grab("pubDate"),
      source: grab("source").replace(/<[^>]+>/g, "").trim(),
    });
  }
  return items;
}

function isRelevant(it) {
  const t = it.title || "";
  if (/(채용|결과 발표)/.test(t) && !/모집/.test(t)) return false;
  return /(모집|공고|지원|신청)/.test(t);
}

function toCacheRow(it, query) {
  const id = "LIVE-" + sha1(it.link).slice(0, 10);
  return {
    id,
    title: it.title,
    agency: classify(it.title).agency + (it.source ? ` · ${it.source}` : ""),
    support_type: classify(it.title).support,
    target: classify(it.title).target,
    url: it.link,
    open_date: rfc822ToDate(it.pubDate),
    source_publisher: it.source,
    source_query: query,
    raw: it,
    fetched_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

function classify(t) {
  let support = "사업화/지원";
  if (/(R&D|연구|기술개발)/.test(t)) support = "R&D";
  else if (/바우처/.test(t)) support = "바우처";
  else if (/(시제품|제작)/.test(t)) support = "시제품";
  else if (/TIPS/.test(t)) support = "R&D + 멘토링";

  let agency = "기타";
  if (/(중소벤처기업부|중기부)/.test(t)) agency = "중소벤처기업부";
  else if (/(창업진흥원|창진원)/.test(t)) agency = "창업진흥원";
  else if (/(산업통상자원부|산업부)/.test(t)) agency = "산업통상자원부";
  else if (/(과학기술정보통신부|과기부)/.test(t)) agency = "과학기술정보통신부";
  else if (/(서울|경기|인천|부산|대구|광주|대전|울산|세종|충|전|경북|경남|강원|제주)/.test(t)) agency = "지자체";

  let target = "공고문 참조";
  if (/예비창업/.test(t)) target = "예비창업자";
  else if (/초기창업/.test(t)) target = "창업 3년 이내";
  else if (/재도전/.test(t)) target = "재창업자";

  return { support, agency, target };
}

function rfc822ToDate(s) { try { return new Date(s).toISOString().slice(0, 10); } catch { return null; } }
async function sha1(s) {
  const enc = new TextEncoder();
  const buf = await crypto.subtle.digest("SHA-1", enc.encode(s));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function processUser(sub, fresh) {
  const profile = sub.profiles || {};
  const settings = sub.notify_settings || {};
  const threshold = settings.threshold ?? 50;

  // 점수 계산 (룰 기반 — grader.ts 의 simplified 버전)
  const scored = fresh.map(a => ({ ...a, score: scoreFor(a, profile) }))
                      .filter(a => a.score >= threshold);

  // 이미 보낸 ID 제외
  const ids = scored.map(a => a.id);
  const { data: already } = await supabase
    .from("user_announcements").select("announcement_id")
    .eq("user_id", sub.user_id).in("announcement_id", ids);
  const sentSet = new Set((already || []).map(x => x.announcement_id));
  const newOnes = scored.filter(a => !sentSet.has(a.id)).slice(0, 8);
  if (!newOnes.length) return;

  // user_announcements 기록
  await supabase.from("user_announcements").upsert(
    newOnes.map(a => ({
      user_id: sub.user_id,
      announcement_id: a.id,
      expected_score: a.score,
      priority: a.score >= 80 ? "high" : a.score >= 60 ? "mid" : "low",
      notified_at: new Date().toISOString(),
    })),
    { onConflict: "user_id,announcement_id" }
  );

  // 발송
  let emailErr = null, tgErr = null;
  if (settings.email_enabled && settings.email) {
    try { await sendEmail(settings.email, newOnes, profile); }
    catch (e) { emailErr = e.message; }
  }
  if (settings.telegram_enabled && settings.telegram_chat_id) {
    try { await sendTelegram(settings.telegram_chat_id, newOnes); }
    catch (e) { tgErr = e.message; }
  }

  await supabase.from("daily_runs").insert({
    user_id: sub.user_id,
    new_ids: newOnes.map(a => a.id),
    email_sent: !emailErr && settings.email_enabled,
    telegram_sent: !tgErr && settings.telegram_enabled,
    email_error: emailErr,
    telegram_error: tgErr,
  });
}

function scoreFor(a, profile) {
  let s = 45;
  const text = `${a.title} ${a.target} ${a.support_type} ${a.agency}`.toLowerCase();
  const stage = profile.stage || "pre";
  if (stage === "pre" && /예비창업/.test(text)) s += 22;
  if (stage === "0to3" && /(초기창업|3년)/.test(text)) s += 22;
  const dom = {
    ai: ["ai","인공지능","saas","llm","데이터"],
    bio: ["바이오","헬스","의료"],
    hw: ["시제품","하드웨어","제조"],
    esg: ["esg","친환경"],
  }[profile.domain] || [];
  for (const k of dom) if (text.includes(k)) s += 4;
  for (const k of (profile.keywords || "").split(",")) {
    const kk = k.trim().toLowerCase();
    if (kk && text.includes(kk)) s += 3;
  }
  return Math.max(0, Math.min(100, s));
}

async function sendEmail(to, items, profile) {
  const html = renderEmail(items, profile);
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM,
      to,
      subject: `📡 ${new Date().toISOString().slice(0,10)} 오늘의 공고 ${items.length}건`,
      html,
    }),
  });
  if (!r.ok) throw new Error("Resend " + r.status);
}

async function sendTelegram(chatId, items) {
  const lines = [`📡 *오늘의 공고 ${items.length}건*\n`];
  for (const a of items.slice(0, 5)) {
    lines.push(`🏛 *${a.title}*\n   예상 ${a.score}점\n   ${a.url}\n`);
  }
  const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: lines.join("\n"), parse_mode: "Markdown", disable_web_page_preview: true }),
  });
  if (!r.ok) throw new Error("Telegram " + r.status);
}

function renderEmail(items, profile) {
  const cards = items.map(a => `
    <div style="border:1px solid #e5e7eb;border-radius:10px;padding:14px;margin:10px 0">
      <div style="font-size:12px;color:#0a5cff;font-weight:600">예상 ${a.score}점 · ${a.priority || ""}</div>
      <h3 style="margin:6px 0 4px;font-size:15px">${a.title}</h3>
      <div style="font-size:12px;color:#6b7280">${a.agency || ""} · ${a.support_type || ""}</div>
      <a href="${a.url}" style="font-size:12px;color:#0a5cff">원문 →</a>
    </div>`).join("");
  return `<html><body style="font-family:-apple-system,sans-serif;max-width:640px;margin:0 auto;padding:24px;color:#111">
    <h2>📡 오늘의 공고</h2>
    <p style="color:#6b7280;font-size:13px">프로필: ${profile.oneliner || "(미설정)"}</p>
    ${cards}
  </body></html>`;
}

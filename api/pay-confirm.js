// ============================================================
// /api/pay/confirm
// 토스페이먼츠 결제 확정 → Supabase subscriptions.status='active'
// 호출 시점: pay.html → 토스 결제창 success_url → success.html 진입 직전
// ============================================================
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,        // RLS 우회 (서버키)
  { auth: { persistSession: false } }
);

const PLAN_DAYS = { trial7: 7, monthly: 30, team: 30 };
const PLAN_AMOUNT = { trial7: 3000, monthly: 9900, team: 0 /* 협의 */ };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });

  const { paymentKey, orderId, amount, plan = "trial7", email } = req.body || {};
  if (!paymentKey || !orderId || !amount) {
    return res.status(400).json({ error: "Missing payment fields" });
  }

  // 1) 토스 confirm — 위변조 방지
  const tossRes = await fetch("https://api.tosspayments.com/v1/payments/confirm", {
    method: "POST",
    headers: {
      "Authorization": "Basic " + Buffer.from(process.env.TOSS_SECRET_KEY + ":").toString("base64"),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ paymentKey, orderId, amount }),
  });
  const tossJson = await tossRes.json();
  if (!tossRes.ok) {
    return res.status(400).json({ error: "Toss confirm failed", detail: tossJson });
  }

  // 2) 금액 일치 검증 (클라이언트 위조 방지)
  const expectedAmount = PLAN_AMOUNT[plan];
  if (expectedAmount && tossJson.totalAmount !== expectedAmount) {
    return res.status(400).json({ error: "Amount mismatch", expected: expectedAmount, got: tossJson.totalAmount });
  }

  // 3) 사용자 식별 (이메일로) — 없으면 magic-link 발송
  let userId;
  const { data: existing } = await supabase
    .from("profiles").select("user_id").eq("email", email).maybeSingle();
  if (existing) {
    userId = existing.user_id;
  } else {
    // magic-link 회원가입 (passwordless)
    const { data: invite, error: invErr } = await supabase.auth.admin.inviteUserByEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/app/`,
    });
    if (invErr) return res.status(500).json({ error: "Invite failed", detail: invErr.message });
    userId = invite.user.id;
  }

  // 4) 구독 활성화 (upsert)
  const days = PLAN_DAYS[plan] || 7;
  const expiresAt = new Date(Date.now() + days * 86400_000).toISOString();

  const { error: subErr } = await supabase.from("subscriptions").upsert({
    user_id: userId,
    status: "active",
    plan,
    amount_krw: tossJson.totalAmount,
    toss_payment_key: paymentKey,
    toss_order_id: orderId,
    paid_at: new Date().toISOString(),
    expires_at: expiresAt,
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id" });

  if (subErr) return res.status(500).json({ error: "Subscription save failed", detail: subErr.message });

  return res.status(200).json({
    ok: true,
    plan,
    expires_at: expiresAt,
    message: "결제 확정 + 잠금해제 완료. 입력하신 이메일로 로그인 링크를 보냈습니다.",
  });
}

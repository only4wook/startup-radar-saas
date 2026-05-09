# 배포 가이드 — Vercel + Supabase + Toss

> 처음부터 끝까지 따라하면 **45분 안에 startup-radar.app 운영 시작**.
> 비개발자도 가능하도록 클릭 단위로 적었습니다.

---

## 사전 준비 (10분)

| 서비스 | 필요한 것 | 비용 | 가입 |
|-------|---------|-----|------|
| GitHub | 계정 + 빈 레포 1개 | 무료 | github.com |
| Vercel | 계정 (GitHub 로그인) | 무료 | vercel.com |
| Supabase | 계정 + Seoul 리전 프로젝트 | 무료 시작 | supabase.com |
| Toss Payments | 가맹점 신청 | 정산 시 2.9% | tosspayments.com |
| Resend | 계정 + 도메인 인증 | 무료 3,000통/월 | resend.com |
| 도메인 | startup-radar.app 같은 도메인 | 연 ₩20,000 | 가비아 / Cloudflare Registrar |

---

## 1단계 — GitHub 레포 푸시 (5분)

```bash
cd startup-radar-saas
git init
git add .
git commit -m "feat: initial saas scaffold"
git branch -M main
git remote add origin https://github.com/<본인>/startup-radar-saas.git
git push -u origin main
```

---

## 2단계 — Supabase 프로젝트 (8분)

1. supabase.com → "New project"
2. **Region: Seoul (ap-northeast-2)** 필수 (한국 사용자 응답 속도)
3. DB 비밀번호는 1Password 등에 저장
4. 프로젝트 생성 완료 후 좌측 **SQL Editor** → "New query"
5. `supabase/schema.sql` 통째로 붙여넣기 → **Run**
6. 좌측 **Settings → API** 에서 다음 3개 값 복사:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` `public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` `secret` key → `SUPABASE_SERVICE_ROLE_KEY`

> ⚠ `service_role` 키는 **서버에서만** 사용. 클라이언트 코드에 절대 노출 X.

---

## 3단계 — Toss Payments 연동 (12분)

1. tosspayments.com → 회원가입 → 가맹점 정보 입력
2. **테스트 모드** 키 발급 받기:
   - `테스트 클라이언트 키` → `TOSS_CLIENT_KEY`
   - `테스트 시크릿 키` → `TOSS_SECRET_KEY`
3. 라이브 모드 전환은 사업자등록증·통장사본 제출 후 (1~3 영업일)
4. 결제창 호출 코드 구조:

```javascript
// pay.html 안의 결제 핸들러를 실제 모드로 전환
import { loadTossPayments } from "@tosspayments/payment-sdk";
const tossPayments = await loadTossPayments(process.env.TOSS_CLIENT_KEY);
await tossPayments.requestPayment("카드", {
  amount: 3000,
  orderId: "SR-" + Date.now(),
  orderName: "Startup Radar 7일 패스",
  customerEmail: email,
  successUrl: window.location.origin + "/pay/success.html",
  failUrl: window.location.origin + "/pay.html",
});
```

5. 토스 → success_url 진입 시 query 로 `paymentKey, orderId, amount` 도착
6. 그 즉시 `/api/pay/confirm` 호출 → 토스 confirm + Supabase subscriptions.status='active'

---

## 4단계 — Resend 메일 (5분)

1. resend.com 가입 → "Add Domain" → `startup-radar.app`
2. DNS 레코드 4개 (SPF / DKIM 2개 / DMARC) 도메인사에 등록
3. 인증 완료 (5~30분) → API Key 발급 → `RESEND_API_KEY`
4. `RESEND_FROM=Startup Radar <radar@startup-radar.app>`

> 도메인 인증 전에는 onboarding@resend.dev 로 발송 가능 (테스트용).

---

## 5단계 — Telegram Bot (선택, 5분)

1. 텔레그램에서 @BotFather → `/newbot` → 봇 이름 입력 → 토큰 복사 → `TELEGRAM_BOT_TOKEN`
2. 봇과 대화 시작 → @getmyid_bot 으로 chat_id 확인
3. 사용자별 chat_id 는 setup wizard 에서 각자 입력 (공통 토큰만 .env)

---

## 6단계 — Vercel 배포 (10분)

1. vercel.com → "Add New" → "Project" → 위 GitHub 레포 선택
2. Framework Preset: **Other** (정적 + serverless 함수)
3. **Settings → Environment Variables** 에 `.env.example` 의 모든 키 등록
4. **Settings → Domains** → `startup-radar.app` 추가 + DNS A/CNAME 등록
5. **Settings → Cron Jobs** 자동 등록 확인 (vercel.json 의 `crons` 섹션):
   - `/api/cron/daily` — 매일 00:00 UTC (= 09:00 KST)
6. **Deployments** → "Redeploy" 한 번 더 (env 반영)

---

## 7단계 — 동작 확인 체크리스트

| 항목 | 확인 방법 |
|-----|----------|
| 홈페이지 | https://startup-radar.app 접속 |
| 가격 페이지 | /pricing.html → 3개 플랜 표시 |
| 결제 | /pay.html → 토스 테스트 카드 (4330-1234-1234-1234, 12/30, 123) |
| 결제 후 잠금해제 | /pay/success.html → "결제 완료" + 7일 카운트다운 |
| Supabase 기록 | Table editor → subscriptions 에 row 1개 status=active |
| 매일 크론 | Vercel → Logs → /api/cron/daily 가 매일 한 번 실행되는지 |
| 메일 발송 | Resend Dashboard → Logs → "Sent" 로그 |
| 텔레그램 | 봇 채팅에 09:00 (KST) 알림 도착 |

---

## 운영 팁

- **결제 실패 디버깅**: Vercel Logs 에서 `/api/pay/confirm` 의 `Toss confirm failed` 응답 본문 확인.
- **메일 스팸 처리**: SPF·DKIM·DMARC 정상이어도 첫 1주는 발송 평판 쌓이는 중. Resend 의 "Warm-up" 모드 활용.
- **무료 티어 한도**: Vercel Hobby 100GB 대역폭 / Supabase Free 8GB DB. 1만 MAU 까지는 무료. 초과 시 Pro 로 전환 (Vercel ₩28,000 + Supabase ₩35,000).
- **데이터 백업**: Supabase 자동 PITR 7일. 주 1회 `pg_dump` 로 본인 노트북에 보관 권장.

---

## 비상 대응

| 문제 | 1차 조치 |
|-----|--------|
| 사이트 다운 | Vercel Dashboard → Deployments → 직전 배포 "Promote" |
| 결제 안 됨 | Toss → 가맹점센터 → "결제 모듈 점검 일정" 확인 |
| 메일 미발송 | Resend Logs → Bounce/Spam 비율 확인 |
| 사용자 환불 요청 | `/api/admin/refund` (운영자용 — 본 가이드 범위 밖) |

---

## 다음 단계

- [ ] Next.js App Router 로 점진적 마이그레이션 (현재는 정적 + 서버리스)
- [ ] Supabase Auth 매직링크 + 카카오 OAuth 추가
- [ ] 합·불 사례 DB 1만건 확장 (현재 4,200건)
- [ ] 정밀 분석 모드 (Anthropic Claude 호출, 월간 멤버십 한정)

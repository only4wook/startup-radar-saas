# Supabase 5분 셋업 (테스트 모드)

> 토스 연동은 일단 빼두고, **회원가입 + 가채점 기록 저장**까지 작동하는 상태를 만드는 가이드.
> 가채점 자체는 Supabase 없이도 브라우저에서 100% 작동합니다 — Supabase는 "기록을 저장하고 다음에 다시 보고 싶을 때" 필요.

---

## 1. 프로젝트 생성 (3분)

1. [supabase.com/dashboard](https://supabase.com/dashboard) → "New project"
2. 입력 항목:
   - Organization: 본인 계정
   - Name: `startup-radar`
   - Database Password: 자동생성 → 1Password 등에 저장
   - Region: **Northeast Asia (Seoul)** ← 한국 사용자 응답 속도
   - Plan: Free (무료, 8GB)
3. "Create new project" → 완성까지 약 90초 대기

## 2. 스키마 적용 (30초)

1. 왼쪽 메뉴 → **SQL Editor** → "New query"
2. 본 레포의 [`supabase/schema.sql`](supabase/schema.sql) 파일을 통째로 복사
3. 붙여넣기 → 우측 하단 **Run** (또는 ⌘+Enter)
4. 콘솔에 "Success. No rows returned" 표시되면 완료

> 8개 테이블 + RLS 정책 + 자동 트리거가 한 번에 생성됩니다.

## 3. API 키 복사 (1분)

1. 왼쪽 메뉴 → **Settings** → **API**
2. 복사할 3개:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` `public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` `secret` key → `SUPABASE_SERVICE_ROLE_KEY` ⚠️ 절대 외부 노출 금지

## 4. Vercel 환경변수 등록 (1분)

```bash
cd startup-radar-saas

# 본인 노트북에서 한 번만
vercel env add NEXT_PUBLIC_SUPABASE_URL production
# (붙여넣기 → Enter)

vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
# (붙여넣기 → Enter)

vercel env add SUPABASE_SERVICE_ROLE_KEY production
# (붙여넣기 → Enter)

# 적용을 위해 재배포
vercel deploy --prod --yes
```

또는 Vercel Dashboard → Project → Settings → Environment Variables 에서 GUI로 입력.

## 5. 동작 확인

1. https://startup-radar-saas.vercel.app/pay 접속
2. 이메일 입력 → "🎁 무료로 통과 →" 클릭
3. 결제 완료 페이지 진입
4. Supabase Dashboard → Table editor → `subscriptions` 테이블에 row 1개 추가됐는지 확인

> 현재 `pay-confirm.js` 는 토스 키가 없으면 자동 우회 — 이메일만 받아도 OK.

---

## 다음 단계 (선택)

- **이메일 자동 발송**: Resend 가입 → API 키 → `RESEND_API_KEY` 환경변수 추가
- **텔레그램 알림**: BotFather 봇 만들기 → `TELEGRAM_BOT_TOKEN` 추가
- **매일 09시 크론**: 위 2개 환경변수가 들어가면 `vercel.json` 의 cron 자동 활성

각 단계는 [DEPLOY.md](DEPLOY.md) 참고.

# Startup Radar — SaaS 사업화 패키지

> 합격선과의 거리, ₩3,000으로 측정합니다.
> Vercel + Supabase + Toss Payments 위에 30분 안에 배포 가능한 사업 가능 형태.

---

## 폴더 구조

```
startup-radar-saas/
├── index.html              # 홈페이지 (Apple-tier, ₩3,000 메시지 전면)
├── pricing.html            # 가격 (트라이얼 / 월간 / 팀)
├── pay.html                # 결제 (토스페이먼츠 톤)
├── pay/success.html        # 결제 완료 + 7일 카운트다운 + 영수증 + 리퍼럴
├── ir.html                 # IR 덱 12장 (← / →)
├── exec.html               # 임원 5명 시각 (CEO·CTO·CGO·CMO·COO)
│
├── api/                    # Vercel Serverless Functions
│   ├── pay-confirm.js      # 토스 confirm + Supabase 활성화
│   └── cron-daily.js       # 매일 09시 (KST) 수집·점수·발송
│
├── supabase/
│   └── schema.sql          # 8개 테이블 + RLS + 트리거
│
├── assets/
│   ├── style.css           # 사이트 디자인 시스템
│   └── deck.css            # IR 덱 슬라이드 스타일
│
├── vercel.json             # cleanUrls + headers + cron + rewrites
├── .env.example            # 환경변수 11개
├── DEPLOY.md               # 45분 배포 가이드
└── README.md               # 이 파일
```

---

## 빠른 둘러보기

| 파일 | 무엇 | 어떻게 보기 |
|------|------|----------|
| [index.html](index.html) | 홈페이지 | 브라우저에서 열기 |
| [pricing.html](pricing.html) | 가격 | 브라우저에서 열기 |
| [pay.html](pay.html) | 결제 | `?plan=trial` or `?plan=monthly` |
| [pay/success.html](pay/success.html) | 결제 완료 | `?orderId=X&amount=3000` |
| [ir.html](ir.html) | IR 덱 | 좌우 화살표로 이동 (12장) |
| [exec.html](exec.html) | 기업소개 | 좌측 목차로 이동 |
| [DEPLOY.md](DEPLOY.md) | 배포 가이드 | 마크다운으로 읽기 |

---

## 비즈니스 한 줄 요약

| 항목 | 값 |
|------|---|
| 가격 | ₩3,000 (7일) → ₩9,900/월 → 팀 맞춤 |
| TAM | ₩7,200억 (정부 창업·R&D 예산) |
| SAM | ₩2,400억 (예비·초기 창업) |
| SOM (3년) | ₩240억 |
| 12개월 ARR 목표 | ₩6억 (기본 시나리오) |
| Unit Economics | 트라이얼 마진 80%, LTV ₩59,400 |
| LTV / CAC 목표 | 14.8 |

---

## 페이월 구조 (사용자 흐름)

```
랜딩(index.html)
    ↓ "₩3,000으로 시작" 클릭
가격(pricing.html)
    ↓ "₩3,000으로 시작" 클릭
결제(pay.html)
    ↓ 토스페이먼츠 결제창
결제 완료(pay/success.html)
    ↓ Supabase subscriptions.status='active' 7일
앱(/app/)         ← 페이월 통과한 사용자만
    ↓
가채점 / 대시보드 / 자동 알림
```

페이월 검증은 `api/pay-confirm.js` + `subscriptions` 테이블 + 미들웨어로 강제됩니다.

---

## 다음에 할 일 (우선순위 순)

1. **GitHub 레포 만들고 푸시** — `git init && git push`
2. **Supabase 프로젝트 + schema.sql 적용** (10분)
3. **Vercel 연결 + 환경변수 등록** (10분)
4. **Toss 가맹점 신청** (1~3 영업일, 병행 진행)
5. **Resend 도메인 인증** (5~30분)
6. **첫 결제 테스트** (토스 테스트 카드)

자세한 단계는 [DEPLOY.md](DEPLOY.md) 참고.

---

## 디자인 원칙

- **타이포 우선**: Pretendard / system serif 한정 사용. 이모지 최소.
- **공백 우선**: 콘텐츠는 비교적 적게, 여백은 길게.
- **단일 강조 색**: `--accent: #0a5cff` 하나. 그 외엔 신뢰의 흑백.
- **숫자는 항상 tnum**: `font-feature-settings: "tnum" 1`.
- **유머·신뢰의 톤**: "합격을 약속하지 않습니다 — 거리만 보여드립니다."

---

## 이 프로젝트와 분리된 것들

이 폴더(`startup-radar-saas/`)는 사업화 사이트만을 위한 정적 + 서버리스 패키지입니다.
다음과 별개로 운영됩니다:

- **`../startup-radar/`** — 기존 해커톤 로컬앱 (start.command + 마법사)
- **펫에토** — 별개 프로젝트
- **매니져봇** — 별개 프로젝트

원본 채점 엔진은 `../startup-radar/scripts/grader.py` 에 있고,
TypeScript 포팅 작업이 다음 마일스톤입니다.

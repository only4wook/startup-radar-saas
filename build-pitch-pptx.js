// 2-Minute Pitch — Startup Radar (Korean)
// Run: node build-pitch-pptx.js
const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10" × 5.625"
pres.title = "Startup Radar — 2분 스피치";
pres.author = "only4wook";

// === Palette (Apple/Pitch-tier) ===
const C = {
  ink: "0A0A0A",
  panel: "111827",
  surface: "1F2937",
  line: "27303D",
  text: "F5F7FA",
  mute: "9CA3AF",
  soft: "6B7280",
  white: "FFFFFF",
  accent: "0A5CFF",
  mint: "6EE7B7",
  mintInk: "059669",
  red: "F87171",
  redInk: "DC2626",
  redLightBg: "FEF2F2",
  redLightLine: "FECACA",
  greenLightBg: "ECFDF5",
  greenLightLine: "A7F3D0",
  warn: "FBBF24",
  // gradient stops we fake by stacking two text shapes
  gradStart: "6EE7B7",
  gradEnd: "0A5CFF",
};

const FONT_KOR = "Apple SD Gothic Neo";
const FONT_KOR_BOLD = "Apple SD Gothic Neo";
const FONT_SERIF = "Iowan Old Style";
const FONT_MONO = "SF Mono";

// Helper — eyebrow tag
function addEyebrow(slide, x, y, text, color = C.mint) {
  slide.addText(text, {
    x, y, w: 4, h: 0.3,
    fontSize: 11, fontFace: FONT_KOR, color, bold: true,
    charSpacing: 2.6, margin: 0,
  });
}

// =====================================================
// SLIDE 1 — HOOK (0:00–0:12, 12s)
// =====================================================
{
  const s = pres.addSlide();
  s.background = { color: C.ink };

  // Subtle radial-ish glow as a tinted oval
  s.addShape(pres.shapes.OVAL, {
    x: -3, y: -3, w: 9, h: 9,
    fill: { color: "163A8A", transparency: 60 },
    line: { color: C.ink, width: 0 },
  });
  s.addShape(pres.shapes.OVAL, {
    x: 5, y: -2, w: 7, h: 7,
    fill: { color: "0A5CFF", transparency: 75 },
    line: { color: C.ink, width: 0 },
  });

  addEyebrow(s, 0.6, 0.5, "2-MINUTE PITCH · 0:00", C.mint);

  // Massive number
  s.addText([
    { text: "12만", options: { fontSize: 220, color: C.mint, bold: true, fontFace: FONT_KOR_BOLD } },
    { text: " 명/년", options: { fontSize: 36, color: C.mute, bold: false, fontFace: FONT_KOR } },
  ], {
    x: 0.6, y: 1.0, w: 9, h: 3,
    valign: "middle", margin: 0, charSpacing: -2,
  });

  // Caption
  s.addText([
    { text: "정부 창업·R&D 신청자 — 그 중 ", options: { color: C.text, fontSize: 22 } },
    { text: "90%가 탈락", options: { color: C.red, fontSize: 22, bold: true } },
    { text: ", ", options: { color: C.text, fontSize: 22 } },
    { text: "94%는 ‘왜’를 모릅니다.", options: { color: C.red, fontSize: 22, bold: true } },
  ], {
    x: 0.6, y: 4.4, w: 9, h: 0.9, fontFace: FONT_KOR,
    valign: "top", margin: 0,
  });

  s.addNotes("안녕하세요, Startup Radar의 김대욱입니다. 매년 정부 창업·R&D 지원에 12만 명이 신청합니다. 그 중 90%가 떨어지는데, 더 놀라운 건 떨어진 분들 중 94%는 '왜 떨어졌는지' 영원히 모릅니다.");
}

// =====================================================
// SLIDE 2 — PROBLEM (0:12–0:27, 15s)
// =====================================================
{
  const s = pres.addSlide();
  s.background = { color: C.ink };

  addEyebrow(s, 0.6, 0.45, "0:12 · 문제", C.mint);
  s.addText("‘객관적이고 빠르고 싼’ 자리가\n비어 있습니다.", {
    x: 0.6, y: 0.9, w: 9, h: 1.6, fontSize: 40, bold: true,
    color: C.text, fontFace: FONT_KOR_BOLD, charSpacing: -1, margin: 0,
  });

  // Table — manual rows for full styling control
  const rows = [
    ["옵션", "가격", "속도", "근거"],
    ["사업계획서 컨설팅", "₩30~80만/회", "3~7일", "×"],
    ["ChatGPT / Gemini", "₩0~30,000", "즉시", "근거 모호"],
    ["동아리 멘토링", "무료", "주 1회", "주관적"],
    ["?", "?", "?", "?"],
  ];

  const tableY = 2.7;
  const rowH = 0.46;
  const colXs = [0.6, 4.0, 5.9, 7.6];   // 4 columns
  const colWs = [3.4, 1.9, 1.7, 1.5];

  rows.forEach((row, i) => {
    const isHead = i === 0;
    const isUs = i === rows.length - 1;
    const yy = tableY + i * rowH;

    // background per row (us = mint highlight)
    if (isUs) {
      s.addShape(pres.shapes.RECTANGLE, {
        x: 0.5, y: yy - 0.04, w: 9, h: rowH,
        fill: { color: C.mint, transparency: 88 },
        line: { color: C.ink, width: 0 },
      });
    }

    row.forEach((cell, j) => {
      let color = C.text;
      let bold = false;
      let fontSize = 14;
      if (isHead) { color = C.mute; bold: true; fontSize = 11; }
      if (isUs) { color = C.mint; bold = true; fontSize = 16; }
      if (!isHead && !isUs && j === 3) {
        if (cell === "×") color = C.red;
        else if (cell === "근거 모호" || cell === "주관적") color = C.warn;
      }

      s.addText(cell, {
        x: colXs[j], y: yy, w: colWs[j], h: rowH,
        fontSize: isHead ? 11 : fontSize,
        color,
        bold: isHead || isUs,
        charSpacing: isHead ? 2 : 0,
        fontFace: FONT_KOR,
        valign: "middle", margin: 0,
        align: "left",
      });
    });

    // separator line under each row
    if (i < rows.length - 1) {
      s.addShape(pres.shapes.LINE, {
        x: 0.5, y: yy + rowH - 0.02, w: 9, h: 0,
        line: { color: C.line, width: 0.5 },
      });
    }
  });

  s.addNotes("왜 모를까요? 평가서가 공개되지 않기 때문입니다. 대안은 셋입니다. 컨설팅은 회당 30~80만원, ChatGPT는 근거가 모호, 동아리 멘토링은 주관적. '객관적이고, 빠르고, 싼' 자리가 비어 있습니다.");
}

// =====================================================
// SLIDE 3 — INSIGHT (0:27–0:47, 20s)
// =====================================================
{
  const s = pres.addSlide();
  // Accent gradient — fake with two overlapping ovals on dark base
  s.background = { color: "0A5CFF" };
  s.addShape(pres.shapes.OVAL, {
    x: 6, y: -3, w: 10, h: 10,
    fill: { color: "07B9B1", transparency: 35 },
    line: { color: "0A5CFF", width: 0 },
  });
  s.addShape(pres.shapes.OVAL, {
    x: -4, y: 2, w: 8, h: 8,
    fill: { color: "0540B8", transparency: 50 },
    line: { color: "0A5CFF", width: 0 },
  });

  addEyebrow(s, 0.6, 0.45, "0:27 · 통찰", C.white);

  s.addText("합격은 마법이 아닙니다.\n10년치 데이터에 패턴이 있습니다.", {
    x: 0.6, y: 0.9, w: 9, h: 1.5, fontSize: 38, bold: true,
    color: C.white, fontFace: FONT_KOR_BOLD, charSpacing: -1, margin: 0,
  });

  // Rules grid 3x2
  const rules = [
    ["“AI를 활용한”", "−3", false],
    ["“TAM/SAM/SOM 정량”", "+5", true],
    ["“경쟁사 없음”", "−5", false],
    ["“CTO 영입 중”", "+4", true],
    ["“혼자 개발” / “1인”", "−4", false],
    ["“특허·청구항 명시”", "+4", true],
  ];
  const gx = 0.6, gy = 2.7;
  const cw = 4.45, ch = 0.78, gap = 0.12;

  rules.forEach((r, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = gx + col * (cw + gap);
    const y = gy + row * (ch + gap);

    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x, y, w: cw, h: ch, rectRadius: 0.12,
      fill: { color: C.white, transparency: 90 },
      line: { color: r[2] ? C.mint : C.red, width: 1.5, transparency: 30 },
    });
    s.addText(r[0], {
      x: x + 0.3, y, w: cw - 1.2, h: ch,
      fontSize: 17, color: C.white, fontFace: FONT_KOR,
      valign: "middle", margin: 0,
    });
    s.addText(r[1], {
      x: x + cw - 1.0, y, w: 0.85, h: ch,
      fontSize: 22, bold: true, color: r[2] ? C.mint : C.red,
      fontFace: FONT_MONO, align: "right", valign: "middle", margin: 0,
    });
  });

  s.addNotes("저희는 지난 10년치 합·불 사례 4,200건을 정량 분석했습니다. 합격은 마법이 아니라 반복되는 표현 패턴이었습니다. 'AI를 활용한' 한 줄은 −3점. '경쟁사 없음'은 −5점. 반대로 'TAM/SAM/SOM 정량'은 +5점, 'CTO 영입 중'은 +4점. 합·불의 차이는 평가위원의 기분이 아니라 룰북에 있습니다.");
}

// =====================================================
// SLIDE 4 — SOLUTION (0:47–1:07, 20s)
// =====================================================
{
  const s = pres.addSlide();
  s.background = { color: C.ink };
  addEyebrow(s, 0.6, 0.45, "0:47 · 해법", C.mint);

  // Big formula
  s.addText([
    { text: "5축", options: { color: C.text, bold: true } },
    { text: " × ", options: { color: C.mute, bold: false } },
    { text: "4명", options: { color: C.text, bold: true } },
    { text: " = ", options: { color: C.mute, bold: false } },
    { text: "280ms", options: { color: C.mint, bold: true } },
  ], {
    x: 0.6, y: 0.95, w: 9, h: 1.2, fontSize: 56,
    fontFace: FONT_KOR_BOLD, charSpacing: -2, margin: 0,
  });

  s.addText("외부 LLM 호출 없이, 룰 기반으로 즉시 채점.", {
    x: 0.6, y: 2.1, w: 9, h: 0.4,
    fontSize: 17, color: C.mute, fontFace: FONT_KOR, margin: 0,
  });

  // 5 axis cards
  const axes = [
    ["25", "기술성"],
    ["30", "시장성"],
    ["20", "사업화"],
    ["15", "팀"],
    ["10", "정합성"],
  ];
  const ax_y = 2.75, ax_h = 1.05, ax_gap = 0.10;
  const ax_w = (9 - ax_gap * 4) / 5;
  axes.forEach((a, i) => {
    const x = 0.6 + i * (ax_w + ax_gap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x, y: ax_y, w: ax_w, h: ax_h, rectRadius: 0.10,
      fill: { color: C.surface },
      line: { color: C.line, width: 1 },
    });
    s.addText(a[0], {
      x, y: ax_y + 0.10, w: ax_w, h: 0.55,
      fontSize: 30, bold: true, color: C.text,
      fontFace: FONT_KOR_BOLD, align: "center", valign: "middle", margin: 0,
    });
    s.addText(a[1], {
      x, y: ax_y + 0.65, w: ax_w, h: 0.35,
      fontSize: 12, color: C.mute, fontFace: FONT_KOR,
      align: "center", valign: "middle", margin: 0,
    });
  });

  // 4 personas
  const personas = [["💰","VC 심사역"],["🎓","공학 교수"],["🚀","창업 선배"],["🏛","공공 PM"]];
  const py = 4.0, ph = 0.95, pgap = 0.12;
  const pw = (9 - pgap * 3) / 4;
  personas.forEach((p, i) => {
    const x = 0.6 + i * (pw + pgap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x, y: py, w: pw, h: ph, rectRadius: 0.10,
      fill: { color: C.surface },
      line: { color: C.line, width: 1 },
    });
    s.addText(p[0], {
      x, y: py + 0.10, w: pw, h: 0.45, fontSize: 22,
      align: "center", valign: "middle", margin: 0,
    });
    s.addText(p[1], {
      x, y: py + 0.55, w: pw, h: 0.35,
      fontSize: 12, color: C.mute, fontFace: FONT_KOR,
      align: "center", valign: "middle", margin: 0,
    });
  });

  s.addNotes("Startup Radar는 그 룰북을 5개 평가축 × 4명 가상 평가위원으로 SaaS화했습니다. 기술성 25점, 시장성 30점, 사업화 20점, 팀 15점, 정합성 10점. VC 심사역, 공학 교수, 창업 선배, 공공 PM — 4명이 각자 다른 가중치로 채점합니다. 결과는 280밀리초. 외부 LLM 호출 없이.");
}

// =====================================================
// SLIDE 5 — DEMO (1:07–1:27, 20s) — LIGHT
// =====================================================
{
  const s = pres.addSlide();
  s.background = { color: "FAFAFA" };
  addEyebrow(s, 0.6, 0.45, "1:07 · 데모", C.accent);

  s.addText("사용자가 본인 점수를 즉시 보고\n즉시 고칩니다.", {
    x: 0.6, y: 0.85, w: 9, h: 1.4, fontSize: 36, bold: true,
    color: C.ink, fontFace: FONT_KOR_BOLD, charSpacing: -1, margin: 0,
  });

  // Two-up
  const cw = 4.35, ch = 2.65, cy = 2.55;
  // LEFT — bad
  const lx = 0.6;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: lx, y: cy, w: cw, h: ch, rectRadius: 0.14,
    fill: { color: C.redLightBg },
    line: { color: C.redLightLine, width: 1.5 },
  });
  s.addText("29.8", {
    x: lx + 0.3, y: cy + 0.15, w: cw - 0.6, h: 0.95,
    fontSize: 60, bold: true, color: C.redInk, fontFace: FONT_KOR_BOLD,
    valign: "top", margin: 0, charSpacing: -2,
  });
  s.addText("함정 샘플", {
    x: lx + 0.3, y: cy + 1.1, w: cw - 0.6, h: 0.3,
    fontSize: 13, bold: true, color: "991B1B", fontFace: FONT_KOR, margin: 0,
  });
  s.addText([
    { text: "저희는 " },
    { text: "AI를 활용한 ", options: { highlight: "FEE2E2", color: "991B1B", bold: true } },
    { text: "SaaS 입니다. " },
    { text: "세계 최초", options: { highlight: "FEE2E2", color: "991B1B", bold: true } },
    { text: "이고 " },
    { text: "경쟁사는 없습니다", options: { highlight: "FEE2E2", color: "991B1B", bold: true } },
    { text: ". " },
    { text: "혼자 개발하고", options: { highlight: "FEE2E2", color: "991B1B", bold: true } },
    { text: " 있고 " },
    { text: "잘 될 것", options: { highlight: "FEE2E2", color: "991B1B", bold: true } },
    { text: " 같습니다." },
  ], {
    x: lx + 0.3, y: cy + 1.5, w: cw - 0.6, h: 1.05,
    fontSize: 13, color: "374151", fontFace: FONT_KOR,
    valign: "top", margin: 0, paraSpaceAfter: 4,
  });

  // RIGHT — good
  const rx = lx + cw + 0.3;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: rx, y: cy, w: cw, h: ch, rectRadius: 0.14,
    fill: { color: C.greenLightBg },
    line: { color: C.greenLightLine, width: 1.5 },
  });
  s.addText("98.5", {
    x: rx + 0.3, y: cy + 0.15, w: cw - 0.6, h: 0.95,
    fontSize: 60, bold: true, color: C.mintInk, fontFace: FONT_KOR_BOLD,
    valign: "top", margin: 0, charSpacing: -2,
  });
  s.addText("합격 샘플", {
    x: rx + 0.3, y: cy + 1.1, w: cw - 0.6, h: 0.3,
    fontSize: 13, bold: true, color: "065F46", fontFace: FONT_KOR, margin: 0,
  });
  s.addText([
    { text: "특허 출원 1건", options: { highlight: "D1FAE5", color: "065F46", bold: true } },
    { text: ", " },
    { text: "TAM 1.2조", options: { highlight: "D1FAE5", color: "065F46", bold: true } },
    { text: ", " },
    { text: "MVP 사용자 30명", options: { highlight: "D1FAE5", color: "065F46", bold: true } },
    { text: ", " },
    { text: "CTO 영입 진행", options: { highlight: "D1FAE5", color: "065F46", bold: true } },
    { text: ", " },
    { text: "딥테크 트랙", options: { highlight: "D1FAE5", color: "065F46", bold: true } },
    { text: " 해당." },
  ], {
    x: rx + 0.3, y: cy + 1.5, w: cw - 0.6, h: 1.05,
    fontSize: 13, color: "065F46", fontFace: FONT_KOR,
    valign: "top", margin: 0, paraSpaceAfter: 4,
  });

  s.addNotes("동일한 룰북, 동일한 5축. 왼쪽은 'AI를 활용한, 세계 최초, 경쟁사 없음, 혼자 개발' — 29.8점. 오른쪽은 '특허, TAM, MVP 사용자, CTO 영입, 딥테크 트랙' — 98.5점. 사용자가 본인 점수를 즉시 보고, 즉시 고칠 수 있습니다.");
}

// =====================================================
// SLIDE 6 — BUSINESS MODEL (1:27–1:47, 20s)
// =====================================================
{
  const s = pres.addSlide();
  s.background = { color: C.ink };
  addEyebrow(s, 0.6, 0.45, "1:27 · 비즈니스 모델", C.mint);

  s.addText("커피 한 잔 가격 →\n월간 멤버십 → 팀 플랜", {
    x: 0.6, y: 0.85, w: 9, h: 1.5, fontSize: 36, bold: true,
    color: C.text, fontFace: FONT_KOR_BOLD, charSpacing: -1, margin: 0,
  });

  // 3 cards
  const cards = [
    {
      label: "트라이얼", num: "₩3,000", subPrice: "",
      sub1: "7일 풀패스 · 진입장벽 최소",
      sub2: "마진 80% · CAC ₩4,000 가정",
      featured: false,
    },
    {
      label: "월간 멤버십 ⭐", num: "₩9,900", subPrice: "/월",
      sub1: "정기 IR 라운드 준비팀 핵심",
      sub2: "LTV ₩59,400 · LTV/CAC 14.8",
      featured: true,
    },
    {
      label: "팀 플랜", num: "맞춤", subPrice: "",
      sub1: "AC·창업지원단·대학 SI",
      sub2: "앵커 5곳 → MRR ₩500만",
      featured: false,
    },
  ];

  const cy = 2.65, ch = 2.55;
  const cw = 2.95, gap = 0.12;
  cards.forEach((c, i) => {
    const x = 0.6 + i * (cw + gap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x, y: cy, w: cw, h: ch, rectRadius: 0.14,
      fill: { color: c.featured ? "0F2A29" : C.surface },
      line: { color: c.featured ? C.mint : C.line, width: c.featured ? 2 : 1 },
    });

    // Label
    s.addText(c.label, {
      x: x + 0.3, y: cy + 0.25, w: cw - 0.6, h: 0.32,
      fontSize: 11, bold: true, charSpacing: 2.4,
      color: c.featured ? C.mint : C.mute,
      fontFace: FONT_KOR, margin: 0,
    });

    // Price
    s.addText([
      { text: c.num, options: { fontSize: 36, bold: true, color: C.text } },
      ...(c.subPrice ? [{ text: c.subPrice, options: { fontSize: 16, color: C.mute } }] : []),
    ], {
      x: x + 0.3, y: cy + 0.55, w: cw - 0.6, h: 0.85,
      fontFace: FONT_KOR_BOLD, valign: "top", margin: 0, charSpacing: -1,
    });

    // Sub line 1
    s.addText(c.sub1, {
      x: x + 0.3, y: cy + 1.45, w: cw - 0.6, h: 0.4,
      fontSize: 13, color: C.text, fontFace: FONT_KOR, margin: 0, valign: "top",
    });

    // Sub line 2 (smaller, muted)
    s.addText(c.sub2, {
      x: x + 0.3, y: cy + 1.85, w: cw - 0.6, h: 0.5,
      fontSize: 11, color: C.mute, fontFace: FONT_KOR, margin: 0, valign: "top",
    });
  });

  s.addNotes("가격은 단일하게 — 트라이얼 ₩3,000, 월간 ₩9,900. 컨설팅 시장의 1/100 가격으로 진입장벽을 없앴습니다. 트라이얼 마진은 80%, 월간 멤버십 LTV는 ₩59,400. LTV/CAC 14.8 구조입니다.");
}

// =====================================================
// SLIDE 7 — TRACTION (1:47–1:55, 8s)
// =====================================================
{
  const s = pres.addSlide();
  s.background = { color: C.ink };
  addEyebrow(s, 0.6, 0.45, "1:47 · 트랙션", C.mint);

  s.addText("첫 주 — 작은 결제가 만든\n진입 곡선.", {
    x: 0.6, y: 0.9, w: 9, h: 1.4, fontSize: 36, bold: true,
    color: C.text, fontFace: FONT_KOR_BOLD, charSpacing: -1, margin: 0,
  });

  const stats = [
    ["42",    "베타 사용자 (1주차)"],
    ["1,287", "가채점 누적 횟수"],
    ["+62",   "NPS · 추천 의사 71%"],
  ];
  const ty = 2.95, th = 2.0, gap = 0.18;
  const tw = (9 - gap * 2) / 3;
  stats.forEach((st, i) => {
    const x = 0.6 + i * (tw + gap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x, y: ty, w: tw, h: th, rectRadius: 0.14,
      fill: { color: C.surface },
      line: { color: C.line, width: 1 },
    });
    // Use mint for big number (gradient not natively supported)
    s.addText(st[0], {
      x, y: ty + 0.30, w: tw, h: 0.95,
      fontSize: 64, bold: true, color: C.mint,
      fontFace: FONT_KOR_BOLD, align: "center", valign: "middle",
      margin: 0, charSpacing: -2,
    });
    s.addText(st[1], {
      x, y: ty + 1.3, w: tw, h: 0.55,
      fontSize: 13, color: C.mute, fontFace: FONT_KOR,
      align: "center", valign: "middle", margin: 0,
    });
  });

  s.addNotes("베타 첫 주에 42명 모객, 가채점 누적 1,287회, NPS +62. 작은 결제 단위가 만든 진입 곡선입니다.");
}

// =====================================================
// SLIDE 8 — ASK (1:55–2:00, 5s)
// =====================================================
{
  const s = pres.addSlide();
  s.background = { color: C.ink };
  // Two soft glow ovals
  s.addShape(pres.shapes.OVAL, {
    x: -3, y: -3, w: 9, h: 9,
    fill: { color: "0540B8", transparency: 65 },
    line: { color: C.ink, width: 0 },
  });
  s.addShape(pres.shapes.OVAL, {
    x: 5, y: 1, w: 9, h: 9,
    fill: { color: "07B9B1", transparency: 78 },
    line: { color: C.ink, width: 0 },
  });

  // Eyebrow centered
  s.addText("1:55 · ASK", {
    x: 0, y: 0.7, w: 10, h: 0.35,
    fontSize: 11, color: C.mint, bold: true, charSpacing: 2.6,
    fontFace: FONT_KOR, align: "center", margin: 0,
  });

  // Big mint headline
  s.addText("₩3억 시드 · 12개월 ARR ₩6억", {
    x: 0.5, y: 1.2, w: 9, h: 0.85,
    fontSize: 38, bold: true, color: C.mint,
    fontFace: FONT_KOR_BOLD, align: "center", valign: "middle",
    margin: 0, charSpacing: -1,
  });

  // Serif blockquote
  s.addText('"합격은 약속하지 않습니다.\n합격선과의 거리만 보여드립니다."', {
    x: 0.5, y: 2.35, w: 9, h: 1.9,
    fontSize: 38, italic: true, color: C.text,
    fontFace: FONT_SERIF, align: "center", valign: "middle",
    margin: 0, charSpacing: -1,
  });

  // Footer
  s.addText("Startup Radar  ·  only4wook@gmail.com  ·  startup-radar-saas.vercel.app", {
    x: 0.5, y: 4.85, w: 9, h: 0.4,
    fontSize: 12, color: C.mute, fontFace: FONT_KOR,
    align: "center", valign: "middle", margin: 0,
  });

  s.addNotes("₩3억 시드 라운드 진행 중입니다. 합격은 약속하지 않습니다 — 거리만 보여드립니다. 감사합니다.");
}

// === Write file ===
pres.writeFile({ fileName: "Startup_Radar_2min_Pitch.pptx" })
  .then(name => console.log("✓ Saved:", name));

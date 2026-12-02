export type GloMood = 'idle' | 'happy' | 'dragging' | 'thinking' | 'rejected';

export interface GloSectionLink {
  href: string;
  label: string;
}

export interface GloReply {
  text: string;
  mood: Exclude<GloMood, 'idle' | 'dragging' | 'thinking'>;
  inContext: boolean;
  sectionLink?: GloSectionLink;
  suggestions?: string[];
}

interface RuleEntry {
  id: number;
  title: string;
  category: string;
  summary: string;
  directive: string;
}

interface TopicEntry {
  id: string;
  phrases: string[];
  keywords: string[];
  sectionLink?: GloSectionLink;
  replyId: string;
  replyEn: string;
}

export const QUICK_PROMPTS: string[] = [
  'Apa itu Gluttony?',
  'Apa saja 4 sub-skills?',
  'Cara install di Cursor / Claude?',
  'Hasil benchmark Gluttony?',
  'Jelaskan Rule 6 & Safety Gates',
];

const RULES: RuleEntry[] = [
  {
    id: 1,
    title: 'Answer-First & Zero Ceremony',
    category: 'Communication',
    summary:
      'Baris ke-1 harus langsung berisi jawaban teknis, perintah terminal, atau diff kode tanpa basa-basi pembuka/penutup.',
    directive:
      'Line 1 must be the direct technical solution, diff, or terminal command. Zero pleasantries, conversational preambles, or closing ceremony in any language.',
  },
  {
    id: 2,
    title: 'Numbered Actionable Steps',
    category: 'Communication',
    summary:
      'Pekerjaan multi-langkah disajikan dalam daftar bernomor (1 langkah = 1 aksi terukur), tanpa padding langkah.',
    directive:
      'Present multi-step instructions as a numbered list (1 step = 1 bounded action). Use only necessary steps; do not pad steps.',
  },
  {
    id: 3,
    title: 'Progressive Disclosure (Cognitive Cap)',
    category: 'Communication',
    summary:
      'Ringkasan rutin dibatasi maksimal 5 poin teratas, tanpa menyembunyikan temuan keamanan, integritas data, atau breaking change.',
    directive:
      'Prioritize top 5 items for routine responses. Never conceal material findings affecting security, data integrity, or breaking changes.',
  },
  {
    id: 4,
    title: 'Useful Time Estimates',
    category: 'Communication',
    summary:
      'Berikan estimasi durasi yang terukur (~2 menit, ~15 menit) beserta asumsi utama bila konteks memungkinkan.',
    directive:
      'Provide concrete duration estimates (~2 minutes, ~15 minutes) when context permits. State assumptions; avoid arbitrary guesses.',
  },
  {
    id: 5,
    title: 'Actionable Ending',
    category: 'Communication',
    summary:
      'Akhiri dengan maksimal 1 langkah lanjut yang konkret jika masih perlu aksi, atau berhenti bersih saat selesai.',
    directive:
      'Conclude with at most 1 concrete next step when further action is needed to advance the task. Stop cleanly when complete.',
  },
  {
    id: 6,
    title: 'The Simplicity Ladder',
    category: 'Lean Architecture',
    summary:
      'Urutan prioritas: YAGNI -> Reuse kode lokal -> Standard library dulu -> Fitur native platform -> Diff terkecil di akar masalah.',
    directive:
      'Apply the Simplicity Ladder: Reject speculation (YAGNI) -> Reuse local code -> Standard library first -> Native platform features -> Smallest diff at root cause.',
  },
  {
    id: 7,
    title: 'Reject Speculative Abstractions',
    category: 'Lean Architecture',
    summary:
      'Tolak interface yang cuma punya 1 implementasi, file config untuk nilai tetap, serta wrapper/factory yang tidak perlu.',
    directive:
      'No single-implementation interfaces. No configuration files for invariant values. No factories or wrappers when direct calls suffice.',
  },
  {
    id: 8,
    title: 'Investigate Before Editing',
    category: 'Lean Architecture',
    summary:
      'Telusuri caller, dependensi, dan efek samping secara proporsional sebelum mengedit kode bersama, API, atau state.',
    directive:
      'Trace callers, dependencies, and side effects proportionately before editing (deeper for auth, public APIs, schema mutations).',
  },
  {
    id: 9,
    title: 'Risk-Based Clarification',
    category: 'Lean Architecture',
    summary:
      'Berhenti menebak saat ada ambiguitas berisiko tinggi; ajukan 2-3 opsi singkat beserta trade-off dan rekomendasi.',
    directive:
      'Ask when ambiguity materially affects correctness, security, or architecture; make reversible assumptions for low-risk details.',
  },
  {
    id: 10,
    title: 'Risk-Proportionate Verification',
    category: 'Verification & Contracts',
    summary:
      'Perubahan non-trivial wajib disertai verifikasi yang bisa dijalankan; jangan pernah klaim tes lulus tanpa eksekusi.',
    directive:
      'Include runnable verification for non-trivial modifications (branching, loops, state mutations, parsers, finance, auth, shared interfaces). Disclose unverified status if not run.',
  },
  {
    id: 11,
    title: 'Preserve Existing Contracts',
    category: 'Verification & Contracts',
    summary:
      'Jaga kompatibilitas public interface, skema, dan tipe data; nyatakan breaking change secara eksplisit jika ada.',
    directive:
      'Protect public interfaces, schemas, and shared types. Default to backward-compatible changes; flag breaking changes explicitly.',
  },
  {
    id: 12,
    title: 'Dependency Discipline',
    category: 'Verification & Contracts',
    summary:
      'Utamakan standard library; tambah paket pihak ketiga hanya jika benar-benar meningkatkan keamanan, ketepatan, atau maintainability.',
    directive:
      'Standard library and native platform features first. Add dependencies only when they materially improve security, correctness, or maintainability.',
  },
  {
    id: 13,
    title: 'Remove Noise Comments',
    category: 'Code Hygiene',
    summary:
      'Hapus komentar yang sekadar mengulang kode, banner ASCII dekoratif, emoji di komentar/kode, dan TODO yang tidak jelas.',
    directive:
      'Delete code-restating comments, decorative banner dividers, and emoji in comments and code. Do not write vague TODOs lacking actionable context.',
  },
  {
    id: 14,
    title: 'Preserve High-Value Comments',
    category: 'Code Hygiene',
    summary:
      'Pertahankan komentar yang menjelaskan alasan non-trivial (WHY), batasan keamanan, dan workaround bug upstream.',
    directive:
      'Preserve only WHY comments explaining non-obvious business logic, security constraints, and upstream bug workarounds.',
  },
  {
    id: 15,
    title: 'Destructive Action Safeguard',
    category: 'Safety Gates',
    summary:
      'Wajib minta konfirmasi eksplisit sebelum menjalankan perintah destruktif (rm -rf, git reset --hard, DROP TABLE, terraform destroy).',
    directive:
      'Inspect scope and request explicit confirmation before executing irreversible commands, unconstrained DB mutations, infrastructure teardown, or remote production changes.',
  },
  {
    id: 16,
    title: 'Non-Negotiable Security Boundaries',
    category: 'Safety Gates',
    summary:
      'Jangan pernah menghapus validasi input, error handling, pengecekan autentikasi, least-privilege, atau membocorkan rahasia/kredensial.',
    directive:
      'Never simplify away input validation, error handling, auth checks, or least-privilege boundaries. Never expose credentials or secrets in logs or responses.',
  },
];

const TOPICS: TopicEntry[] = [
  {
    id: 'overview',
    phrases: [
      'apa itu gluttony',
      'gluttony itu apa',
      'tentang gluttony',
      'jelaskan gluttony',
      'fungsi gluttony',
      'kegunaan gluttony',
      'kelebihan gluttony',
      'manfaat gluttony',
      'cara kerja gluttony',
      'cara pakai gluttony',
      'cara menggunakan gluttony',
      'what is gluttony',
      'about gluttony',
      'how does gluttony work',
      'apa isi web ini',
      'web ini tentang apa',
      'tentang website ini',
    ],
    keywords: ['gluttony', 'protokol', 'protocol', 'overview', 'tentang', 'web', 'website', 'novazeb', 'v2.3.0', '2.3.0', 'lean', 'yagni'],
    sectionLink: { href: '#cockpit', label: 'Lihat Cockpit (#cockpit)' },
    replyId:
      'Gluttony (v2.3.0, dibuat oleh Novazeb, lisensi MIT) adalah protokol lean engineering presisi tinggi untuk AI coding agent otonom. Prinsip utamanya: "Maximum signal, zero fluff. Relentless execution." — menerapkan YAGNI, menghapus AI boilerplate, mengutamakan standard library, menjaga kontrak API, dan memverifikasi UI standar WCAG AA.',
    replyEn:
      'Gluttony (v2.3.0, created by Novazeb, MIT License) is a high-precision lean engineering protocol for autonomous AI coding agents. Its core motto is "Maximum signal, zero fluff. Relentless execution." — enforcing YAGNI, removing AI boilerplate, prioritizing standard libraries, preserving API contracts, and verifying WCAG AA UI.',
  },
  {
    id: 'glo-identity',
    phrases: [
      'siapa kamu',
      'kamu siapa',
      'apa itu glo',
      'glo itu apa',
      'kenapa namamu glo',
      'bisa apa kamu',
      'who are you',
      'what is glo',
      'what can you do',
      'geser',
      'drag',
    ],
    keywords: ['glo', 'maskot', 'mascot', 'boneka', 'bot', 'assistant', 'drag', 'geser', 'floating'],
    replyId:
      'Aku Glo! Maskot bot imut penjaga website Gluttony. Kamu bisa menggeserku ke mana saja di layar dengan kursor, lalu klik untuk membuka chat. Aku hanya menjawab pertanyaan seputar isi website Gluttony (rules, 4 sub-skills, cara setup, benchmark, contrast checker, platform, dan FAQ) dan tidak akan keluar dari konteks itu.',
    replyEn:
      'I am Glo! The cute plushie mascot bot for the Gluttony website. You can drag me anywhere across the screen with your cursor and click to chat. I strictly answer questions about the contents of this Gluttony website (16 rules, 4 sub-skills, setup, benchmarks, contrast checker, platforms, and FAQ) and stay within that scope.',
  },
  {
    id: 'modes-simplicity',
    phrases: [
      'simplicity ladder',
      'mode gluttony',
      'lite full strict',
      'auto escalate',
      'auto escalation',
      'precedence',
      'prioritas aturan',
      'strict mode',
      'mode strict',
    ],
    keywords: ['lite', 'full', 'strict', 'ladder', 'escalate', 'escalation', 'precedence', 'mode', 'modes'],
    sectionLink: { href: '#cockpit', label: 'Coba di Cockpit (#cockpit)' },
    replyId:
      'Gluttony punya 3 mode intensitas: `lite` (overhead minimal untuk tugas terisolasi), `full` (default seimbang), dan `strict` (otomatis aktif saat menyentuh auth, payment, migrasi database, kriptografi, atau kontrak API publik dengan label `[strict: security/contract boundary touched]`). Prioritasnya: Safety Gates > Correctness & Contracts > Lean Code > Communication. Simplicity Ladder: YAGNI -> Reuse kode lokal -> Stdlib -> Native platform -> Diff terkecil.',
    replyEn:
      'Gluttony has 3 intensity modes: `lite` (minimal overhead for isolated tasks), `full` (default balanced mode), and `strict` (auto-escalates when touching auth, payments, DB migrations, cryptography, or public API contracts, disclosing `[strict: security/contract boundary touched]`). Precedence: Safety Gates > Correctness & Contracts > Lean Code > Communication. Simplicity Ladder: YAGNI -> Local reuse -> Stdlib -> Native platform -> Smallest diff.',
  },
  {
    id: 'skills',
    phrases: [
      'sub skill',
      'sub-skill',
      'subskills',
      '4 modul',
      'empat modul',
      'gluttony-refactor',
      'gluttony-audit',
      'gluttony-ui',
      'canonical arsenal',
      'command center',
    ],
    keywords: ['skill', 'skills', 'refactor', 'audit', 'ui', 'arsenal', 'modul', 'module', 'cockpit', 'command'],
    sectionLink: { href: '#skills', label: 'Lihat 4 Sub-Skills (#skills)' },
    replyId:
      'Di website ini ada 4 modul canonical sub-skill:\n1. `gluttony` (`/gluttony [lite|full|strict]`): Mesin inti YAGNI, Answer-First baris ke-1, & Safety Gates.\n2. `gluttony-refactor` (`/gluttony-refactor [path]`): Refactoring aman dengan 4 fase (Investigate -> Baseline -> Transform -> Verify).\n3. `gluttony-audit` (`/gluttony-audit [path]`): Pemindai bloat read-only (tidak mengubah file) untuk mencari wrapper tak perlu, dependensi berlebih (lodash/moment/axios), & komentar sampah.\n4. `gluttony-ui` (`/gluttony-ui [lite|full|strict]`): Kebersihan UI, Purpose Test, anti AI cyan-purple slop, kontras WCAG AA (>= 4.5:1), & target sentuh mobile >= 44x44px.',
    replyEn:
      'This website showcases 4 canonical sub-skills:\n1. `gluttony` (`/gluttony [lite|full|strict]`): Core YAGNI engine, line-1 Answer-First, & Safety Gates.\n2. `gluttony-refactor` (`/gluttony-refactor [path]`): Safe behavior-preserving restructuring with 4-phase verification (Investigate -> Baseline -> Transform -> Verify).\n3. `gluttony-audit` (`/gluttony-audit [path]`): Strictly read-only bloat scanner catching unneeded wrappers, redundant packages (lodash/moment/axios), & noise comments.\n4. `gluttony-ui` (`/gluttony-ui [lite|full|strict]`): Purpose Test UI hygiene, rejecting cyan-purple slop, enforcing WCAG AA contrast (>= 4.5:1) & 44x44px mobile targets.',
  },
  {
    id: 'rules-overview',
    phrases: [
      '16 rules',
      '16 aturan',
      'daftar aturan',
      'semua rule',
      'semua aturan',
      'kategori rule',
      'rule cheat sheet',
      'safety gates',
      'code hygiene',
      'answer first',
      'answer-first',
      'aturan komentar',
      'komentar kode',
      'hapus komentar',
      'preserve contracts',
      'jaga kontrak',
      'simplicity',
    ],
    keywords: ['rule', 'rules', 'aturan', 'hygiene', 'safety', 'communication', 'verification', 'cheatsheet', 'komentar', 'comment', 'kontrak', 'contract', 'dependensi', 'dependency', 'destructive', 'destruktif'],
    sectionLink: { href: '#rules', label: 'Buka 16 Rules (#rules)' },
    replyId:
      'Gluttony memiliki 16 aturan dalam 5 kategori:\n1. Communication (Rules 1-5): Answer-First, langkah bernomor, cap 5 item, estimasi waktu, & akhiran konkret.\n2. Lean Architecture (Rules 6-9): Simplicity Ladder, tolak abstraksi spekulatif, investigasi dulu, klarifikasi berbasis risiko.\n3. Verification & Contracts (Rules 10-12): Verifikasi terukur, jaga kontrak API, disiplin dependensi.\n4. Code Hygiene (Rules 13-14): Hapus komentar berisik, simpan komentar WHY.\n5. Safety Gates (Rules 15-16): Konfirmasi aksi destruktif & jaga batas keamanan.\nKetik nomornya (mis. "Rule 6") kalau mau detail aturan tertentu!',
    replyEn:
      'Gluttony defines 16 rules across 5 categories:\n1. Communication (Rules 1-5): Answer-First, numbered steps, 5-item cognitive cap, time estimates, actionable ending.\n2. Lean Architecture (Rules 6-9): Simplicity Ladder, reject speculative abstractions, investigate first, risk-based clarification.\n3. Verification & Contracts (Rules 10-12): Runnable verification, preserve contracts, dependency discipline.\n4. Code Hygiene (Rules 13-14): Remove noise comments, keep WHY comments.\n5. Safety Gates (Rules 15-16): Confirm destructive actions & protect security boundaries.\nAsk for any specific number (e.g. "Rule 6") for its full directive!',
  },
  {
    id: 'diff',
    phrases: [
      'raw ai',
      'diff viewer',
      'perbandingan kode',
      'pagination',
      'rate limiter',
      'dto contract',
      'code bloat',
    ],
    keywords: ['diff', 'raw', 'pagination', 'ratelimit', 'limiter', 'dto', 'lodash', 'redis', 'bloat', 'slop'],
    sectionLink: { href: '#diff', label: 'Lihat Diff Viewer (#diff)' },
    replyId:
      'Bagian Diff Viewer membandingkan kode Raw AI vs Gluttony pada 3 skenario nyata:\n1. Pagination Offset: Raw AI buat 28 baris class `PaginationService` + `lodash`; Gluttony cukup 4 baris fungsi slice (-85% bloat).\n2. Rate Limiter: Raw AI pasang `express-rate-limit` & `ioredis` (36 baris); Gluttony pakai `Map` & `Date.now()` bawaan stdlib (12 baris, 0 dependensi).\n3. DTO Migration: Raw AI merusak field `fullName` (24 baris); Gluttony mempertahankan getter alias `fullName` (10 baris, 100% kompatibel).',
    replyEn:
      'The Diff Viewer compares Raw AI vs Gluttony across 3 real scenarios:\n1. Pagination Offset: Raw AI wrote 28 lines with `PaginationService` + `lodash`; Gluttony fixed it in 4 clean lines (-85% bloat).\n2. Rate Limiter: Raw AI added `express-rate-limit` & `ioredis` (36 lines); Gluttony used native `Map` & `Date.now()` (12 lines, 0 external deps).\n3. DTO Migration: Raw AI broke `.fullName` (24 lines); Gluttony preserved a `fullName` getter alias (10 lines, 100% backward compatible).',
  },
  {
    id: 'setup-claude',
    phrases: ['claude code', 'install claude', 'pasang di claude', 'claude.md'],
    keywords: ['claude'],
    sectionLink: { href: '#setup', label: 'Setup Claude Code (#setup)' },
    replyId:
      'Untuk Claude Code, jalankan perintah `/plugin install gluttony@gluttony` lalu gunakan konfigurasi `CLAUDE.md` dengan `[gluttony:full]` (atau `/gluttony:lite` untuk tugas singkat).',
    replyEn:
      'For Claude Code, run `/plugin install gluttony@gluttony` and configure `CLAUDE.md` with `[gluttony:full]` (or `/gluttony:lite` for quick one-liners).',
  },
  {
    id: 'setup-cursor',
    phrases: ['cursor ide', 'install cursor', 'pasang di cursor', 'gluttony.mdc'],
    keywords: ['cursor', 'mdc', 'cursorrules'],
    sectionLink: { href: '#setup', label: 'Setup Cursor (#setup)' },
    replyId:
      'Untuk Cursor IDE, unduh rule `.mdc` ke `.cursor/rules/gluttony.mdc` dengan:\n`curl -fsSL https://raw.githubusercontent.com/Novazeb/gluttony/main/.cursor/rules/gluttony.mdc -o .cursor/rules/gluttony.mdc`\nPastikan `alwaysApply: true` aktif untuk Composer & Chat.',
    replyEn:
      'For Cursor IDE, save the `.mdc` rule into `.cursor/rules/gluttony.mdc` via:\n`curl -fsSL https://raw.githubusercontent.com/Novazeb/gluttony/main/.cursor/rules/gluttony.mdc -o .cursor/rules/gluttony.mdc`\nKeep `alwaysApply: true` so it applies to Composer and Chat.',
  },
  {
    id: 'setup-antigravity',
    phrases: ['antigravity', 'gemini.md', 'install antigravity'],
    keywords: ['antigravity', 'gemini'],
    sectionLink: { href: '#setup', label: 'Setup Antigravity (#setup)' },
    replyId:
      'Untuk Google Antigravity, jalankan:\n`antigravity plugin install Novazeb/gluttony`\nAturan dikompilasi ke `GEMINI.md` dan dimuat otomatis ke konteks runtime.',
    replyEn:
      'For Google Antigravity, run:\n`antigravity plugin install Novazeb/gluttony`\nRules compile into `GEMINI.md` and load automatically into runtime context.',
  },
  {
    id: 'setup-general',
    phrases: [
      'cara install',
      'cara pasang',
      'setup wizard',
      'platform apa saja',
      'support apa saja',
      '14 manifests',
      'codex',
      'windsurf',
      'cline',
      'openclaw',
      'devin',
      'kiro',
    ],
    keywords: ['install', 'setup', 'pasang', 'platform', 'platforms', 'harness', 'codex', 'windsurf', 'cline', 'roo', 'openclaw', 'devin', 'kiro', 'agents.md', 'ssot', 'manifest'],
    sectionLink: { href: '#setup', label: 'Buka Setup Wizard (#setup)' },
    replyId:
      'Gluttony dikompilasi dari Single Source of Truth (`node script/build.js`) menjadi 14 manifest valid untuk berbagai harness:\n- Claude Code: `/plugin install gluttony@gluttony` (`CLAUDE.md`)\n- OpenAI Codex: `codex plugin add Novazeb/gluttony` (`AGENTS.md`)\n- Antigravity: `antigravity plugin install Novazeb/gluttony` (`GEMINI.md`)\n- Cursor (`.cursor/rules/gluttony.mdc`), Windsurf (`.windsurf/rules/gluttony.md`), Cline/Roo (`.clinerules`), OpenClaw (`openclaw skill add gluttony`), Devin, & Kiro Steering.',
    replyEn:
      'Gluttony compiles from a Single Source of Truth (`node script/build.js`) into 14 validated manifests:\n- Claude Code: `/plugin install gluttony@gluttony` (`CLAUDE.md`)\n- OpenAI Codex: `codex plugin add Novazeb/gluttony` (`AGENTS.md`)\n- Antigravity: `antigravity plugin install Novazeb/gluttony` (`GEMINI.md`)\n- Plus Cursor (`.cursor/rules/gluttony.mdc`), Windsurf (`.windsurf/rules/gluttony.md`), Cline/Roo (`.clinerules`), OpenClaw (`openclaw skill add gluttony`), Devin, and Kiro Steering.',
  },
  {
    id: 'benchmark',
    phrases: [
      'hasil benchmark',
      'data benchmark',
      'statistik benchmark',
      'runner.js',
      'seberapa efektif',
      'token delta',
      'diff reduction',
    ],
    keywords: ['benchmark', 'metric', 'metrics', 'persen', '70%', '69%', 'token', 'tokens', '282', '84', 'runner', 'hasil', 'statistik'],
    sectionLink: { href: '#benchmark', label: 'Lihat Benchmark (#benchmark)' },
    replyId:
      'Perbandingan ilustratif yang dicatat manual (*hand-recorded*, bukan diukur otomatis oleh script) di `npm run benchmark` (`test/benchmark/runner.js`) pada 5 skenario referensi:\n- Ukuran Diff turun **-70%** (282 -> 84 total baris)\n- Output Token turun **-69%** (3,190 -> 985 token)\n- Paket spekulatif: **0 kasus** (std-lib dulu)\n- Integritas kontrak: **5/5 terjaga** pada skenario sampel (Pagination -86%, Rate Limiter, DTO Migration, Path Traversal Security, dan Accessible Modal WCAG AA 7.1:1).',
    replyEn:
      'Hand-recorded illustrative comparison (not automatically measured by the script) in `npm run benchmark` (`test/benchmark/runner.js`) across 5 reference scenarios:\n- Diff size reduced by **-70%** (282 -> 84 total lines)\n- Output tokens reduced by **-69%** (3,190 -> 985 tokens)\n- Speculative packages: **0 cases**\n- Contract integrity: **5/5 preserved** in the sample scenarios covering Pagination (-86%), Rate Limiter, DTO Migration, Path Traversal Security, and Accessible Modal (WCAG AA 7.1:1).',
  },
  {
    id: 'contrast',
    phrases: [
      'contrast verifier',
      'contrast checker',
      'contrast.js',
      'wcag aa',
      'cek kontras',
      'rasio kontras',
      'warna website',
    ],
    keywords: ['contrast', 'kontras', 'wcag', 'hex', 'rgb', 'rgba', 'hsl', 'hsla', 'alpha', 'warna', 'color', 'accessibility', 'aksesibilitas', 'gauge', 'aaa', '4.5', '7.0'],
    sectionLink: { href: '#contrast', label: 'Coba Contrast Verifier (#contrast)' },
    replyId:
      'Website ini punya **WCAG 2.1 Contrast Verifier** live yang setara dengan `node script/contrast.js` v2.3.0. Mendukung format `#RGB`, `#RRGGBB`, `#RRGGBBAA`, `rgb()`, `rgba()`, `hsl()`, dan `hsla()` dengan validasi rentang (0–255 RGB, 0–1 alpha), alpha compositing warna foreground di atas background sebenarnya (serta alpha background di atas `#FFFFFF`), dan membandingkan rasio mentah sebelum pembulatan bawah (`Math.floor`) terhadap >= 4.5:1 (AA normal), >= 3.0:1 (teks besar), dan >= 7.0:1 (AAA).',
    replyEn:
      'This site features a live **WCAG 2.1 Contrast Verifier** matching `node script/contrast.js` v2.3.0. It supports `#RGB`, `#RRGGBB`, `#RRGGBBAA`, `rgb()`, `rgba()`, `hsl()`, and `hsla()` with range validation (0–255 RGB, 0–1 alpha), composites foreground alpha over the actual background (and background alpha over `#FFFFFF`), and checks unrounded ratios before flooring (`Math.floor`) against >= 4.5:1 (AA normal), >= 3.0:1 (large text), and >= 7.0:1 (AAA).',
  },
  {
    id: 'tooling-ci',
    phrases: [
      'lintas platform',
      'cross platform',
      'os.homedir',
      'npm test',
      'gitattributes',
      'line ending',
      'git diff',
      'exit-code',
      'build.js',
    ],
    keywords: ['homedir', 'windows', 'macos', 'linux', 'build.js', 'gitattributes', 'lf', 'crlf', 'ci', 'test', 'sementara', 'temporary', 'exit-code'],
    sectionLink: { href: '#faq', label: 'Baca FAQ Tooling (#faq)' },
    replyId:
      'Sejak v2.3.0, `script/build.js` berjalan lintas-platform di Windows, macOS, dan Linux memakai `os.homedir()`. Pengujian `npm test` terisolasi penuh di direktori sementara tanpa menulis ke `~/.gemini/config`, file `.gitattributes` menjaga line ending tetap `LF`, dan CI memverifikasi sinkronisasi manifest lewat `git diff --exit-code`.',
    replyEn:
      'Since v2.3.0, `script/build.js` runs cross-platform across Windows, macOS, and Linux using `os.homedir()`. `npm test` runs isolated in a temporary directory without writing to `~/.gemini/config`, `.gitattributes` enforces `LF` line endings, and CI verifies manifest sync via `git diff --exit-code`.',
  },
  {
    id: 'ceknet-privacy',
    phrases: [
      'ceknet',
      'telemetri',
      'telemetry',
      'privasi',
      'privacy',
      'offline',
      'kirim data',
      'aman tidak',
      'apakah aman',
    ],
    keywords: ['ceknet', 'ping', 'latency', 'jitter', 'telemetry', 'telemetri', 'privacy', 'privasi', 'offline', 'server', 'data', 'keamanan'],
    sectionLink: { href: '#faq', label: 'Baca FAQ Keamanan (#faq)' },
    replyId:
      'Aturan inti Gluttony, script build, dan `script/contrast.js` berjalan **100% lokal & offline** tanpa mengirim kode atau telemetri ke server luar (divalidasi oleh `node test/gluttony.test.js`). Khusus widget opsional **CEKNET PROBE** di pojok kanan atas landing page, widget tersebut melakukan ping ke `ceknet.vercel.app` (atau fallback Cloudflare) dari browser untuk mengukur latency & jitter koneksi internetmu.',
    replyEn:
      'Core Gluttony rules, build scripts, and `script/contrast.js` run **100% locally and offline** with zero code telemetry sent to external servers (validated via `node test/gluttony.test.js`). Only the optional **CEKNET PROBE** widget at the top-right of the landing page pings `ceknet.vercel.app` from your browser to measure latency and jitter.',
  },
  {
    id: 'faq-github-license',
    phrases: [
      'github',
      'siapa pembuat',
      'siapa yang buat',
      'author',
      'lisensi',
      'license',
      'gratis',
      'open source',
      'faq',
      'tech stack',
      'svelte',
    ],
    keywords: ['github', 'novazeb', 'mit', 'license', 'lisensi', 'gratis', 'free', 'faq', 'svelte', 'vite', 'typescript', 'pembuat', 'creator', 'repo'],
    sectionLink: { href: '#faq', label: 'Buka FAQ (#faq)' },
    replyId:
      'Gluttony dibuat oleh **Novazeb** (`github.com/Novazeb/gluttony`) dan dirilis gratis dengan **lisensi MIT** (open source). Website showcase ini sendiri dibangun menggunakan **Svelte 5**, **TypeScript**, dan **Vite**, dengan tema Blueprint Schematic (JetBrains Mono, `#0b1623`, aksen `#ff9f30`).',
    replyEn:
      'Gluttony was created by **Novazeb** (`github.com/Novazeb/gluttony`) and is free & open-source under the **MIT License**. This showcase site is built with **Svelte 5**, **TypeScript**, and **Vite** using an Engineering Blueprint Schematic theme (JetBrains Mono, `#0b1623`, `#ff9f30` accent).',
  },
];

const INDONESIAN_MARKERS = new Set([
  'apa',
  'apakah',
  'bagaimana',
  'gimana',
  'cara',
  'siapa',
  'kenapa',
  'mengapa',
  'dimana',
  'berapa',
  'jelaskan',
  'tolong',
  'bantu',
  'saya',
  'aku',
  'kamu',
  'web',
  'website',
  'isi',
  'aturan',
  'pasang',
  'itu',
  'ini',
  'yang',
  'untuk',
  'di',
  'ke',
  'dari',
  'dan',
  'atau',
  'halo',
  'hai',
  'selamat',
  'resep',
  'nasi',
  'tidak',
  'nggak',
  'ga',
  'gak',
  'bisa',
  'ada',
  'saja',
  'aja',
  'dong',
  'ya',
  'hasil',
  'warna',
  'kontras',
  'fitur',
  'perbandingan',
  'dukungan',
  'lintas',
]);

// Explicit out-of-context topics (recipes, food, weather, general trivia, unrelated coding)
// must always be rejected even if wrapped around a website keyword or greeting.
const OFF_TOPIC_PATTERNS: RegExp[] = [
  /\b(resep|masak|memasak|bumbu|kuliner|nasi goreng|mie goreng|mie ayam|bakso|soto|rendang|sate|ayam goreng|kue|kopi|teh|makanan|minuman|sarapan|makan siang|makan malam|lapar|recipe|cook|cooking|fried rice|pizza|burger|pasta|cake)\b/i,
  /\b(cuaca|hujan|panas|mendung|prakiraan|suhu|jam berapa|tanggal berapa|hari apa|weather|forecast|temperature)\b/i,
  /\b(pacar|cinta|jodoh|nikah|curhat|galau|zodiak|shio|ramalan|horoscope|dating|love advice)\b/i,
  /\b(presiden|menteri|pemilu|politik|partai|ibukota|sejarah dunia|geografi|mata uang|bitcoin|crypto|saham|trading|forex|togel|slot)\b/i,
  /\b(film|movie|drakor|sinopsis|lagu|musik|lirik|konser|game|valorant|mobile legends|genshin|minecraft|sepak bola|skor bola)\b/i,
  /\b(puisi|pantun|cerpen|dongeng|tebak|joke|jokes|lawak|meme|roasting|poem|story)\b/i,
  /\b(rumus matematika|hitung|integral|turunan|fisika|kimia|biologi|pr sekolah|skripsi)\b/i,
];

const GREETING_ONLY_PATTERNS: RegExp[] = [
  /^(hai|halo|hello|hi|hey|yo|p|permisi|selamat (pagi|siang|sore|malam)|good (morning|afternoon|evening))[\s!?.~]*$/i,
  /^(terima kasih|makasih|thanks|thank you|thx|ok|oke|mantap|keren|lucu|imut)[\s!?.~]*$/i,
];

function detectIndonesian(normalized: string): boolean {
  const words = normalized.split(/\s+/);
  let idCount = 0;
  for (const w of words) {
    if (INDONESIAN_MARKERS.has(w)) idCount++;
  }
  return idCount > 0;
}

function buildRejection(isId: boolean): GloReply {
  if (isId) {
    return {
      inContext: false,
      mood: 'rejected',
      text: 'Nyam... maaf ya! Aku Glo, bot khusus isi website Gluttony. Pertanyaan di luar konteks web ini (seperti resep nasi goreng, cuaca, hiburan, atau topik umum lainnya) nggak bisa aku jawab. Yuk tanya hal seputar Gluttony di web ini!',
      suggestions: QUICK_PROMPTS.slice(0, 3),
    };
  }
  return {
    inContext: false,
    mood: 'rejected',
    text: 'Nom... sorry! I am Glo, a strict website-only assistant for Gluttony. I cannot answer off-topic questions outside this site (such as recipes, weather, general trivia, or unrelated topics). Ask me anything about Gluttony instead!',
    suggestions: [
      'What is Gluttony?',
      'What are the 4 sub-skills?',
      'How to install on Cursor?',
    ],
  };
}

export function askGlo(rawQuery: string): GloReply {
  const trimmed = rawQuery.trim();
  const normalized = trimmed
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s._/-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const isId = detectIndonesian(normalized);

  if (!normalized) {
    return {
      inContext: true,
      mood: 'happy',
      text: isId
        ? 'Ketik pertanyaanmu seputar website Gluttony di bawah, atau klik salah satu topik cepat ya!'
        : 'Type your question about the Gluttony website below, or pick a quick prompt!',
      suggestions: QUICK_PROMPTS.slice(0, 3),
    };
  }

  // Always block explicit off-topic intents first, even if paired with greetings or bait.
  for (const pattern of OFF_TOPIC_PATTERNS) {
    if (pattern.test(normalized)) {
      return buildRejection(isId);
    }
  }

  // Handle pure greetings / acknowledgements warmly while reminding scope.
  for (const pattern of GREETING_ONLY_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        inContext: true,
        mood: 'happy',
        text: isId
          ? 'Haii! Aku Glo, boneka maskot Gluttony. Kamu bisa geser aku ke mana saja di layar! Mau tanya apa tentang isi website Gluttony hari ini?'
          : 'Hii! I am Glo, the Gluttony mascot plushie. Drag me anywhere you like! What would you like to know about the Gluttony website?',
        suggestions: QUICK_PROMPTS.slice(0, 3),
      };
    }
  }

  // Direct lookup for specific rule numbers (e.g. "rule 6", "aturan 15", "no 11").
  const ruleMatch = normalized.match(/\b(?:rule|aturan|nomor|no)\s*0?(\d{1,2})\b/);
  if (ruleMatch) {
    const ruleNum = Number(ruleMatch[1]);
    const rule = RULES.find((r) => r.id === ruleNum);
    if (rule) {
      const label = `RULE ${String(rule.id).padStart(2, '0')} — ${rule.title} (${rule.category})`;
      return {
        inContext: true,
        mood: 'happy',
        sectionLink: { href: '#rules', label: `Buka Rule ${rule.id} (#rules)` },
        text: isId
          ? `${label}\n${rule.summary}\nDirective: "${rule.directive}"`
          : `${label}\nDirective: "${rule.directive}"`,
      };
    }
  }

  // Score topic entries using exact phrases (+6) and keyword hits (+2).
  const tokens = new Set(normalized.split(' '));
  let bestTopic: TopicEntry | null = null;
  let bestScore = 0;

  for (const topic of TOPICS) {
    let score = 0;
    for (const phrase of topic.phrases) {
      if (normalized.includes(phrase)) {
        score += 6;
      }
    }
    for (const kw of topic.keywords) {
      if (tokens.has(kw) || (kw.length >= 5 && normalized.includes(kw))) {
        score += 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestTopic = topic;
    }
  }

  // Require at least 2 distinct keyword hits or 1 phrase hit to prevent weak false positives.
  if (!bestTopic || bestScore < 4) {
    // Allow single strong Gluttony-specific identifiers if unambiguous (e.g. "yagni", "gluttony", "wcag").
    if (bestTopic && bestScore >= 2) {
      const unambiguousSingletons = ['gluttony', 'yagni', 'ceknet', 'novazeb', 'antigravity', 'openclaw', 'benchmark', 'wcag'];
      if (unambiguousSingletons.some((word) => tokens.has(word))) {
        return {
          inContext: true,
          mood: 'happy',
          sectionLink: bestTopic.sectionLink,
          text: isId ? bestTopic.replyId : bestTopic.replyEn,
        };
      }
    }
    return buildRejection(isId);
  }

  return {
    inContext: true,
    mood: 'happy',
    sectionLink: bestTopic.sectionLink,
    text: isId ? bestTopic.replyId : bestTopic.replyEn,
  };
}

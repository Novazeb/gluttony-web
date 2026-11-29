<script lang="ts">
  import { copyText } from '../lib/clipboard';

  const skills = [
    {
      name: 'gluttony',
      version: 'v2.2.0',
      badge: 'CORE ENGINE',
      featured: true,
      title: 'Lean Software Architecture & YAGNI',
      desc: 'The best code is the code never written. Rejects speculative complexity, single-implementor interfaces, and premature wrappers. Leads on line 1 with direct technical diffs, enforcing standard library and native platform features first.',
      highlights: [
        'Answer-First on line 1 with zero pleasantries',
        '3 Intensities: lite, full (default), and strict',
        'Auto-escalates on auth, payments, migrations, public APIs',
        'Absolute safety gates for destructive terminal commands'
      ],
      cmd: '/gluttony [lite|full|strict]',
      iconPath: 'M13 10V3L4 14h7v7l9-11h-7z'
    },
    {
      name: 'gluttony-refactor',
      version: 'v2.2.0',
      badge: 'SUB-SKILL',
      featured: false,
      title: 'Safe Restructuring & Contract Integrity',
      desc: 'Behavior-preserving refactoring bracketed by verification. Maps caller blast radii, runs ground-truth tests before touching code, applies surgical structural diffs, and proves zero regression.',
      highlights: [
        '4-Phase Protocol: Investigate -> Baseline -> Transform -> Verify',
        'Contract preservation: backward compatibility enforced',
        'Atomic operations: one transformation unit at a time',
        'Maps caller blast radius before structural editing'
      ],
      cmd: '/gluttony-refactor [path]',
      iconPath: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'
    },
    {
      name: 'gluttony-audit',
      version: 'v2.2.0',
      badge: 'READ-ONLY SCANNER',
      featured: false,
      title: 'Bloat Hunter & Dependency Auditor',
      desc: 'Strictly read-only codebase auditor. Scans workspace or modified diffs for YAGNI violations, single-implementor abstractions, unneeded libraries (lodash, moment, axios), and AI comment slop.',
      highlights: [
        'Strictly read-only: zero mutations to source files',
        'Axis 1: Single-implementor interfaces & wrapper bloat',
        'Axis 2: Native stdlib replacements for heavy packages',
        'Ranked deletion punch-list sorted by impact'
      ],
      cmd: '/gluttony-audit [path]',
      iconPath: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4'
    },
    {
      name: 'gluttony-ui',
      version: 'v2.2.0',
      badge: 'UI & WCAG AA',
      featured: true,
      title: 'Web Interface Hygiene & Accessibility',
      desc: 'Eliminates monotonic cyan-purple generic AI templates and unmotivated glow orbs. Enforces the Purpose Test, WCAG AA contrast (>= 4.5:1), visible keyboard focus rings, and >= 44x44px mobile touch targets.',
      highlights: [
        'The Purpose Test: Every visual technique must serve hierarchy',
        'Color discipline: 2-3 core colors + 1 deliberate accent',
        'WCAG AA compliance: mathematical contrast verification',
        'Zero-dependency script/contrast.js utility included'
      ],
      cmd: '/gluttony-ui [lite|full|strict]',
      iconPath: 'M4 5h16v4H4V5zm0 8h8v6H4v-6zm10 0h6v6h-6v-6z'
    }
  ];

  let copiedIdx = $state<number | null>(null);

  async function copyCmd(cmd: string, idx: number) {
    if (await copyText(cmd)) {
      copiedIdx = idx;
      setTimeout(() => {
        copiedIdx = null;
      }, 2000);
    }
  }
</script>

<section id="skills" class="skills-section container">
  <div class="bp-section-head">
    <div class="bp-section-left">
      <span class="bp-index font-mono">[04] CANONICAL ARSENAL</span>
      <h2 class="bp-title">Engineered Sub-Skills</h2>
      <p class="bp-desc">
        Purpose-built modules targeting core engineering, refactoring contracts, bloat audits, and UI contrast.
      </p>
    </div>
    <span class="badge-tag font-mono">4 MODULES</span>
  </div>

  <!-- Asymmetric Blueprint Grid: Flagship modules span full width; pair splits middle row -->
  <div class="skills-grid">
    {#each skills as skill, idx}
      <article class="skill-card key-card" class:featured={skill.featured}>
        <div class="skill-main-col">
          <div class="card-top">
            <div class="icon-square" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d={skill.iconPath} stroke-linecap="square" stroke-linejoin="miter"></path>
              </svg>
            </div>
            <div class="card-badges">
              <span class="badge-tag">{skill.badge}</span>
              <span class="badge-version font-mono">{skill.version}</span>
            </div>
          </div>

          <div class="card-heading">
            <h3 class="skill-name font-mono">{skill.name}</h3>
            <h4 class="skill-title">{skill.title}</h4>
          </div>

          <p class="skill-desc">{skill.desc}</p>
        </div>

        <div class="skill-detail-col">
          <ul class="highlights-list">
            {#each skill.highlights as item}
              <li class="highlight-item">
                <span class="check-bullet font-mono" aria-hidden="true">&gt;</span>
                <span>{item}</span>
              </li>
            {/each}
          </ul>

          <div class="card-footer">
            <button type="button" onclick={() => copyCmd(skill.cmd, idx)} class="cmd-pill-strip">
              <span class="cmd-strip-text font-mono">{skill.cmd}</span>
              <span class="copy-tag font-mono">{copiedIdx === idx ? 'COPIED' : 'COPY'}</span>
            </button>
          </div>
        </div>
      </article>
    {/each}
  </div>
</section>

<style>
  .skills-section {
    width: 100%;
    box-sizing: border-box;
  }

  .skills-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 18px;
    width: 100%;
    box-sizing: border-box;
  }

  .skill-card {
    padding: 24px 28px 24px 24px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    background-color: var(--color-ink);
    box-sizing: border-box;
    min-width: 0;
  }

  .skill-card.featured {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: 1.15fr 0.85fr;
    gap: 28px;
    border-left: 3px solid var(--color-coral-pulse);
  }

  .skill-main-col,
  .skill-detail-col {
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
  }

  .card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .icon-square {
    width: 36px;
    height: 36px;
    border-radius: 0px;
    background-color: var(--color-obsidian);
    border: 1px solid var(--color-border);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--color-coral-pulse);
    flex-shrink: 0;
  }

  .card-badges {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .badge-version {
    font-size: 11px;
    color: var(--color-smoke);
  }

  .card-heading {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .skill-name {
    font-size: clamp(17px, 3vw, 20px);
    font-weight: 700;
    color: var(--color-pure-white);
    word-break: break-word;
  }

  .skill-title {
    font-size: 13.5px;
    font-weight: 500;
    color: var(--color-coral-pulse);
    line-height: 1.4;
  }

  .skill-desc {
    font-size: 13.5px;
    color: var(--color-ash);
    line-height: 1.6;
  }

  .highlights-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-top: 10px;
    border-top: 1px solid var(--color-border);
  }

  .skill-card.featured .highlights-list {
    border-top: none;
    padding-top: 0;
  }

  .highlight-item {
    display: flex;
    align-items: baseline;
    gap: 8px;
    font-size: 12.5px;
    color: var(--color-ash);
    line-height: 1.45;
  }

  .check-bullet {
    color: var(--color-coral-pulse);
    font-weight: 700;
    flex-shrink: 0;
  }

  .card-footer {
    margin-top: auto;
    padding-top: 6px;
    width: 100%;
  }

  .cmd-pill-strip {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    background-color: var(--color-obsidian);
    border: 1px solid var(--color-border);
    border-radius: 0px;
    padding: 9px 12px;
    color: var(--color-pure-white);
    font-size: 12px;
    cursor: pointer;
    min-height: 40px;
    transition: border-color 150ms ease, background-color 150ms ease;
    box-sizing: border-box;
    min-width: 0;
  }

  .cmd-strip-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
  }

  .cmd-pill-strip:hover {
    border-color: var(--color-coral-pulse);
    background-color: #0c1826;
  }

  .copy-tag {
    font-size: 10px;
    color: var(--color-smoke);
    letter-spacing: 0.5px;
    flex-shrink: 0;
  }

  @media (max-width: 860px) {
    .skills-grid,
    .skill-card.featured {
      grid-template-columns: 1fr;
    }

    .skill-card {
      padding: 18px;
    }

    .skill-card.featured .highlights-list {
      border-top: 1px solid var(--color-border);
      padding-top: 10px;
    }
  }

  @media (max-width: 768px) {
    .cmd-pill-strip {
      min-height: 44px;
    }
  }
</style>

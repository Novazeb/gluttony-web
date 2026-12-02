<script lang="ts">
  import { onMount } from 'svelte';
  import { copyText } from '../lib/clipboard';
  import CeknetWidget from './CeknetWidget.svelte';

  let { starCount }: { starCount: number | null } = $props();

  type PlatformKey = 'claude' | 'cursor' | 'antigravity' | 'codex' | 'windsurf';

  const harnessOptions: Record<PlatformKey, { name: string; cmd: string; short: string }> = {
    claude: {
      name: 'Claude Code',
      cmd: '/plugin install gluttony@gluttony',
      short: 'CLAUDE.md',
    },
    cursor: {
      name: 'Cursor',
      cmd: 'curl -fsSL https://raw.githubusercontent.com/Novazeb/gluttony/main/.cursor/rules/gluttony.mdc -o .cursor/rules/gluttony.mdc',
      short: '.cursorrules',
    },
    antigravity: {
      name: 'Antigravity',
      cmd: 'antigravity plugin install Novazeb/gluttony',
      short: 'GEMINI.md',
    },
    codex: {
      name: 'Codex',
      cmd: 'codex plugin add Novazeb/gluttony',
      short: 'AGENTS.md',
    },
    windsurf: {
      name: 'Windsurf',
      cmd: 'curl -fsSL https://raw.githubusercontent.com/Novazeb/gluttony/main/.windsurf/rules/gluttony.md -o .windsurf/rules/gluttony.md',
      short: '.windsurf',
    },
  };

  let selectedHarness = $state<PlatformKey>('claude');
  let copyState = $state<'idle' | 'copied'>('idle');
  let currentCmd = $derived(harnessOptions[selectedHarness].cmd);

  async function copyCurrentCommand() {
    if (await copyText(currentCmd)) {
      copyState = 'copied';
      setTimeout(() => {
        copyState = 'idle';
      }, 2200);
    }
  }

  onMount(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        copyCurrentCommand();
      }
    };
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  });
</script>

<section class="hero-section">
  <div class="hero-atmosphere" aria-hidden="true">
    <div class="mesh-grid"></div>
  </div>

  <div class="hero-shell container">
    <!-- Top-right row keeps Ceknet strictly right-aligned on all screens without colliding with fixed navbar -->
    <div class="hero-top-utility">
      <CeknetWidget />
    </div>

    <!-- Split-Screen Blueprint Layout (text left, wireframe schematic right) -->
    <div class="hero-split">
      <div class="hero-primary">
        <div class="eyebrow-tag">
          <span class="pulse-dot" aria-hidden="true"></span>
          <span class="eyebrow-text font-mono">GLUTTONY v2.3.0 / SCHEMATIC PROTOCOL</span>
        </div>

        <h1 class="hero-headline font-mono">
          Maximum signal, zero fluff.<br />
          Relentless execution.
        </h1>

        <p class="hero-subheadline">
          Minimal sufficient engineering mode for autonomous coding agents.
          Enforces YAGNI, deletes AI boilerplate, preserves contracts, and verifies WCAG AA UI.
        </p>

        <div class="hero-actions">
          <button type="button" onclick={copyCurrentCommand} class="btn-mist hero-btn">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
            <span>{copyState === 'copied' ? 'Copied to clipboard' : 'Copy Install Command'}</span>
          </button>

          <a href="https://github.com/Novazeb/gluttony" target="_blank" rel="noopener noreferrer" class="btn-ghost hero-btn">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
            <span>View on GitHub</span>
            {#if starCount !== null}
              <span class="hero-star-pill font-mono">★ {starCount}</span>
            {/if}
          </a>
        </div>

        <div class="harness-selector font-mono" role="tablist" aria-label="Select Target AI Harness">
          {#each Object.entries(harnessOptions) as [key, opt]}
            <button
              type="button"
              class="harness-tab-btn"
              class:active={selectedHarness === key}
              onclick={() => (selectedHarness = key as PlatformKey)}
              role="tab"
              aria-selected={selectedHarness === key}
            >
              <span>{opt.name}</span>
              <span class="harness-badge">{opt.short}</span>
            </button>
          {/each}
        </div>

        <button
          type="button"
          class="terminal-command-well"
          onclick={copyCurrentCommand}
          aria-label="Copy installation command for {harnessOptions[selectedHarness].name}"
        >
          <span class="cmd-content-left">
            <span class="cmd-prompt font-mono">$</span>
            <span class="cmd-text font-mono">{currentCmd}</span>
          </span>
          <span class="cmd-right-group font-mono">
            <span class="cmd-shortcut hide-mobile">Ctrl+K</span>
            <span class="cmd-badge" class:copied={copyState === 'copied'}>
              {#if copyState === 'copied'}
                <span>COPIED</span>
              {:else}
                <span>COPY</span>
              {/if}
            </span>
          </span>
        </button>

        <div class="hero-meta-strip font-mono">
          <span>v2.3.0</span>
          <span class="divider">/</span>
          <span>YAGNI First</span>
          <span class="divider">/</span>
          <span>Preserve Contracts</span>
          <span class="divider">/</span>
          <span>14 Validated Manifests</span>
        </div>
      </div>

      <!-- Schematic Wireframe Architecture Diagram (Right column) -->
      <div class="hero-schematic key-card" aria-label="Gluttony Simplicity Ladder Schematic">
        <div class="schematic-header font-mono">
          <span class="text-coral">FIG 01 // SIMPLICITY LADDER</span>
          <span class="text-smoke">REV 2.3.0</span>
        </div>

        <svg viewBox="0 0 460 360" class="schematic-svg" role="img" aria-label="Gluttony four-stage execution diagram">
          <!-- Drafting Border & Scale Ticks -->
          <rect x="8" y="8" width="444" height="344" fill="none" stroke="#1c2b3a" stroke-width="1" />
          <line x1="8" y1="36" x2="452" y2="36" stroke="#1c2b3a" stroke-width="1" stroke-dasharray="3 3" />

          <!-- Node 01: Safety Gate -->
          <rect x="28" y="48" width="210" height="52" fill="#07101a" stroke="#ff9f30" stroke-width="1.5" />
          <text x="40" y="69" fill="#ff9f30" font-size="10" font-family="JetBrains Mono" font-weight="700">GATE 00 // PRECEDENCE</text>
          <text x="40" y="87" fill="#f0f0f0" font-size="11" font-family="JetBrains Mono">Safety + Contracts First</text>

          <!-- Angular connector -->
          <polyline points="238,74 268,74 268,128 248,128" fill="none" stroke="#38bdf8" stroke-width="1.2" />
          <polygon points="248,124 240,128 248,132" fill="#38bdf8" />

          <!-- Node 02: YAGNI + Local Reuse -->
          <rect x="28" y="106" width="210" height="52" fill="#0e1b2a" stroke="#1c2b3a" stroke-width="1.5" />
          <text x="40" y="127" fill="#7f93ad" font-size="10" font-family="JetBrains Mono">STEP 01 // YAGNI FILTER</text>
          <text x="40" y="145" fill="#f0f0f0" font-size="11" font-family="JetBrains Mono">Reuse Local &gt; Stdlib</text>

          <!-- Angular connector -->
          <line x1="133" y1="158" x2="133" y2="178" stroke="#1c2b3a" stroke-width="1.5" />

          <!-- Node 03: Smallest Diff -->
          <rect x="28" y="178" width="210" height="52" fill="#0e1b2a" stroke="#1c2b3a" stroke-width="1.5" />
          <text x="40" y="199" fill="#7f93ad" font-size="10" font-family="JetBrains Mono">STEP 02 // ROOT CAUSE</text>
          <text x="40" y="217" fill="#f0f0f0" font-size="11" font-family="JetBrains Mono">Minimal Surgical Diff</text>

          <!-- Angular connector -->
          <line x1="133" y1="230" x2="133" y2="250" stroke="#00ff9d" stroke-width="1.2" />

          <!-- Node 04: Verified Output -->
          <rect x="28" y="250" width="210" height="52" fill="#07101a" stroke="#00ff9d" stroke-width="1.5" />
          <text x="40" y="271" fill="#00ff9d" font-size="10" font-family="JetBrains Mono" font-weight="700">GATE 03 // VERIFIED</text>
          <text x="40" y="289" fill="#f0f0f0" font-size="11" font-family="JetBrains Mono">Runnable Test + Build Pass</text>

          <!-- Right Side Spec Callouts -->
          <rect x="278" y="48" width="154" height="254" fill="#07101a" stroke="#1c2b3a" stroke-width="1" />
          <text x="292" y="72" fill="#8b9bb4" font-size="10" font-family="JetBrains Mono" font-weight="700">BENCHMARK SPEC</text>
          <line x1="292" y1="82" x2="418" y2="82" stroke="#1c2b3a" stroke-width="1" />

          <text x="292" y="106" fill="#7f93ad" font-size="9.5" font-family="JetBrains Mono">DIFF REDUCTION</text>
          <text x="292" y="124" fill="#ff9f30" font-size="16" font-family="JetBrains Mono" font-weight="700">-70% (282-&gt;84)</text>

          <text x="292" y="158" fill="#7f93ad" font-size="9.5" font-family="JetBrains Mono">TOKEN DELTA</text>
          <text x="292" y="176" fill="#f0f0f0" font-size="16" font-family="JetBrains Mono" font-weight="700">-69% OUTPUT</text>

          <text x="292" y="210" fill="#7f93ad" font-size="9.5" font-family="JetBrains Mono">CONTRACTS</text>
          <text x="292" y="228" fill="#00ff9d" font-size="14" font-family="JetBrains Mono" font-weight="700">5/5 PRESERVED</text>

          <text x="292" y="262" fill="#7f93ad" font-size="9.5" font-family="JetBrains Mono">MODES</text>
          <text x="292" y="280" fill="#8b9bb4" font-size="11" font-family="JetBrains Mono">[lite | full | strict]</text>

          <!-- Bottom Dimension Line -->
          <line x1="28" y1="326" x2="432" y2="326" stroke="#1c2b3a" stroke-width="1" />
          <line x1="28" y1="320" x2="28" y2="332" stroke="#7f93ad" stroke-width="1" />
          <line x1="432" y1="320" x2="432" y2="332" stroke="#7f93ad" stroke-width="1" />
          <text x="230" y="340" text-anchor="middle" fill="#7f93ad" font-size="9" font-family="JetBrains Mono">SSOT COMPILE TARGETS: 14 PLATFORMS</text>
        </svg>
      </div>
    </div>
  </div>
</section>

<style>
  .hero-section {
    position: relative;
    min-height: 82dvh;
    padding-top: 78px;
    padding-bottom: 40px;
    width: 100%;
    max-width: 100vw;
    background-color: var(--color-void-black);
  }

  .hero-atmosphere {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 0;
    overflow: hidden;
  }

  .mesh-grid {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, rgba(28, 43, 58, 0.7) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(28, 43, 58, 0.7) 1px, transparent 1px);
    background-size: 32px 32px;
  }

  .hero-shell {
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  /* Keep Ceknet top-right at landing page top edge cleanly aligned across every breakpoint */
  .hero-top-utility {
    display: flex;
    justify-content: flex-end;
    width: 100%;
  }

  /* Collapse wrapper gap cleanly when Ceknet is dragged into free-floating fixed mode */
  .hero-top-utility:has(:global(.ceknet-widget.floating)) {
    display: contents;
  }

  .hero-split {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
    align-items: center;
    gap: 36px;
    width: 100%;
  }

  .hero-primary {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
    min-width: 0;
  }

  .eyebrow-tag {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background-color: var(--color-ink);
    border: 1px solid var(--color-border);
    padding: 6px 12px;
    border-radius: 0px;
    margin-bottom: 18px;
    max-width: 100%;
  }

  .eyebrow-text {
    font-size: 11px;
    font-weight: 500;
    color: var(--color-ash);
    letter-spacing: 0.08em;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .hero-headline {
    font-size: clamp(2.15rem, 4.4vw, 3.6rem);
    font-weight: 700;
    line-height: 1.14;
    letter-spacing: -0.02em;
    color: var(--color-pure-white);
    margin-bottom: 18px;
    max-width: 100%;
  }

  .hero-subheadline {
    font-size: 1rem;
    font-weight: 400;
    line-height: 1.6;
    color: var(--color-ash);
    max-width: 60ch;
    margin-bottom: 24px;
  }

  .hero-actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 22px;
    width: 100%;
  }

  .hero-btn {
    padding: 10px 18px;
    font-size: 0.875rem;
    border-radius: 0px;
  }

  .hero-star-pill {
    background: rgba(255, 159, 48, 0.12);
    border: 1px solid var(--color-border);
    color: var(--color-coral-pulse);
    padding: 2px 7px;
    border-radius: 0px;
    font-size: 11px;
  }

  .harness-selector {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 12px;
    max-width: 100%;
    overflow-x: auto;
    scrollbar-width: none;
    padding: 2px 0;
  }

  .harness-selector::-webkit-scrollbar {
    display: none;
  }

  .harness-tab-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: var(--color-ink);
    border: 1px solid var(--color-border);
    color: var(--color-ash);
    font-size: 11.5px;
    padding: 7px 12px;
    border-radius: 0px;
    cursor: pointer;
    transition: border-color 150ms ease, color 150ms ease, background-color 150ms ease;
    white-space: nowrap;
  }

  .harness-tab-btn:hover {
    color: var(--color-pure-white);
    border-color: var(--color-border-strong);
  }

  .harness-tab-btn.active {
    background: var(--color-graphite);
    color: var(--color-coral-pulse);
    border-color: var(--color-coral-pulse);
  }

  .harness-badge {
    font-size: 10px;
    color: var(--color-smoke);
  }

  .harness-tab-btn.active .harness-badge {
    color: var(--color-coral-pulse);
  }

  .terminal-command-well {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background-color: var(--color-obsidian);
    border: 1px solid var(--color-border);
    border-radius: 0px;
    padding: 11px 14px;
    cursor: pointer;
    margin-bottom: 24px;
    transition: border-color 150ms ease, background-color 150ms ease;
    width: 100%;
    max-width: 560px;
    text-align: left;
  }

  .terminal-command-well:hover {
    border-color: var(--color-coral-pulse);
    background-color: #0c1826;
  }

  .cmd-content-left {
    display: flex;
    align-items: center;
    gap: 8px;
    overflow: hidden;
    white-space: nowrap;
    min-width: 0;
  }

  .cmd-prompt {
    color: var(--color-success-green);
    font-size: 13px;
    flex-shrink: 0;
  }

  .cmd-text {
    color: var(--color-pure-white);
    font-size: 12.5px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .cmd-right-group {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .cmd-shortcut {
    font-size: 10px;
    color: var(--color-smoke);
    border: 1px solid var(--color-border);
    border-radius: 0px;
    padding: 2px 6px;
    background: var(--color-ink);
  }

  .cmd-badge {
    display: inline-flex;
    align-items: center;
    color: var(--color-smoke);
    font-size: 10.5px;
    letter-spacing: 0.5px;
    padding-left: 8px;
    border-left: 1px solid var(--color-border);
  }

  .cmd-badge.copied {
    color: var(--color-success-green);
    font-weight: 600;
  }

  .hero-meta-strip {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    font-size: 11.5px;
    color: var(--color-smoke);
  }

  .divider {
    color: var(--color-border-strong);
  }

  /* Right schematic column */
  .hero-schematic {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }

  .schematic-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--color-border);
    padding-right: 14px;
  }

  .schematic-svg {
    width: 100%;
    height: auto;
    display: block;
  }

  @media (max-width: 960px) {
    .hero-split {
      grid-template-columns: 1fr;
      gap: 28px;
    }
  }

  @media (max-width: 768px) {
    .hero-section {
      padding-top: 72px;
      padding-bottom: 28px;
    }

    .hero-shell {
      gap: 16px;
    }

    .hero-headline {
      font-size: clamp(1.7rem, 7.2vw, 2.3rem);
      margin-bottom: 14px;
    }

    .hero-subheadline {
      font-size: 0.9375rem;
      margin-bottom: 18px;
    }

    .hero-actions {
      flex-direction: column;
      align-items: stretch;
    }

    .hero-btn,
    .harness-tab-btn,
    .terminal-command-well {
      min-height: 44px;
    }

    .hide-mobile {
      display: none;
    }

    .hero-meta-strip {
      font-size: 11px;
      gap: 8px;
    }
  }

  @media (max-width: 640px) {
    .harness-selector {
      flex-wrap: wrap;
      overflow-x: visible;
    }

    .hero-schematic {
      padding: 12px;
    }
  }
</style>

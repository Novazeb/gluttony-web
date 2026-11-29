<script lang="ts">
  import { copyText } from '../lib/clipboard';

  const primaryPlatforms = [
    {
      name: 'Claude Code',
      category: 'Anthropic CLI',
      install: '/plugin install gluttony@gluttony',
      desc: 'Automatic session load via CLAUDE.md and slash commands.',
      badge: 'OFFICIAL',
    },
    {
      name: 'OpenAI Codex',
      category: 'Agent Harness',
      install: 'codex plugin add Novazeb/gluttony',
      desc: 'Native AGENTS.md protocol and developer manifest support.',
      badge: 'MARKETPLACE',
    },
    {
      name: 'Google Antigravity',
      category: 'Google Agentic IDE',
      install: 'antigravity plugin install Novazeb/gluttony',
      desc: 'Pre-loaded skills, sidecar viewers, and GEMINI.md rules.',
      badge: 'BUILTIN',
    },
  ];

  const rulePlatforms = [
    {
      name: 'Cursor IDE',
      category: 'AI Code Editor',
      install: 'auto-applied via .cursor/rules',
      desc: 'Always-on .mdc rules with zero prompt overhead.',
      badge: '.MDC RULES',
    },
    {
      name: 'Windsurf IDE',
      category: 'Flow-based Editor',
      install: 'auto-applied via .windsurf/rules',
      desc: 'Cascade integration preserving project contracts.',
      badge: 'ALWAYS-ON',
    },
    {
      name: 'Cline / Roo-Code',
      category: 'Autonomous Agent',
      install: 'auto-applied via .clinerules',
      desc: 'Strict autonomous verification and safety gates.',
      badge: 'SYSTEM PROMPT',
    },
    {
      name: 'OpenClaw',
      category: 'Agent Framework',
      install: 'openclaw skill add gluttony',
      desc: 'SSOT skill compilation and sub-agent execution.',
      badge: 'SKILL',
    },
    {
      name: 'Devin',
      category: 'Cognitive Engine',
      install: 'configured via .devin-plugin',
      desc: 'Autonomous engineering mode with YAGNI enforcement.',
      badge: 'PLUGIN',
    },
    {
      name: 'Kiro Steering',
      category: 'AWS Harness',
      install: 'configured via .kiro/steering',
      desc: 'Autonomous steering directives and safety gates.',
      badge: 'STEERING',
    },
  ];

  let copiedKey = $state<string | null>(null);

  async function copyInstall(cmd: string, key: string) {
    if (await copyText(cmd)) {
      copiedKey = key;
      setTimeout(() => {
        copiedKey = null;
      }, 2000);
    }
  }
</script>

<section id="platforms" class="platforms-section container">
  <div class="bp-section-head">
    <div class="bp-section-left">
      <span class="bp-index font-mono">[08] UNIVERSAL COMPILATION</span>
      <h2 class="bp-title">One Rule Source. 14 Validated Manifests.</h2>
      <p class="bp-desc">
        Compiled from a Single Source of Truth via <code>node script/build.js</code> into native rule formats.
      </p>
    </div>
    <span class="badge-tag font-mono">SSOT COMPILER</span>
  </div>

  <!-- Asymmetric Blueprint Showcase: Primary CLI runners (left 1.1fr) + IDE & Steering targets (right 1.4fr) -->
  <div class="platforms-asymmetric">
    <div class="primary-stack">
      {#each primaryPlatforms as p}
        <button
          type="button"
          class="platform-tile primary-tile key-card"
          onclick={() => copyInstall(p.install, p.name)}
          aria-label="Copy install command for {p.name}"
        >
          <span class="tile-top">
            <span class="tile-header-left">
              <span class="platform-name">{p.name}</span>
              <span class="platform-category font-mono">{p.category}</span>
            </span>
            <span class="badge-tag">{p.badge}</span>
          </span>

          <span class="platform-desc">{p.desc}</span>

          <span class="tile-install font-mono">
            <span class="install-text">{p.install}</span>
            <span class="copy-hint font-mono">{copiedKey === p.name ? 'COPIED' : 'COPY'}</span>
          </span>
        </button>
      {/each}
    </div>

    <div class="secondary-matrix">
      {#each rulePlatforms as p}
        <button
          type="button"
          class="platform-tile key-card"
          onclick={() => copyInstall(p.install, p.name)}
          aria-label="Copy install command for {p.name}"
        >
          <span class="tile-top">
            <span class="tile-header-left">
              <span class="platform-name">{p.name}</span>
              <span class="platform-category font-mono">{p.category}</span>
            </span>
            <span class="badge-tag">{p.badge}</span>
          </span>

          <span class="platform-desc">{p.desc}</span>

          <span class="tile-install font-mono">
            <span class="install-text">{p.install}</span>
            <span class="copy-hint font-mono">{copiedKey === p.name ? 'COPIED' : 'COPY'}</span>
          </span>
        </button>
      {/each}
    </div>
  </div>
</section>

<style>
  .platforms-section {
    width: 100%;
    box-sizing: border-box;
  }

  /* Asymmetric 2-zone grid avoids forbidden 3-column equal-width row */
  .platforms-asymmetric {
    display: grid;
    grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.35fr);
    gap: 18px;
    width: 100%;
    box-sizing: border-box;
  }

  .primary-stack {
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
  }

  .secondary-matrix {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 14px;
    min-width: 0;
  }

  .platform-tile {
    padding: 18px 24px 18px 18px;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    text-align: left;
    gap: 10px;
    background-color: var(--color-ink);
    border-radius: 0px;
    border: 1px solid var(--color-border);
    cursor: pointer;
    transition: border-color 150ms ease;
    box-sizing: border-box;
    min-width: 0;
    width: 100%;
  }

  .primary-tile {
    flex: 1;
    border-left: 3px solid var(--color-coral-pulse);
  }

  .platform-tile:hover {
    border-color: var(--color-coral-pulse);
  }

  .tile-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
  }

  .tile-header-left {
    display: flex;
    flex-direction: column;
  }

  .platform-name {
    font-size: 15px;
    font-weight: 700;
    color: var(--color-pure-white);
  }

  .platform-category {
    font-size: 10.5px;
    color: var(--color-smoke);
    display: block;
    margin-top: 2px;
  }

  .platform-desc {
    font-size: 13px;
    color: var(--color-ash);
    line-height: 1.5;
  }

  .tile-install {
    margin-top: auto;
    background-color: var(--color-obsidian);
    border: 1px solid var(--color-border);
    border-radius: 0px;
    padding: 7px 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 11px;
    color: var(--color-pure-white);
    min-width: 0;
    width: 100%;
  }

  .install-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .copy-hint {
    font-size: 9.5px;
    color: var(--color-smoke);
    flex-shrink: 0;
  }

  @media (max-width: 960px) {
    .platforms-asymmetric {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 640px) {
    .secondary-matrix {
      grid-template-columns: 1fr;
    }

    .platform-tile {
      padding: 16px;
      min-height: 44px;
    }
  }
</style>

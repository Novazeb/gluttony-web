<script lang="ts">
  import { copyText } from '../lib/clipboard';

  type CommandKey = 'gluttony' | 'refactor' | 'audit' | 'ui';

  let activeTab = $state<CommandKey>('gluttony');
  let copied = $state(false);
  let displayedText = $state('');
  let isStreaming = $state(false);
  let streamTimer: number | null = null;

  const commandData: Record<CommandKey, {
    cmd: string;
    label: string;
    tag: string;
    badge: string;
    description: string;
    sampleOutput: string;
    rules: string[];
  }> = {
    gluttony: {
      cmd: '/gluttony full',
      label: 'Core Engineering',
      tag: 'SIMPLICITY LADDER / YAGNI',
      badge: 'DEFAULT',
      description: 'Maximum signal, zero conversational fluff. Applies standard library first, native platform features, smallest diff at root cause, and auto-escalates to strict mode on auth/payments.',
      sampleOutput: `[strict: security/contract boundary touched]
1. Root cause: setInterval timers in TokenBucket leaky on reconnects.
2. Direct fix: replace interval with native setTimeout debouncer and WeakRef cache.
3. Verification: 100,000 synthetic requests passed, memory footprint flat at 14MB.

Diff: -32 lines third-party cron, +6 lines native timer. Backward compatible.`,
      rules: [
        'Line 1 Answer-First: Zero pleasantries or conversational preambles',
        'Simplicity Ladder: Stdlib first, native platform features before packages',
        'Cognitive Cap: Top 5 items prioritized without concealing risk',
        'Auto-Escalation: Escalate to strict on auth, payments, migrations, public APIs',
      ],
    },
    refactor: {
      cmd: '/gluttony-refactor src/services/auth.ts',
      label: 'gluttony-refactor',
      tag: '4-PHASE VERIFICATION BRACKET',
      badge: 'v2.2.0',
      description: 'Behavior-preserving structural restructuring. Brackets every edit with verification: Investigate, Baseline, Transform, Verify. Zero regression guarantee.',
      sampleOutput: `### Extract Function: parseBearerToken
- Blast radius: 6 callers, 2 files (src/api/auth.ts, src/middleware/jwt.ts)
- Risk: medium (shared request boundary)
- Baseline: 18 unit tests passed, 0 type errors
- Diff: unified duplicated header substring slices into parseBearerToken(req)
- Verification: 18 unit tests re-run, all passed. Zero contract breaks.

Summary: 1 operation applied, 2 files changed, all verifications passed.`,
      rules: [
        'Phase 1 Investigate: Map blast radius and identify all public interfaces',
        'Phase 2 Baseline: Run existing tests and types to establish ground truth',
        'Phase 3 Transform: Smallest structural diff without adding speculative features',
        'Phase 4 Verify: Re-run baseline to prove exact behavioral equivalence',
      ],
    },
    audit: {
      cmd: '/gluttony-audit',
      label: 'gluttony-audit',
      tag: 'PASSIVE BLOAT HUNTER',
      badge: 'READ-ONLY',
      description: 'Strictly passive code auditor scanning for YAGNI violations, single-implementor interfaces, redundant dependencies (lodash, moment, axios), and AI comment slop.',
      sampleOutput: `### High
- src/utils/date.ts:12: dependency 'moment' -> replace with native Intl.DateTimeFormat
- src/services/wrapper.ts:1-45: passthrough wrapper with no transformation -> call service directly

### Medium
- src/types/user.ts:4: single-implementor interface IUserService -> use concrete class directly

### Low
- src/api/auth.ts:45: code-paraphrasing comment '// validate token' -> remove noise

Summary: 4 findings (2 high, 1 medium, 1 low), ~60 lines pruned, 1 dependency removed.`,
      rules: [
        'Strictly Read-Only: Never modifies files, runs only non-mutating checks',
        'Axis 1 YAGNI: Single-implementor interfaces, unused generic wrappers',
        'Axis 2 Dependency Bloat: Lodash -> ES2020+, Axios -> Fetch, Moment -> Intl',
        'Axis 3 Comment Hygiene: Deletes code-restating comments and ASCII banners',
      ],
    },
    ui: {
      cmd: '/gluttony-ui strict',
      label: 'gluttony-ui',
      tag: 'WCAG AA / PURPOSE TEST',
      badge: 'ACCESSIBLE',
      description: 'Authentic interface hygiene: eliminates cyan-purple generic AI templates, enforces WCAG AA minimum 4.5:1 contrast, visible focus rings, and 44x44px mobile touch targets.',
      sampleOutput: `1. Purpose Test: flat elevation (#0b1623), no gratuitous background glow orbs.
2. WCAG AA Contrast: text #f0f0f0 on surface #0e1b2a yields 15.24:1 (target >= 4.5:1 PASS).
3. Focus Trap: Tab key cycles strictly within modal action buttons; Esc dispatches cancel.
4. Mobile Touch Targets: Confirm and Cancel buttons sized 48px height (>= 44px PASS).

Verified via: node script/contrast.js "#f0f0f0" "#0e1b2a" --target=normal`,
      rules: [
        'The Purpose Test: Every visual element must serve functional hierarchy',
        'Color Restraint: 2-3 core colors + 1 deliberate accent, flat elevation',
        'Platform Accessibility: WCAG AA 4.5:1 contrast, 44x44px touch targets',
        'Built-in Contrast Utility: node script/contrast.js integration',
      ],
    },
  };

  function cancelStream() {
    if (streamTimer !== null) {
      cancelAnimationFrame(streamTimer);
      streamTimer = null;
    }
    isStreaming = false;
  }

  function startStream(fullText: string) {
    cancelStream();
    displayedText = '';
    isStreaming = true;
    let idx = 0;

    const step = () => {
      idx = Math.min(fullText.length, idx + 12);
      displayedText = fullText.slice(0, idx);
      if (idx < fullText.length) {
        streamTimer = requestAnimationFrame(step);
      } else {
        isStreaming = false;
        streamTimer = null;
      }
    };
    streamTimer = requestAnimationFrame(step);
  }

  function replaySimulation() {
    startStream(commandData[activeTab].sampleOutput);
  }

  // Static-first default on tab selection; Replay animates on explicit user request.
  $effect(() => {
    const text = commandData[activeTab].sampleOutput;
    cancelStream();
    displayedText = text;
    return cancelStream;
  });

  async function copyCurrentCmd() {
    if (await copyText(commandData[activeTab].cmd)) {
      copied = true;
      setTimeout(() => {
        copied = false;
      }, 2000);
    }
  }
</script>

<section id="cockpit" class="cockpit-section container">
  <div class="bp-section-head">
    <div class="bp-section-left">
      <span class="bp-index font-mono">[01] INTERACTIVE COCKPIT</span>
      <h2 class="bp-title">The Gluttony Command Center</h2>
      <p class="bp-desc">
        Four purpose-built skills designed to keep autonomous agents lean, correct, and surgical.
      </p>
    </div>
    <span class="badge-tag">{commandData[activeTab].badge}</span>
  </div>

  <div class="cockpit-window key-card">
    <div class="window-titlebar font-mono">
      <span class="window-title">SIMULATOR // {commandData[activeTab].cmd}</span>
      <span class="window-meta text-smoke">STATIC PREVIEW</span>
    </div>

    <div class="command-bar-wrapper">
      <div class="command-search-bar">
        <svg class="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>

        <div class="command-pills" role="tablist" aria-label="Select Gluttony command skill">
          <button
            type="button"
            class="cmd-pill"
            class:active={activeTab === 'gluttony'}
            onclick={() => (activeTab = 'gluttony')}
            role="tab"
            aria-selected={activeTab === 'gluttony'}
          >
            <span class="cmd-pill-slash">/</span>gluttony
          </button>
          <button
            type="button"
            class="cmd-pill"
            class:active={activeTab === 'refactor'}
            onclick={() => (activeTab = 'refactor')}
            role="tab"
            aria-selected={activeTab === 'refactor'}
          >
            <span class="cmd-pill-slash">/</span>refactor
          </button>
          <button
            type="button"
            class="cmd-pill"
            class:active={activeTab === 'audit'}
            onclick={() => (activeTab = 'audit')}
            role="tab"
            aria-selected={activeTab === 'audit'}
          >
            <span class="cmd-pill-slash">/</span>audit
          </button>
          <button
            type="button"
            class="cmd-pill"
            class:active={activeTab === 'ui'}
            onclick={() => (activeTab = 'ui')}
            role="tab"
            aria-selected={activeTab === 'ui'}
          >
            <span class="cmd-pill-slash">/</span>ui
          </button>
        </div>

        <button type="button" onclick={copyCurrentCmd} class="btn-mist cmd-copy-btn">
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </div>

    <div class="cockpit-body">
      <div class="cockpit-pane info-pane">
        <div class="pane-header">
          <span class="pane-tag font-mono">{commandData[activeTab].tag}</span>
          <h3 class="pane-title font-mono">{commandData[activeTab].cmd}</h3>
          <p class="pane-desc">{commandData[activeTab].description}</p>
        </div>

        <div class="pane-rules-list">
          <span class="list-label font-mono">ENFORCED RULES:</span>
          {#each commandData[activeTab].rules as rule}
            <div class="rule-item">
              <span class="rule-marker" aria-hidden="true">&gt;</span>
              <span class="rule-text">{rule}</span>
            </div>
          {/each}
        </div>
      </div>

      <div class="cockpit-pane terminal-pane">
        <div class="terminal-header font-mono">
          <span class="terminal-tab">OUTPUT SAMPLE</span>
          <div class="terminal-header-right">
            <button
              type="button"
              class="term-rerun-btn font-mono"
              onclick={replaySimulation}
              aria-label="Replay sample output"
            >
              <span>{isStreaming ? 'Streaming...' : 'Replay'}</span>
            </button>
            <span class="terminal-status">{isStreaming ? 'STREAMING' : 'READY'}</span>
          </div>
        </div>

        <div class="terminal-content font-mono">
          <div class="term-line term-prompt">
            <span class="term-user">user@gluttony</span>:<span class="term-dir">~/repo</span>$ {commandData[activeTab].cmd}
          </div>
          <div class="term-divider"></div>
          <div class="term-body font-mono">
            {#each displayedText.split('\n') as line}
              {#if line.startsWith('[strict:')}
                <div class="line-strict font-mono">{line}</div>
              {:else if line.startsWith('### ')}
                <div class="line-header font-mono">{line}</div>
              {:else if /^\d+\.\s/.test(line)}
                <div class="line-step font-mono">
                  <span class="step-num">{line.slice(0, 3)}</span><span>{line.slice(3)}</span>
                </div>
              {:else if line.startsWith('Diff:') || line.startsWith('Summary:') || line.startsWith('Verified via:')}
                <div class="line-summary font-mono">{line}</div>
              {:else if line.startsWith('- ')}
                <div class="line-bullet font-mono">{line}</div>
              {:else if line.trim() === ''}
                <div class="line-spacer"></div>
              {:else}
                <div class="line-default font-mono">{line}</div>
              {/if}
            {/each}
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<style>
  .cockpit-section {
    width: 100%;
    box-sizing: border-box;
  }

  .cockpit-window {
    position: relative;
    overflow: hidden;
    background-color: var(--color-ink);
    width: 100%;
    box-sizing: border-box;
  }

  .window-titlebar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 28px 10px 16px;
    border-bottom: 1px solid var(--color-border);
    background-color: var(--color-void-black);
    gap: 8px;
  }

  .window-title {
    font-size: 11px;
    color: var(--color-ash);
    letter-spacing: 0.4px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .window-meta {
    font-size: 10px;
    letter-spacing: 0.6px;
    flex-shrink: 0;
  }

  .command-bar-wrapper {
    padding: 12px 16px;
    border-bottom: 1px solid var(--color-border);
    background-color: var(--color-void-black);
    width: 100%;
    box-sizing: border-box;
  }

  .command-search-bar {
    display: flex;
    align-items: center;
    gap: 10px;
    background-color: var(--color-obsidian);
    border: 1px solid var(--color-border);
    border-radius: 0px;
    padding: 6px 10px;
    width: 100%;
    box-sizing: border-box;
    min-width: 0;
  }

  .search-icon {
    color: var(--color-smoke);
    flex-shrink: 0;
  }

  .command-pills {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-grow: 1;
    min-width: 0;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .command-pills::-webkit-scrollbar {
    display: none;
  }

  .cmd-pill {
    background: transparent;
    border: 1px solid transparent;
    color: var(--color-ash);
    font-family: var(--font-mono);
    font-size: 11.5px;
    padding: 6px 10px;
    border-radius: 0px;
    cursor: pointer;
    white-space: nowrap;
    transition: border-color 150ms ease, background-color 150ms ease, color 150ms ease;
    flex-shrink: 0;
  }

  .cmd-pill:hover {
    color: var(--color-pure-white);
    background-color: rgba(28, 43, 58, 0.4);
  }

  .cmd-pill.active {
    background-color: var(--color-graphite);
    color: var(--color-coral-pulse);
    border-color: var(--color-coral-pulse);
  }

  .cmd-pill-slash {
    color: var(--color-coral-pulse);
    font-weight: 600;
  }

  .cmd-copy-btn {
    padding: 6px 12px;
    font-size: 11.5px;
    flex-shrink: 0;
    min-height: 36px;
  }

  .cockpit-body {
    display: grid;
    grid-template-columns: 1fr 1.25fr;
    min-height: 360px;
    width: 100%;
    box-sizing: border-box;
  }

  .cockpit-pane {
    padding: 20px;
    box-sizing: border-box;
    min-width: 0;
  }

  .info-pane {
    border-right: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
    gap: 20px;
    background-color: var(--color-ink);
  }

  .pane-tag {
    font-size: 10.5px;
    color: var(--color-coral-pulse);
    letter-spacing: 0.8px;
    display: block;
    margin-bottom: 6px;
  }

  .pane-title {
    font-size: clamp(16px, 3vw, 19px);
    font-weight: 600;
    color: var(--color-pure-white);
    margin-bottom: 8px;
    word-break: break-word;
  }

  .pane-desc {
    font-size: 13.5px;
    color: var(--color-ash);
    line-height: 1.6;
  }

  .pane-rules-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .list-label {
    font-size: 10.5px;
    color: var(--color-smoke);
    letter-spacing: 0.8px;
    margin-bottom: 2px;
  }

  .rule-item {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    font-size: 12.5px;
    color: var(--color-pure-white);
    line-height: 1.45;
  }

  .rule-marker {
    color: var(--color-coral-pulse);
    font-weight: 700;
    flex-shrink: 0;
  }

  .terminal-pane {
    background-color: var(--color-obsidian);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .terminal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--color-border);
    margin-bottom: 14px;
    gap: 8px;
  }

  .terminal-tab {
    color: var(--color-ash);
    letter-spacing: 0.5px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .terminal-header-right {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .term-rerun-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--color-ink);
    border: 1px solid var(--color-border);
    color: var(--color-pure-white);
    font-size: 10.5px;
    padding: 4px 10px;
    border-radius: 0px;
    cursor: pointer;
    min-height: 30px;
    transition: border-color 150ms ease;
  }

  .term-rerun-btn:hover {
    border-color: var(--color-coral-pulse);
  }

  .terminal-status {
    font-size: 10px;
    color: var(--color-success-green);
    letter-spacing: 0.5px;
    flex-shrink: 0;
  }

  .terminal-content {
    font-size: 12px;
    line-height: 1.55;
    color: var(--color-pure-white);
    overflow-x: auto;
    max-width: 100%;
  }

  .term-line {
    margin-bottom: 8px;
  }

  .term-prompt {
    color: var(--color-pure-white);
    word-break: break-all;
  }

  .term-user {
    color: var(--color-info-blue);
  }

  .term-dir {
    color: var(--color-success-green);
  }

  .term-divider {
    height: 1px;
    background-color: var(--color-border);
    margin: 10px 0;
  }

  .term-body {
    display: flex;
    flex-direction: column;
    gap: 3px;
    color: var(--color-ash);
    font-family: var(--font-mono);
    max-width: 100%;
    min-height: 200px;
  }

  .line-strict {
    color: var(--color-coral-pulse);
    font-weight: 600;
    background: rgba(255, 159, 48, 0.08);
    padding: 3px 8px;
    border-radius: 0px;
    border-left: 2px solid var(--color-coral-pulse);
    margin-bottom: 4px;
  }

  .line-header {
    color: var(--color-pure-white);
    font-weight: 600;
    margin-top: 6px;
    letter-spacing: 0.3px;
  }

  .line-step {
    display: flex;
    gap: 4px;
    color: var(--color-pure-white);
  }

  .step-num {
    color: var(--color-coral-pulse);
    font-weight: 600;
    flex-shrink: 0;
  }

  .line-summary {
    color: var(--color-success-green);
    font-weight: 500;
    margin-top: 6px;
    padding-top: 4px;
    border-top: 1px dashed var(--color-border-strong);
  }

  .line-bullet {
    color: var(--color-pure-white);
    padding-left: 6px;
  }

  .line-spacer {
    height: 6px;
  }

  .line-default {
    color: var(--color-ash);
  }

  @media (max-width: 860px) {
    .cockpit-body {
      grid-template-columns: 1fr;
    }

    .info-pane {
      border-right: none;
      border-bottom: 1px solid var(--color-border);
      padding: 16px;
    }

    .terminal-pane {
      padding: 16px;
    }
  }

  @media (max-width: 768px) {
    .cmd-pill,
    .cmd-copy-btn,
    .term-rerun-btn {
      min-height: 44px;
    }

    .cmd-pill {
      min-width: 48px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
  }

  @media (max-width: 560px) {
    .command-search-bar {
      flex-wrap: wrap;
    }

    .command-pills {
      flex-wrap: wrap;
      overflow-x: visible;
    }

    .cmd-copy-btn {
      width: 100%;
    }
  }
</style>

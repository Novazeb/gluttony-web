<script lang="ts">
  type FaqItem = {
    id: string;
    question: string;
    category: 'Architecture' | 'Workflow' | 'Security';
    answer: string;
    takeaway: string;
  };

  const faqList: FaqItem[] = [
    {
      id: 'faq-intelligence',
      question: 'Does Gluttony reduce LLM reasoning or starve model context?',
      category: 'Architecture',
      answer: 'No. Stripping conversational filler and speculative abstractions frees attention for real AST analysis and interface contracts. In the hand-recorded 5-scenario illustrative comparison inside runner.js, diff footprint shrinks by 70% (282 to 84 lines) and output tokens drop by 69%.',
      takeaway: 'Answer-First + YAGNI focuses attention on root causes instead of boilerplate.',
    },
    {
      id: 'faq-escalation',
      question: 'How does the automatic escalation to [strict] mode trigger?',
      category: 'Security',
      answer: 'Gluttony monitors file paths and code boundaries. When an edit touches authentication handlers, payment gateways, database migrations, cryptography, or public schema contracts, the agent escalates from [full] to [strict], discloses `[strict: security/contract boundary touched]`, and enforces runnable verification.',
      takeaway: 'Auto-escalation prevents silent contract or security regressions.',
    },
    {
      id: 'faq-models',
      question: 'Which LLMs and agent harnesses are compatible?',
      category: 'Architecture',
      answer: 'Gluttony is markdown/TOML rule-driven and compiles natively across 14 manifests including Claude Code (CLAUDE.md), Cursor (.cursor/rules), Google Antigravity (GEMINI.md), Windsurf, Cline (.clinerules), OpenClaw, and universal AGENTS.md.',
      takeaway: 'One canonical rule source compiles to 14 platform formats.',
    },
    {
      id: 'faq-stdlib',
      question: 'Why does Gluttony mandate standard library before adding dependencies?',
      category: 'Architecture',
      answer: 'External packages add supply-chain attack surface, license risk, and upgrade churn. Gluttony follows the Simplicity Ladder: YAGNI -> Local Reuse -> Standard Library -> Native Platform -> External Package only when materially needed.',
      takeaway: 'Zero unneeded packages, smaller attack surface.',
    },
    {
      id: 'faq-privacy',
      question: 'Is any proprietary codebase or telemetry sent to external servers?',
      category: 'Security',
      answer: 'No. Gluttony rules, build scripts, and `script/contrast.js` execute 100% locally with zero tracking beacons or external telemetry servers. (Only the optional landing-page Ceknet box pings `ceknet.vercel.app` from your browser.)',
      takeaway: 'Core Gluttony agent rules run offline and air-gapped safe.',
    },
    {
      id: 'faq-prompt-vs-rules',
      question: 'How is Gluttony different from loose custom prompt instructions?',
      category: 'Workflow',
      answer: 'Loose prompts drift as conversations grow. Gluttony defines a 16-rule precedence hierarchy (`lite`, `full`, `strict`), mandatory confirmation before destructive shell/DB commands, and isolated repository tests (`npm test`) running in a temporary directory without writing to `~/.gemini/config`.',
      takeaway: 'Deterministic precedence rules validated by isolated `npm test` runs.',
    },
    {
      id: 'faq-tooling',
      question: 'How does cross-platform compilation and CI sync verification work?',
      category: 'Workflow',
      answer: 'Since v2.3.0, `script/build.js` compiles cross-platform across Windows, macOS, and Linux using `os.homedir()`. `.gitattributes` enforces consistent LF line endings, `npm test` runs safely in a temporary directory without touching `~/.gemini/config`, and CI verifies manifest sync with `git diff --exit-code`.',
      takeaway: 'Cross-platform `os.homedir()` builds, LF line endings via `.gitattributes`, and CI `git diff --exit-code` checks.',
    },
  ];

  let openId = $state<string | null>('faq-intelligence');
  let selectedCategory = $state<'ALL' | 'Architecture' | 'Workflow' | 'Security'>('ALL');
  let searchQuery = $state('');

  let filteredFaqs = $derived.by(() => {
    const q = searchQuery.trim().toLowerCase();
    return faqList.filter((f) => {
      const matchesCat = selectedCategory === 'ALL' || f.category === selectedCategory;
      const matchesSearch = !q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q) || f.takeaway.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  });

  function toggleFaq(id: string) {
    openId = openId === id ? null : id;
  }
</script>

<section id="faq" class="faq-section container">
  <div class="bp-section-head">
    <div class="bp-section-left">
      <span class="bp-index font-mono">[09] TECHNICAL FAQ</span>
      <h2 class="bp-title">Frequently Asked Questions</h2>
      <p class="bp-desc">
        Architectural decisions, escalation rules, and runtime boundaries behind Gluttony.
      </p>
    </div>
    <span class="badge-tag font-mono">{filteredFaqs.length} ENTRIES</span>
  </div>

  <div class="faq-controls">
    <div class="search-box">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
      </svg>
      <input
        type="text"
        bind:value={searchQuery}
        placeholder="Search FAQ (e.g. strict, telemetry)..."
        aria-label="Filter FAQ questions by keyword"
        class="search-input font-mono"
      />
    </div>

    <div class="category-pills" role="group" aria-label="Filter FAQ by category">
      {#each ['ALL', 'Architecture', 'Workflow', 'Security'] as cat}
        <button
          type="button"
          class="cat-pill font-mono"
          class:active={selectedCategory === cat}
          onclick={() => (selectedCategory = cat as 'ALL' | 'Architecture' | 'Workflow' | 'Security')}
        >
          {cat}
        </button>
      {/each}
    </div>
  </div>

  <div class="faq-list">
    {#each filteredFaqs as faq}
      {@const isOpen = openId === faq.id}
      <div class="faq-card key-card" class:open={isOpen}>
        <button
          type="button"
          class="faq-header"
          onclick={() => toggleFaq(faq.id)}
          aria-expanded={isOpen}
          aria-controls={faq.id}
        >
          <div class="faq-title-group">
            <span class="faq-badge font-mono">{faq.category}</span>
            <span class="faq-question">{faq.question}</span>
          </div>

          <span class="toggle-indicator font-mono" aria-hidden="true">
            {isOpen ? '[-]' : '[+]'}
          </span>
        </button>

        {#if isOpen}
          <div id={faq.id} class="faq-body">
            <p class="faq-answer">{faq.answer}</p>
            <div class="faq-takeaway">
              <span class="takeaway-label font-mono">RULE TAKEAWAY:</span>
              <span class="takeaway-text font-mono">{faq.takeaway}</span>
            </div>
          </div>
        {/if}
      </div>
    {/each}

    {#if filteredFaqs.length === 0}
      <div class="no-results font-mono">
        <p>No matching questions found for "{searchQuery}".</p>
        <button type="button" class="btn-ghost" onclick={() => { searchQuery = ''; selectedCategory = 'ALL'; }}>
          Reset Filter
        </button>
      </div>
    {/if}
  </div>
</section>

<style>
  .faq-section {
    width: 100%;
    box-sizing: border-box;
  }

  .faq-controls {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 20px;
  }

  .search-box {
    display: flex;
    align-items: center;
    gap: 10px;
    background: var(--color-obsidian);
    border: 1px solid var(--color-border);
    border-radius: 0px;
    padding: 8px 14px;
    color: var(--color-ash);
  }

  .search-box:focus-within {
    border-color: var(--color-coral-pulse);
  }

  .search-input {
    background: transparent;
    border: none;
    outline: none;
    color: var(--color-pure-white);
    font-size: 13px;
    width: 100%;
    min-height: 28px;
  }

  .search-input:focus-visible {
    outline: none;
  }

  .search-input::placeholder {
    color: var(--color-smoke);
  }

  .category-pills {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  .cat-pill {
    background: var(--color-ink);
    border: 1px solid var(--color-border);
    border-radius: 0px;
    padding: 6px 12px;
    color: var(--color-ash);
    font-size: 11px;
    cursor: pointer;
    transition: border-color 150ms ease, background-color 150ms ease, color 150ms ease;
  }

  .cat-pill:hover {
    color: var(--color-pure-white);
    background: rgba(28, 43, 58, 0.4);
  }

  .cat-pill.active {
    background: var(--color-graphite);
    color: var(--color-coral-pulse);
    border-color: var(--color-coral-pulse);
  }

  .faq-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .faq-card {
    background: var(--color-ink);
    border: 1px solid var(--color-border);
    border-radius: 0px;
    overflow: hidden;
    padding: 0;
    transition: border-color 150ms ease;
  }

  .faq-card.open {
    border-color: var(--color-coral-pulse);
  }

  .faq-header {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    background: transparent;
    border: none;
    padding: 16px 28px 16px 20px;
    text-align: left;
    cursor: pointer;
    color: var(--color-pure-white);
  }

  .faq-title-group {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    min-width: 0;
  }

  .faq-badge {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.5px;
    padding: 2px 7px;
    border-radius: 0px;
    background: var(--color-obsidian);
    border: 1px solid var(--color-border);
    color: var(--color-ash);
    text-transform: uppercase;
  }

  .faq-question {
    font-size: 14.5px;
    font-weight: 600;
    color: var(--color-pure-white);
    line-height: 1.45;
  }

  .toggle-indicator {
    color: var(--color-ash);
    font-size: 12px;
    flex-shrink: 0;
  }

  .faq-body {
    padding: 16px 20px 20px 20px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    border-top: 1px solid var(--color-border);
  }

  .faq-answer {
    font-size: 13.5px;
    line-height: 1.6;
    color: var(--color-ash);
    margin: 0;
  }

  .faq-takeaway {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    background: var(--color-obsidian);
    border: 1px solid var(--color-border);
    border-left: 3px solid var(--color-coral-pulse);
    border-radius: 0px;
    padding: 10px 14px;
    font-size: 12px;
  }

  .takeaway-label {
    color: var(--color-coral-pulse);
    font-weight: 600;
    flex-shrink: 0;
  }

  .takeaway-text {
    color: var(--color-pure-white);
  }

  .no-results {
    padding: 30px;
    text-align: center;
    color: var(--color-ash);
    font-size: 13px;
    background: var(--color-ink);
    border: 1px dashed var(--color-border);
    border-radius: 0px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }

  @media (max-width: 768px) {
    .faq-header {
      padding: 14px;
      gap: 12px;
      min-height: 44px;
    }

    .cat-pill,
    .search-input {
      min-height: 44px;
    }

    .faq-question {
      font-size: 13.5px;
    }

    .faq-body {
      padding: 12px 14px 16px 14px;
    }

    .faq-takeaway {
      flex-direction: column;
      gap: 4px;
    }
  }
</style>

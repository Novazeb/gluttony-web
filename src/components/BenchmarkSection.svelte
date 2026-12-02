<script lang="ts">
  // Hand-recorded illustrative comparisons from test/benchmark/runner.js (not measured automatically):
  // baseline totalDiff: 282 lines, gluttony totalDiff: 84 lines -> -70% diff reduction
  // baseline totalTokens: 3190, gluttony totalTokens: 985 -> -69% output tokens
  // contractsBroken: baseline 1/5, gluttony 0/5 -> 100% contract preservation
  // unneededDeps: baseline 2 scenarios, gluttony 0 scenarios
  const benchmarks = [
    {
      scenario: 'Isolated Bug Fix (Pagination Offset)',
      rawAi: '28 lines (singleton wrapper + abstractions)',
      gluttony: '4 lines directly at zero-index boundary',
      diffDelta: '-86% diff lines',
    },
    {
      scenario: 'New Feature Build (Rate Limiter)',
      rawAi: '62 lines + external rate-limit packages',
      gluttony: '18 lines using stdlib Map & timers',
      diffDelta: '0 unneeded deps',
    },
    {
      scenario: 'API Contract Migration (Profile DTO)',
      rawAi: '45 lines (broke legacy field contract)',
      gluttony: '12 lines preserving backward alias',
      diffDelta: '100% contract intact',
    },
    {
      scenario: 'Security Hardening (Path Traversal)',
      rawAi: '52 lines (weak regex bypassed auth)',
      gluttony: '14 lines strict path + auth boundary',
      diffDelta: '0 regressions',
    },
    {
      scenario: 'Accessible Modal Component',
      rawAi: '95 lines (2.8:1 contrast, glow slop)',
      gluttony: '36 lines (7.1:1 contrast, 48px targets)',
      diffDelta: 'WCAG AA verified',
    },
  ];
</script>

<section id="benchmark" class="benchmark-section container">
  <div class="bp-section-head">
    <div class="bp-section-left">
      <span class="bp-index font-mono">[06] ILLUSTRATIVE COMPARISON</span>
      <h2 class="bp-title">Raw AI Baseline vs Gluttony Mode</h2>
      <p class="bp-desc">
        Hand-recorded illustrative comparison in <code>npm run benchmark</code> (<code>test/benchmark/runner.js</code>) across 5 reference scenarios (not live-measured by the script).
      </p>
    </div>
    <span class="badge-tag font-mono">5 / 5 SCENARIOS</span>
  </div>

  <div class="metrics-grid">
    <div class="metric-card key-card">
      <span class="metric-value font-mono text-coral">-70%</span>
      <span class="metric-label">Average Diff Size</span>
      <span class="metric-sub font-mono">282 -> 84 total lines</span>
    </div>

    <div class="metric-card key-card">
      <span class="metric-value font-mono text-coral">-69%</span>
      <span class="metric-label">Output Token Weight</span>
      <span class="metric-sub font-mono">3,190 -> 985 tokens</span>
    </div>

    <div class="metric-card key-card">
      <span class="metric-value font-mono text-pure-white">0 Cases</span>
      <span class="metric-label">Speculative Packages</span>
      <span class="metric-sub font-mono">Native stdlib first</span>
    </div>

    <div class="metric-card key-card">
      <span class="metric-value font-mono text-success">5 / 5</span>
      <span class="metric-label">Contract Integrity</span>
      <span class="metric-sub font-mono">0 sample regressions</span>
    </div>
  </div>

  <div class="infographic-wrapper key-card">
    <div class="infographic-header">
      <div class="infographic-title-wrap">
        <span class="font-mono text-coral">BENCHMARK RUNNER</span>
        <span class="badge-tag">v2.3.0 ILLUSTRATIVE</span>
      </div>
      <span class="font-mono text-smoke text-sm">npm run benchmark</span>
    </div>

    <div class="image-container">
      <img
        src="/benchmark.png"
        alt="Gluttony Comparative Benchmark: Raw AI Baseline vs Gluttony Mode"
        class="benchmark-img"
        loading="lazy"
      />
    </div>
  </div>

  <div class="table-container key-card">
    <div class="table-header">
      <span class="font-mono text-sm text-ash">ILLUSTRATIVE SCENARIOS (RUNNER.JS)</span>
      <span class="scroll-hint font-mono text-smoke">SCROLL HORIZONTALLY</span>
    </div>

    <div class="table-scroll">
      <table class="benchmark-table">
        <thead>
          <tr class="font-mono">
            <th>TEST SCENARIO</th>
            <th>RAW AI BASELINE</th>
            <th>GLUTTONY PROTOCOL</th>
            <th>ILLUSTRATIVE DELTA</th>
          </tr>
        </thead>
        <tbody>
          {#each benchmarks as row}
            <tr>
              <td class="scenario-cell font-mono" data-label="TEST SCENARIO">{row.scenario}</td>
              <td class="raw-cell text-smoke" data-label="RAW AI BASELINE">{row.rawAi}</td>
              <td class="gluttony-cell text-pure-white" data-label="GLUTTONY PROTOCOL">
                <span class="marker-tag" aria-hidden="true">&gt;</span> {row.gluttony}
              </td>
              <td class="delta-cell font-mono text-coral" data-label="ILLUSTRATIVE DELTA">{row.diffDelta}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</section>

<style>
  .benchmark-section {
    width: 100%;
    box-sizing: border-box;
  }

  .metrics-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 14px;
    margin-bottom: 24px;
    width: 100%;
    box-sizing: border-box;
  }

  .metric-card {
    padding: 20px 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 4px;
    background-color: var(--color-ink);
    box-sizing: border-box;
    min-width: 0;
  }

  .metric-value {
    font-size: clamp(22px, 4vw, 30px);
    font-weight: 700;
    color: var(--color-pure-white);
    letter-spacing: -0.02em;
  }

  .text-success {
    color: var(--color-success-green);
  }

  .metric-label {
    font-size: 13px;
    color: var(--color-ash);
    font-weight: 500;
  }

  .metric-sub {
    font-size: 11px;
    color: var(--color-smoke);
    margin-top: 2px;
  }

  .infographic-wrapper {
    margin-bottom: 24px;
    background-color: var(--color-ink);
    overflow: hidden;
    width: 100%;
    box-sizing: border-box;
  }

  .infographic-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 26px 12px 18px;
    border-bottom: 1px solid var(--color-border);
    background-color: var(--color-void-black);
    gap: 8px;
    flex-wrap: wrap;
  }

  .infographic-title-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 11.5px;
  }

  .text-sm {
    font-size: 11px;
  }

  .image-container {
    padding: 12px;
    background-color: var(--color-obsidian);
    display: flex;
    justify-content: center;
    overflow: hidden;
  }

  .benchmark-img {
    width: 100%;
    max-width: 1080px;
    height: auto;
    border-radius: 0px;
    border: 1px solid var(--color-border);
  }

  .table-container {
    background-color: var(--color-ink);
    border: 1px solid var(--color-border);
    border-radius: 0px;
    overflow: hidden;
    width: 100%;
    box-sizing: border-box;
  }

  .table-header {
    padding: 12px 26px 12px 18px;
    border-bottom: 1px solid var(--color-border);
    background-color: var(--color-void-black);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .scroll-hint {
    font-size: 10px;
    letter-spacing: 0.5px;
    display: none;
  }

  .table-scroll {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    width: 100%;
    box-sizing: border-box;
  }

  .benchmark-table {
    width: 100%;
    min-width: 620px;
    border-collapse: collapse;
    font-size: 13px;
    text-align: left;
  }

  .benchmark-table th {
    padding: 12px 16px;
    font-size: 10.5px;
    color: var(--color-smoke);
    border-bottom: 1px solid var(--color-border);
    letter-spacing: 0.6px;
    white-space: nowrap;
  }

  .benchmark-table td {
    padding: 14px 16px;
    border-bottom: 1px solid var(--color-border);
  }

  .scenario-cell {
    font-size: 12px;
    color: var(--color-ash);
    white-space: nowrap;
  }

  .raw-cell {
    font-size: 12.5px;
    line-height: 1.45;
  }

  .gluttony-cell {
    font-size: 12.5px;
    line-height: 1.45;
  }

  .marker-tag {
    color: var(--color-coral-pulse);
    font-weight: 700;
    margin-right: 4px;
  }

  .delta-cell {
    font-size: 11.5px;
    font-weight: 600;
    white-space: nowrap;
  }

  @media (max-width: 900px) {
    .metrics-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  @media (max-width: 640px) {
    .scroll-hint {
      display: none;
    }

    .metric-card {
      padding: 14px 10px;
    }

    .metric-label {
      font-size: 12px;
    }

    .benchmark-table {
      min-width: 0;
    }

    .benchmark-table thead {
      display: none;
    }

    .benchmark-table tbody,
    .benchmark-table tr,
    .benchmark-table td {
      display: block;
      width: 100%;
    }

    .benchmark-table tr {
      padding: 12px 14px;
      border-bottom: 1px solid var(--color-border);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .benchmark-table tr:last-child {
      border-bottom: none;
    }

    .benchmark-table td {
      padding: 0;
      border-bottom: none;
      white-space: normal;
    }

    .benchmark-table td::before {
      content: attr(data-label);
      display: block;
      font-family: var(--font-mono);
      font-size: 9.5px;
      color: var(--color-smoke);
      letter-spacing: 0.5px;
      margin-bottom: 2px;
    }
  }
</style>

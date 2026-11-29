<script lang="ts">
  let fgColor = $state('#F0F0F0');
  let bgColor = $state('#0B1623');

  function isValidHex(hexStr: string): boolean {
    const clean = hexStr.replace('#', '').trim();
    return /^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(clean);
  }

  function channelLuminance(val: number) {
    const c = val / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }

  function parseHex(hexStr: string): [number, number, number] {
    let clean = hexStr.replace('#', '').trim();
    if (clean.length === 3) {
      clean = clean.split('').map((c) => c + c).join('');
    }
    if (clean.length >= 6) {
      const r = parseInt(clean.slice(0, 2), 16) || 0;
      const g = parseInt(clean.slice(2, 4), 16) || 0;
      const b = parseInt(clean.slice(4, 6), 16) || 0;
      return [r, g, b];
    }
    return [240, 240, 240];
  }

  function getLuminance(rgb: [number, number, number]): number {
    return (
      0.2126 * channelLuminance(rgb[0]) +
      0.7152 * channelLuminance(rgb[1]) +
      0.0722 * channelLuminance(rgb[2])
    );
  }

  let fgValid = $derived(isValidHex(fgColor));
  let bgValid = $derived(isValidHex(bgColor));

  let ratio = $derived.by(() => {
    if (!fgValid || !bgValid) return 1.0;
    const l1 = getLuminance(parseHex(fgColor));
    const l2 = getLuminance(parseHex(bgColor));
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
  });

  let passNormal = $derived(ratio >= 4.5);
  let passLarge = $derived(ratio >= 3.0);
  let passAAA = $derived(ratio >= 7.0);

  let gaugeProgress = $derived(Math.min(1, Math.max(0, (ratio - 1) / 20)));
  let dashOffset = $derived(263.89 * (1 - gaugeProgress));
  let gaugeColor = $derived(ratio >= 7.0 ? '#00ff9d' : ratio >= 4.5 ? '#ff9f30' : '#ff7b72');

  const presets = [
    { name: 'Blueprint Primary', fg: '#F0F0F0', bg: '#0B1623' },
    { name: 'Dim Blueprint Gray', fg: '#8B9BB4', bg: '#0E1B2A' },
    { name: 'Verified Smoke Caption', fg: '#7F93AD', bg: '#0E1B2A' },
    { name: 'Amber CTA on Dark', fg: '#FF9F30', bg: '#0B1623' },
    { name: 'Slop Failure Case', fg: '#54728C', bg: '#1A222B' },
  ];

  function applyPreset(p: { fg: string; bg: string }) {
    fgColor = p.fg;
    bgColor = p.bg;
  }
</script>

<section id="contrast" class="contrast-section container">
  <div class="bp-section-head">
    <div class="bp-section-left">
      <span class="bp-index font-mono">[07] GLUTTONY-UI PROTOCOL</span>
      <h2 class="bp-title">Zero-Guesswork Contrast Verifier</h2>
      <p class="bp-desc">
        Mathematical verification over intuition. Validate every token against WCAG 2.1 AA thresholds.
      </p>
    </div>
    <span class="font-mono text-smoke text-sm">node script/contrast.js</span>
  </div>

  <div class="widget-card key-card">
    <div class="widget-header">
      <div class="widget-title-group">
        <span class="font-mono text-coral">WCAG 2.1 RATIO CALCULATOR</span>
        <span class="badge-tag">LIVE CLIENT UTILITY</span>
      </div>
      <span class="font-mono text-smoke text-sm">TARGET: &gt;= 4.5:1 AA</span>
    </div>

    <div class="widget-body">
      <div class="controls-column">
        <div class="input-group">
          <label class="input-label font-mono" for="fg-input">FOREGROUND (TEXT)</label>
          <div class="color-input-wrapper">
            <input
              id="fg-picker"
              type="color"
              value={fgValid ? (fgColor.startsWith('#') ? fgColor : `#${fgColor}`) : '#F0F0F0'}
              oninput={(e) => (fgColor = e.currentTarget.value.toUpperCase())}
              aria-label="Pick foreground color"
              class="color-swatch-input"
            />
            <input
              id="fg-input"
              type="text"
              bind:value={fgColor}
              class="recessed-well font-mono text-input"
              class:invalid={!fgValid}
              maxlength="7"
              aria-invalid={!fgValid}
            />
          </div>
          {#if !fgValid}
            <span class="input-error font-mono" role="alert">Enter valid 3 or 6-digit HEX (#RRGGBB).</span>
          {/if}
        </div>

        <div class="input-group">
          <label class="input-label font-mono" for="bg-input">BACKGROUND (SURFACE)</label>
          <div class="color-input-wrapper">
            <input
              id="bg-picker"
              type="color"
              value={bgValid ? (bgColor.startsWith('#') ? bgColor : `#${bgColor}`) : '#0B1623'}
              oninput={(e) => (bgColor = e.currentTarget.value.toUpperCase())}
              aria-label="Pick background color"
              class="color-swatch-input"
            />
            <input
              id="bg-input"
              type="text"
              bind:value={bgColor}
              class="recessed-well font-mono text-input"
              class:invalid={!bgValid}
              maxlength="7"
              aria-invalid={!bgValid}
            />
          </div>
          {#if !bgValid}
            <span class="input-error font-mono" role="alert">Enter valid 3 or 6-digit HEX (#RRGGBB).</span>
          {/if}
        </div>

        <div class="presets-wrap">
          <span class="presets-label font-mono">TOKEN PRESETS:</span>
          <div class="presets-pills">
            {#each presets as p}
              <button
                type="button"
                onclick={() => applyPreset(p)}
                class="preset-btn font-mono"
              >
                {p.name}
              </button>
            {/each}
          </div>
        </div>
      </div>

      <div class="preview-column">
        <div class="preview-gauge-row">
          <div
            class="live-preview-box"
            style="background-color: {bgValid ? bgColor : '#0B1623'}; color: {fgValid ? fgColor : '#F0F0F0'};"
          >
            <span class="preview-tag font-mono">LIVE PREVIEW</span>
            <h4 class="preview-headline">Minimal Sufficient Engineering</h4>
            <p class="preview-body">
              Enforcing authentic typography and contrast for human clarity.
            </p>
          </div>

          <div class="gauge-card">
            <div class="gauge-svg-wrap">
              <svg width="108" height="108" viewBox="0 0 100 100" class="gauge-svg" aria-label="Contrast ratio {ratio} to 1">
                <circle
                  cx="50"
                  cy="50"
                  r="43"
                  fill="none"
                  stroke="#1c2b3a"
                  stroke-width="6"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="43"
                  fill="none"
                  stroke={gaugeColor}
                  stroke-width="6"
                  stroke-linecap="butt"
                  stroke-dasharray="270.18"
                  stroke-dashoffset={270.18 * (1 - gaugeProgress)}
                  transform="rotate(-90 50 50)"
                />
              </svg>
              <div class="gauge-center-text">
                <span class="gauge-value font-mono" style="color: {gaugeColor}">{ratio}</span>
                <span class="gauge-unit font-mono">:1</span>
              </div>
            </div>
            <div class="gauge-footer-tag font-mono" style="color: {gaugeColor}">
              {ratio >= 7.0 ? 'AAA PASS' : ratio >= 4.5 ? 'AA PASS' : 'CONTRAST FAIL'}
            </div>
          </div>
        </div>

        <div class="results-grid">
          <div class="result-tile">
            <span class="res-label font-mono">NORMAL TEXT (&gt;= 4.5:1)</span>
            <span class="status-badge font-mono" class:pass={passNormal} class:fail={!passNormal}>
              {passNormal ? 'PASS / AA' : 'FAIL'}
            </span>
          </div>

          <div class="result-tile">
            <span class="res-label font-mono">LARGE TEXT (&gt;= 3.0:1)</span>
            <span class="status-badge font-mono" class:pass={passLarge} class:fail={!passLarge}>
              {passLarge ? 'PASS' : 'FAIL'}
            </span>
          </div>

          <div class="result-tile">
            <span class="res-label font-mono">ENHANCED (&gt;= 7.0:1)</span>
            <span class="status-badge font-mono" class:pass={passAAA} class:fail={!passAAA}>
              {passAAA ? 'PASS / AAA' : 'FAIL'}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<style>
  .contrast-section {
    width: 100%;
    box-sizing: border-box;
  }

  .widget-card {
    background-color: var(--color-ink);
    overflow: hidden;
    width: 100%;
    box-sizing: border-box;
  }

  .widget-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 26px 12px 18px;
    border-bottom: 1px solid var(--color-border);
    background-color: var(--color-void-black);
    gap: 8px;
    flex-wrap: wrap;
  }

  .widget-title-group {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 11.5px;
  }

  .text-sm {
    font-size: 11px;
  }

  .widget-body {
    padding: 24px;
    display: grid;
    grid-template-columns: 1fr 1.25fr;
    gap: 24px;
    width: 100%;
    box-sizing: border-box;
  }

  .controls-column {
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-width: 0;
  }

  .input-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .input-label {
    font-size: 10.5px;
    color: var(--color-smoke);
    letter-spacing: 0.8px;
  }

  .color-input-wrapper {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    box-sizing: border-box;
  }

  .color-swatch-input {
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    width: 40px;
    height: 40px;
    border: 1px solid var(--color-border);
    border-radius: 0px;
    background: none;
    cursor: pointer;
    padding: 0;
    flex-shrink: 0;
  }

  .color-swatch-input::-webkit-color-swatch-wrapper {
    padding: 0;
  }

  .color-swatch-input::-webkit-color-swatch {
    border: none;
    border-radius: 0px;
  }

  .text-input {
    flex-grow: 1;
    font-size: 13px;
    text-transform: uppercase;
    border-radius: 0px;
    min-width: 0;
    min-height: 40px;
  }

  .text-input.invalid {
    border-color: var(--color-error);
  }

  .input-error {
    font-size: 11px;
    color: var(--color-error);
  }

  .presets-wrap {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-top: 10px;
    border-top: 1px solid var(--color-border);
  }

  .presets-label {
    font-size: 10.5px;
    color: var(--color-smoke);
    letter-spacing: 0.8px;
  }

  .presets-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .preset-btn {
    background-color: var(--color-obsidian);
    color: var(--color-ash);
    border: 1px solid var(--color-border);
    border-radius: 0px;
    padding: 6px 10px;
    font-family: var(--font-mono);
    font-size: 10.5px;
    cursor: pointer;
    min-height: 32px;
    transition: color 150ms ease, border-color 150ms ease;
  }

  .preset-btn:hover {
    color: var(--color-pure-white);
    border-color: var(--color-coral-pulse);
  }

  .preview-column {
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-width: 0;
  }

  .preview-gauge-row {
    display: flex;
    align-items: stretch;
    gap: 14px;
    width: 100%;
  }

  .live-preview-box {
    padding: 16px 18px;
    border-radius: 0px;
    border: 1px solid var(--color-border);
    min-height: 120px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 6px;
    transition: background-color 150ms ease, color 150ms ease;
    box-sizing: border-box;
    flex-grow: 1;
    min-width: 0;
  }

  .preview-tag {
    font-size: 9.5px;
    letter-spacing: 0.8px;
    opacity: 0.8;
  }

  .preview-headline {
    font-size: clamp(15px, 3vw, 18px);
    font-weight: 700;
  }

  .preview-body {
    font-size: 12.5px;
    opacity: 0.9;
    line-height: 1.45;
  }

  .gauge-card {
    background-color: var(--color-obsidian);
    border: 1px solid var(--color-border);
    border-radius: 0px;
    padding: 12px 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    flex-shrink: 0;
    min-width: 130px;
  }

  .gauge-svg-wrap {
    position: relative;
    width: 108px;
    height: 108px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .gauge-svg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }

  .gauge-center-text {
    display: flex;
    align-items: baseline;
    justify-content: center;
    z-index: 1;
  }

  .gauge-value {
    font-size: 16.5px;
    font-weight: 700;
    letter-spacing: -0.5px;
  }

  .gauge-unit {
    font-size: 11px;
    color: var(--color-smoke);
    font-weight: 500;
  }

  .gauge-footer-tag {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.8px;
    text-transform: uppercase;
  }

  .results-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    width: 100%;
    box-sizing: border-box;
  }

  .result-tile {
    background-color: var(--color-obsidian);
    border: 1px solid var(--color-border);
    border-radius: 0px;
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .res-label {
    font-size: 9.5px;
    color: var(--color-smoke);
    letter-spacing: 0.5px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .status-badge {
    font-size: 11px;
    font-weight: 600;
  }

  .status-badge.pass {
    color: var(--color-success-green);
  }

  .status-badge.fail {
    color: var(--color-error);
  }

  @media (max-width: 860px) {
    .widget-body {
      grid-template-columns: 1fr;
      padding: 16px;
    }
  }

  @media (max-width: 768px) {
    .color-swatch-input,
    .text-input,
    .preset-btn {
      min-height: 44px;
    }

    .color-swatch-input {
      width: 44px;
    }
  }

  @media (max-width: 540px) {
    .preview-gauge-row {
      flex-direction: column;
    }

    .gauge-card {
      width: 100%;
      box-sizing: border-box;
    }

    .results-grid {
      grid-template-columns: 1fr;
    }
  }
</style>

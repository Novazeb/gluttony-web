<script lang="ts">
  import { onMount, tick } from 'svelte';

  type NetworkStatus = 'checking' | 'excellent' | 'good' | 'fair' | 'poor' | 'offline';

  interface SavedCeknetState {
    floating?: boolean;
    hidden?: boolean;
    x?: number;
    y?: number;
  }

  const STORAGE_KEY = 'ceknet-widget-state-v1';
  const MARGIN = 12;
  const CEKNET_URL = 'https://ceknet.vercel.app/';
  const CF_PING_URL = 'https://speed.cloudflare.com/__down?bytes=0';

  let status = $state<NetworkStatus>('checking');
  let ping = $state<number | null>(null);
  let jitter = $state<number | null>(null);
  let downlink = $state<string | null>(null);
  let effectiveType = $state<string | null>(null);
  let isTesting = $state(false);

  let isHidden = $state(false);
  let isFloating = $state(false);
  let isDragging = $state(false);
  let pos = $state({ x: 0, y: 0 });
  let viewportW = $state(1280);
  let viewportH = $state(800);

  let widgetEl = $state<HTMLElement | null>(null);

  function getWidgetSize() {
    if (widgetEl) {
      return {
        w: widgetEl.offsetWidth || (isHidden ? 176 : 248),
        h: widgetEl.offsetHeight || (isHidden ? 40 : 168),
      };
    }
    return isHidden ? { w: 176, h: 40 } : { w: 248, h: 168 };
  }

  function clampPosition(x: number, y: number, vw: number, vh: number, w?: number, h?: number) {
    const size = w && h ? { w, h } : getWidgetSize();
    const maxX = Math.max(MARGIN, vw - size.w - MARGIN);
    const maxY = Math.max(MARGIN, vh - size.h - MARGIN);
    return {
      x: Math.min(maxX, Math.max(MARGIN, Math.round(x))),
      y: Math.min(maxY, Math.max(MARGIN, Math.round(y))),
    };
  }

  function persistState() {
    try {
      const payload: SavedCeknetState = {
        floating: isFloating,
        hidden: isHidden,
        x: pos.x,
        y: pos.y,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage failures in restricted browser environments.
    }
  }

  async function reclampInPlace() {
    await tick();
    if (!isFloating) return;
    pos = clampPosition(pos.x, pos.y, viewportW, viewportH);
    persistState();
  }

  function toggleHidden() {
    isHidden = !isHidden;
    persistState();
    reclampInPlace();
  }

  function dockToHero() {
    isFloating = false;
    isDragging = false;
    persistState();
  }

  function startDrag(e: PointerEvent) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button[data-action="true"], a')) return;
    // Allow touch scrolling over metrics/body when docked; touch drags start from the header/pill grip.
    if (e.pointerType === 'touch' && !target?.closest('[data-drag-zone="true"]')) return;

    const pointerId = e.pointerId;
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    let startPosX = pos.x;
    let startPosY = pos.y;
    let capturedW = 0;
    let capturedH = 0;
    let movedPastThreshold = false;

    const handleMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pointerId) return;
      const dx = moveEvent.clientX - startClientX;
      const dy = moveEvent.clientY - startClientY;

      if (!movedPastThreshold && Math.hypot(dx, dy) > 5) {
        movedPastThreshold = true;
        if (!isFloating && widgetEl) {
          const rect = widgetEl.getBoundingClientRect();
          startPosX = rect.left;
          startPosY = rect.top;
          capturedW = rect.width;
          capturedH = rect.height;
          isFloating = true;
        } else if (widgetEl) {
          capturedW = widgetEl.offsetWidth;
          capturedH = widgetEl.offsetHeight;
        }
        isDragging = true;
      }

      if (movedPastThreshold) {
        pos = clampPosition(
          startPosX + dx,
          startPosY + dy,
          viewportW,
          viewportH,
          capturedW || undefined,
          capturedH || undefined
        );
      }
    };

    const finishDrag = (endEvent: PointerEvent) => {
      if (endEvent.pointerId !== pointerId) return;
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
      if (movedPastThreshold) {
        persistState();
      }
      isDragging = false;
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
  }

  function handleGripKeydown(e: KeyboardEvent) {
    const step = e.shiftKey ? 40 : 16;
    let dx = 0;
    let dy = 0;

    if (e.key === 'ArrowLeft') dx = -step;
    else if (e.key === 'ArrowRight') dx = step;
    else if (e.key === 'ArrowUp') dy = -step;
    else if (e.key === 'ArrowDown') dy = step;
    else return;

    e.preventDefault();
    if (!isFloating && widgetEl) {
      const rect = widgetEl.getBoundingClientRect();
      isFloating = true;
      pos = clampPosition(rect.left + dx, rect.top + dy, viewportW, viewportH, rect.width, rect.height);
    } else {
      pos = clampPosition(pos.x + dx, pos.y + dy, viewportW, viewportH);
    }
    persistState();
  }

  async function checkInternetQuality() {
    if (isTesting) return;
    isTesting = true;
    status = 'checking';

    if (typeof navigator !== 'undefined') {
      const nav = navigator as unknown as {
        connection?: { effectiveType?: string; downlink?: number };
      };
      if (nav.connection) {
        effectiveType = nav.connection.effectiveType ? nav.connection.effectiveType.toUpperCase() : null;
        downlink = typeof nav.connection.downlink === 'number' ? `${nav.connection.downlink} Mbps` : null;
      }
    }

    const latencies: number[] = [];
    const samplesCount = 3;

    try {
      for (let i = 0; i < samplesCount; i++) {
        const start = performance.now();
        let res: Response | null = null;
        try {
          res = await fetch(`${CEKNET_URL}?t=${Date.now()}_${i}`, {
            method: 'HEAD',
            cache: 'no-store',
            signal: AbortSignal.timeout(4000),
          });
        } catch {
          try {
            res = await fetch(`${CF_PING_URL}&t=${Date.now()}_${i}`, {
              cache: 'no-store',
              signal: AbortSignal.timeout(4000),
            });
          } catch {
            // Sample request timed out or failed offline.
          }
        }

        if (res && (res.ok || res.type === 'opaque')) {
          const rtt = Math.max(1, performance.now() - start);
          latencies.push(rtt);
        }

        if (i < samplesCount - 1) {
          await new Promise((r) => setTimeout(r, 60));
        }
      }

      if (latencies.length === 0) {
        status = 'offline';
        ping = null;
        jitter = null;
      } else {
        const avg = latencies.reduce((a, b) => a + b, 0) / latencies.length;
        ping = Math.round(avg);

        if (latencies.length > 1) {
          const sqDiffs = latencies.map((val) => Math.pow(val - avg, 2));
          const sd = Math.sqrt(sqDiffs.reduce((a, b) => a + b, 0) / latencies.length);
          jitter = Math.round(sd * 10) / 10;
        } else {
          jitter = 0;
        }

        if (ping <= 60) {
          status = 'excellent';
        } else if (ping <= 120) {
          status = 'good';
        } else if (ping <= 200) {
          status = 'fair';
        } else {
          status = 'poor';
        }
      }
    } catch {
      status = 'offline';
      ping = null;
      jitter = null;
    } finally {
      isTesting = false;
    }
  }

  onMount(() => {
    viewportW = window.innerWidth;
    viewportH = window.innerHeight;

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as SavedCeknetState;
        if (typeof saved.hidden === 'boolean') isHidden = saved.hidden;
        if (saved.floating === true && typeof saved.x === 'number' && typeof saved.y === 'number') {
          isFloating = true;
          pos = clampPosition(saved.x, saved.y, viewportW, viewportH);
          tick().then(() => {
            pos = clampPosition(pos.x, pos.y, viewportW, viewportH);
          });
        }
      }
    } catch {
      // Ignore unreadable storage state.
    }

    const handleResize = () => {
      viewportW = window.innerWidth;
      viewportH = window.innerHeight;
      if (isFloating) {
        pos = clampPosition(pos.x, pos.y, viewportW, viewportH);
      }
    };

    window.addEventListener('resize', handleResize);
    checkInternetQuality();

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  });
</script>

<aside
  bind:this={widgetEl}
  class="ceknet-widget"
  class:floating={isFloating}
  class:dragging={isDragging}
  class:collapsed={isHidden}
  style={isFloating ? `left: ${pos.x}px; top: ${pos.y}px;` : undefined}
  aria-label="ceknet Internet Quality Monitor"
>
  <div
    class="ceknet-drag-surface"
    role="presentation"
    onpointerdown={startDrag}
  >
    {#if isHidden}
      <div class="collapsed-bar" data-drag-zone="true">
        <button
          type="button"
          class="grip-btn font-mono"
          onkeydown={handleGripKeydown}
          aria-label="Geser Ceknet Probe dengan tombol panah"
          title="Geser dengan kursor atau tombol panah"
        >
          ::
        </button>
        <span class="status-square {status}" aria-hidden="true"></span>
        <span class="pill-title font-mono">CEKNET</span>
        <span class="pill-ping font-mono">{ping !== null ? `${ping}ms` : '--'}</span>

        {#if isFloating}
          <button
            type="button"
            class="icon-ctrl-btn font-mono"
            data-action="true"
            onclick={dockToHero}
            aria-label="Kembalikan posisi Ceknet ke Hero"
            title="Kembalikan posisi awal"
          >
            Dock
          </button>
        {/if}

        <button
          type="button"
          class="icon-ctrl-btn show-btn font-mono"
          data-action="true"
          onclick={toggleHidden}
          aria-label="Tampilkan Ceknet Probe"
          title="Tampilkan panel Ceknet"
        >
          Show
        </button>
      </div>
    {:else}
      <div class="widget-header" data-drag-zone="true" title="Geser untuk memindahkan posisi Ceknet">
        <div class="brand-group">
          <button
            type="button"
            class="grip-btn font-mono"
            onkeydown={handleGripKeydown}
            aria-label="Geser Ceknet Probe dengan tombol panah"
            title="Geser dengan kursor atau tombol panah"
          >
            ::
          </button>
          <span class="status-square {status}" aria-hidden="true"></span>
          <span class="widget-title font-mono">CEKNET PROBE</span>
        </div>

        <div class="header-right">
          <span class="quality-badge font-mono {status}">
            {#if status === 'checking'}
              Testing...
            {:else if status === 'excellent'}
              Excellent
            {:else if status === 'good'}
              Good
            {:else if status === 'fair'}
              Fair
            {:else if status === 'poor'}
              Slow
            {:else}
              Offline
            {/if}
          </span>

          {#if isFloating}
            <button
              type="button"
              class="icon-ctrl-btn font-mono"
              data-action="true"
              onclick={dockToHero}
              aria-label="Kembalikan posisi Ceknet ke Hero"
              title="Kembalikan posisi awal"
            >
              Dock
            </button>
          {/if}

          <button
            type="button"
            class="icon-ctrl-btn font-mono"
            data-action="true"
            onclick={toggleHidden}
            aria-label="Sembunyikan Ceknet Probe"
            title="Sembunyikan Ceknet Probe"
          >
            −
          </button>
        </div>
      </div>

      <div class="metrics-row font-mono">
        <div class="metric-col">
          <span class="metric-label">LATENCY</span>
          <span class="metric-val">{ping !== null ? `${ping}ms` : '--'}</span>
        </div>
        <div class="metric-divider" aria-hidden="true"></div>
        <div class="metric-col">
          <span class="metric-label">JITTER</span>
          <span class="metric-val">{jitter !== null ? `±${jitter}ms` : '--'}</span>
        </div>
      </div>

      {#if effectiveType || downlink}
        <div class="network-type-strip font-mono">
          <span class="network-type-label">LINK:</span>
          <span class="network-type-val">{effectiveType || 'WAN'}{downlink ? ` / ${downlink}` : ''}</span>
        </div>
      {/if}

      <div class="actions-row">
        <button
          type="button"
          class="action-btn recheck-btn font-mono"
          data-action="true"
          onclick={checkInternetQuality}
          disabled={isTesting}
          aria-label="Retest network quality via ceknet"
        >
          <svg
            class="icon-refresh"
            class:spinning={isTesting}
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.4"
            aria-hidden="true"
          >
            <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2" />
          </svg>
          <span>{isTesting ? 'Testing...' : 'Retest'}</span>
        </button>

        <a
          href="https://ceknet.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          class="action-btn portal-btn font-mono"
          title="Open ceknet.vercel.app full diagnostics"
        >
          <span>ceknet</span>
        </a>
      </div>
    {/if}
  </div>
</aside>

<style>
  /* Preserve user-requested non-sharp corner radius on the top-right Ceknet box */
  .ceknet-widget {
    background-color: var(--color-ink);
    border: 1px solid var(--color-border-strong);
    border-radius: 6px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
    width: 256px;
    max-width: 100%;
    box-sizing: border-box;
    transition: border-color 150ms ease;
    user-select: none;
  }

  .ceknet-widget.floating {
    position: fixed;
    z-index: 170;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
  }

  .ceknet-widget.collapsed {
    width: auto;
    min-width: 0;
  }

  .ceknet-widget:hover,
  .ceknet-widget.dragging {
    border-color: var(--color-coral-pulse);
  }

  .ceknet-drag-surface {
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    cursor: grab;
  }

  .ceknet-widget.collapsed .ceknet-drag-surface {
    padding: 6px 10px;
  }

  .ceknet-widget.dragging .ceknet-drag-surface {
    cursor: grabbing;
  }

  .widget-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    touch-action: none;
  }

  .collapsed-bar {
    display: flex;
    align-items: center;
    gap: 7px;
    touch-action: none;
    white-space: nowrap;
  }

  .brand-group {
    display: flex;
    align-items: center;
    gap: 5px;
    min-width: 0;
  }

  .grip-btn {
    background: transparent;
    border: none;
    color: var(--color-smoke);
    font-size: 11px;
    letter-spacing: -1px;
    padding: 2px 3px;
    cursor: grab;
    line-height: 1;
    flex-shrink: 0;
  }

  .grip-btn:hover {
    color: var(--color-pure-white);
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }

  .widget-title,
  .pill-title {
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.4px;
    color: var(--color-pure-white);
    white-space: nowrap;
  }

  .pill-ping {
    font-size: 10.5px;
    font-weight: 600;
    color: var(--color-ash);
  }

  .icon-ctrl-btn {
    background: var(--color-obsidian);
    border: 1px solid var(--color-border);
    border-radius: 3px;
    color: var(--color-ash);
    font-size: 10.5px;
    line-height: 1;
    padding: 3px 6px;
    min-width: 24px;
    min-height: 24px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: border-color 150ms ease, color 150ms ease;
  }

  .icon-ctrl-btn:hover {
    color: var(--color-pure-white);
    border-color: var(--color-coral-pulse);
  }

  .show-btn {
    color: var(--color-coral-pulse);
    border-color: rgba(255, 159, 48, 0.45);
  }

  .status-square {
    width: 7px;
    height: 7px;
    border-radius: 1px;
    flex-shrink: 0;
  }

  .status-square.checking { background-color: var(--color-ash); }
  .status-square.excellent { background-color: var(--color-success-green); }
  .status-square.good { background-color: var(--color-electric-sky); }
  .status-square.fair { background-color: var(--color-coral-pulse); }
  .status-square.poor { background-color: var(--color-coral-pulse); }
  .status-square.offline { background-color: var(--color-error); }

  .quality-badge {
    font-size: 9.5px;
    font-weight: 600;
    letter-spacing: 0.3px;
    padding: 1px 6px;
    border-radius: 2px;
    border: 1px solid transparent;
  }

  .quality-badge.checking {
    color: var(--color-ash);
    background: rgba(28, 43, 58, 0.4);
    border-color: var(--color-border);
  }

  .quality-badge.excellent {
    color: var(--color-success-green);
    background: rgba(0, 255, 157, 0.08);
    border-color: rgba(0, 255, 157, 0.3);
  }

  .quality-badge.good {
    color: var(--color-electric-sky);
    background: rgba(56, 189, 248, 0.08);
    border-color: rgba(56, 189, 248, 0.3);
  }

  .quality-badge.fair,
  .quality-badge.poor {
    color: var(--color-coral-pulse);
    background: rgba(255, 159, 48, 0.1);
    border-color: rgba(255, 159, 48, 0.3);
  }

  .quality-badge.offline {
    color: var(--color-error);
    background: rgba(255, 123, 114, 0.1);
    border-color: rgba(255, 123, 114, 0.3);
  }

  .metrics-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: var(--color-obsidian);
    border: 1px solid var(--color-border);
    border-radius: 2px;
    padding: 6px 10px;
  }

  .metric-col {
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .metric-label {
    font-size: 9px;
    color: var(--color-smoke);
    letter-spacing: 0.5px;
  }

  .metric-val {
    font-size: 13px;
    font-weight: 600;
    color: var(--color-pure-white);
  }

  .metric-divider {
    width: 1px;
    height: 22px;
    background: var(--color-border);
  }

  .network-type-strip {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 10px;
    color: var(--color-smoke);
  }

  .network-type-val {
    color: var(--color-ash);
    font-weight: 500;
  }

  .actions-row {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 2px;
  }

  .action-btn {
    flex: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 6px 8px;
    font-size: 10.5px;
    border-radius: 2px;
    text-decoration: none;
    cursor: pointer;
    min-height: 32px;
    transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
  }

  .action-btn:active {
    transform: translateY(-1px);
  }

  .recheck-btn {
    background: var(--color-obsidian);
    color: var(--color-ash);
    border: 1px solid var(--color-border);
  }

  .recheck-btn:hover:not(:disabled) {
    color: var(--color-pure-white);
    border-color: var(--color-coral-pulse);
    background: rgba(28, 43, 58, 0.5);
  }

  .recheck-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .portal-btn {
    background: rgba(255, 159, 48, 0.12);
    color: var(--color-coral-pulse);
    border: 1px solid rgba(255, 159, 48, 0.45);
    font-weight: 600;
  }

  .portal-btn:hover {
    background: var(--color-coral-pulse);
    border-color: var(--color-coral-pulse);
    color: var(--color-iron);
  }

  .icon-refresh.spinning {
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @media (max-width: 768px) {
    .ceknet-widget:not(.collapsed) {
      width: 300px;
    }

    .icon-ctrl-btn,
    .action-btn {
      min-height: 44px;
    }

    .icon-ctrl-btn {
      min-width: 44px;
      padding: 4px 10px;
    }

    .grip-btn {
      min-height: 44px;
      min-width: 28px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
  }

  @media (max-width: 640px) {
    .ceknet-widget:not(.collapsed):not(.floating) {
      width: 100%;
    }

    .ceknet-widget.floating:not(.collapsed) {
      width: min(312px, calc(100vw - 24px));
    }

    .ceknet-drag-surface {
      padding: 8px 10px;
      gap: 6px;
    }
  }
</style>

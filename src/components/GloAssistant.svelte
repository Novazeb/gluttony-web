<script lang="ts">
  import { onMount, tick } from 'svelte';
  import GloMascot from './GloMascot.svelte';
  import { askGlo, QUICK_PROMPTS, type GloMood, type GloSectionLink } from '../lib/gloKnowledge';

  interface ChatMessage {
    id: number;
    sender: 'user' | 'glo';
    text: string;
    displayedChars?: number;
    inContext?: boolean;
    sectionLink?: GloSectionLink;
    suggestions?: string[];
  }

  interface TextSegment {
    kind: 'text' | 'bold' | 'code';
    value: string;
  }

  const STORAGE_KEY = 'glo-widget-pos-v1';
  const MARGIN = 12;

  let initialized = $state(false);
  let viewportW = $state(1280);
  let viewportH = $state(800);
  let pos = $state({ x: 0, y: 0 });

  function getLauncherDims(vw: number) {
    return vw <= 768
      ? { w: 72, h: 86, mascot: 62 }
      : { w: 88, h: 104, mascot: 76 };
  }

  let launcherDims = $derived(getLauncherDims(viewportW));

  let isOpen = $state(false);
  let isDragging = $state(false);
  let showHintBubble = $state(true);
  let inputText = $state('');
  let mood = $state<GloMood>('idle');

  let nextId = 2;
  let messages = $state<ChatMessage[]>([
    {
      id: 1,
      sender: 'glo',
      inContext: true,
      text: 'Hai! Aku **Glo**, boneka maskot website **Gluttony**. Kamu bisa geser aku ke mana saja di layar! Tanya apa pun seputar isi web ini (16 rules, 4 sub-skills, cara install, benchmark, contrast checker, atau FAQ). Pertanyaan di luar isi web akan aku tolak ya~',
      suggestions: QUICK_PROMPTS.slice(0, 3),
    },
  ]);

  let launcherBtnEl = $state<HTMLButtonElement | null>(null);
  let chatFeedEl = $state<HTMLDivElement | null>(null);
  let chatInputEl = $state<HTMLInputElement | null>(null);

  let suppressNextClick = false;
  let thinkingTimer: number | null = null;
  let moodResetTimer: number | null = null;
  let streamRafId: number | null = null;
  let streamingMsgId = $state<number | null>(null);

  function clampPosition(x: number, y: number, vw: number, vh: number) {
    const { w, h } = getLauncherDims(vw);
    const maxX = Math.max(MARGIN, vw - w - MARGIN);
    const maxY = Math.max(MARGIN, vh - h - MARGIN);
    return {
      x: Math.min(maxX, Math.max(MARGIN, Math.round(x))),
      y: Math.min(maxY, Math.max(MARGIN, Math.round(y))),
    };
  }

  function defaultPosition(vw: number, vh: number) {
    const { w, h } = getLauncherDims(vw);
    const edgeGap = vw <= 768 ? 14 : 24;
    return clampPosition(vw - w - edgeGap, vh - h - edgeGap, vw, vh);
  }

  function savePosition(next: { x: number; y: number }) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage failures in private browsing or restricted embeds.
    }
  }

  function loadSavedPosition(vw: number, vh: number) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultPosition(vw, vh);
      const parsed = JSON.parse(raw) as { x?: unknown; y?: unknown };
      if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
        return clampPosition(parsed.x, parsed.y, vw, vh);
      }
    } catch {
      // Fallback to bottom-right corner if saved coordinates are unreadable.
    }
    return defaultPosition(vw, vh);
  }

  let panelGeometry = $derived.by(() => {
    const { w, h } = launcherDims;
    const width = Math.min(372, Math.max(260, viewportW - MARGIN * 2));
    const spaceAbove = pos.y - MARGIN - 10;
    const spaceBelow = viewportH - (pos.y + h + 10) - MARGIN;
    const placeAbove = spaceAbove >= spaceBelow || pos.y + h / 2 > viewportH / 2;
    const availableHeight = placeAbove ? spaceAbove : spaceBelow;
    const height = Math.min(476, Math.max(240, availableHeight));

    const alignRight = pos.x + w / 2 > viewportW / 2;
    const rawLeft = alignRight ? pos.x + w - width : pos.x;
    const left = Math.min(Math.max(MARGIN, rawLeft), Math.max(MARGIN, viewportW - width - MARGIN));

    const rawTop = placeAbove ? pos.y - height - 10 : pos.y + h + 10;
    const top = Math.min(Math.max(MARGIN, rawTop), Math.max(MARGIN, viewportH - height - MARGIN));

    return { left, top, width, height };
  });

  let hintOnLeft = $derived(pos.x + launcherDims.w / 2 > viewportW / 2);

  let activeMood = $derived<GloMood>(isDragging ? 'dragging' : mood);

  function parseFormattedLine(line: string): TextSegment[] {
    const segments: TextSegment[] = [];
    const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        segments.push({ kind: 'text', value: line.slice(lastIndex, match.index) });
      }
      const token = match[0];
      if (token.startsWith('**')) {
        segments.push({ kind: 'bold', value: token.slice(2, -2) });
      } else {
        segments.push({ kind: 'code', value: token.slice(1, -1) });
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < line.length) {
      segments.push({ kind: 'text', value: line.slice(lastIndex) });
    }
    return segments;
  }

  function revealLines(fullText: string, charLimit?: number): TextSegment[][] {
    const parsedLines = fullText.split('\n').map(parseFormattedLine);
    if (charLimit === undefined) return parsedLines;

    let remaining = Math.max(0, charLimit);
    const out: TextSegment[][] = [];
    for (const lineSegs of parsedLines) {
      if (remaining <= 0 && out.length > 0) break;
      const slicedLine: TextSegment[] = [];
      for (const seg of lineSegs) {
        if (remaining <= 0) break;
        const chunk = seg.value.slice(0, remaining);
        if (chunk.length > 0) {
          slicedLine.push({ kind: seg.kind, value: chunk });
          remaining -= chunk.length;
        }
      }
      out.push(slicedLine);
      if (remaining > 0) remaining -= 1;
    }
    return out;
  }

  function countVisibleChars(fullText: string): number {
    return fullText
      .split('\n')
      .map(parseFormattedLine)
      .reduce((acc, segs) => acc + segs.reduce((s, seg) => s + seg.value.length, 0) + 1, 0);
  }

  async function scrollChatToBottom() {
    await tick();
    if (chatFeedEl) {
      chatFeedEl.scrollTop = chatFeedEl.scrollHeight;
    }
  }

  function clearMoodTimers() {
    if (thinkingTimer !== null) {
      window.clearTimeout(thinkingTimer);
      thinkingTimer = null;
    }
    if (moodResetTimer !== null) {
      window.clearTimeout(moodResetTimer);
      moodResetTimer = null;
    }
    if (streamRafId !== null) {
      window.cancelAnimationFrame(streamRafId);
      streamRafId = null;
    }
    if (streamingMsgId !== null) {
      const activeId = streamingMsgId;
      messages = messages.map((m) =>
        m.id === activeId ? { ...m, displayedChars: undefined } : m
      );
      streamingMsgId = null;
    }
  }

  function startStreamingReply(msgId: number, fullText: string, replyMood: GloMood) {
    const totalVisible = countVisibleChars(fullText);
    const charsPerMs = Math.max(0.28, totalVisible / 1150);
    let lastTime = performance.now();
    let progress = 0;
    streamingMsgId = msgId;

    const step = (now: number) => {
      const dt = Math.min(64, Math.max(8, now - lastTime));
      lastTime = now;
      progress = Math.min(totalVisible, progress + dt * charsPerMs);
      const count = Math.max(1, Math.floor(progress));

      messages = messages.map((m) =>
        m.id === msgId ? { ...m, displayedChars: count } : m
      );
      if (chatFeedEl) {
        chatFeedEl.scrollTop = chatFeedEl.scrollHeight;
      }

      if (progress < totalVisible) {
        streamRafId = window.requestAnimationFrame(step);
      } else {
        streamRafId = null;
        streamingMsgId = null;
        messages = messages.map((m) =>
          m.id === msgId ? { ...m, displayedChars: undefined } : m
        );
        scrollChatToBottom();

        moodResetTimer = window.setTimeout(() => {
          if (!isDragging && streamingMsgId === null) mood = 'idle';
          moodResetTimer = null;
        }, replyMood === 'rejected' ? 2200 : 1800);
      }
    };

    streamRafId = window.requestAnimationFrame(step);
  }

  function submitQuery(raw: string) {
    const query = raw.trim();
    if (!query) return;

    clearMoodTimers();
    showHintBubble = false;
    messages = [
      ...messages,
      { id: nextId++, sender: 'user', text: query },
    ];
    inputText = '';
    mood = 'thinking';
    scrollChatToBottom();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = prefersReduced ? 0 : 420;

    thinkingTimer = window.setTimeout(() => {
      const reply = askGlo(query);
      const replyId = nextId++;
      thinkingTimer = null;

      if (prefersReduced) {
        messages = [
          ...messages,
          {
            id: replyId,
            sender: 'glo',
            text: reply.text,
            inContext: reply.inContext,
            sectionLink: reply.sectionLink,
            suggestions: reply.suggestions,
          },
        ];
        mood = reply.mood;
        scrollChatToBottom();
        moodResetTimer = window.setTimeout(() => {
          if (!isDragging) mood = 'idle';
          moodResetTimer = null;
        }, 2000);
        return;
      }

      messages = [
        ...messages,
        {
          id: replyId,
          sender: 'glo',
          text: reply.text,
          displayedChars: 0,
          inContext: reply.inContext,
          sectionLink: reply.sectionLink,
          suggestions: reply.suggestions,
        },
      ];
      mood = reply.mood;
      scrollChatToBottom();
      startStreamingReply(replyId, reply.text, reply.mood);
    }, delay);
  }

  function handleFormSubmit(e: SubmitEvent) {
    e.preventDefault();
    submitQuery(inputText);
  }

  function toggleChat() {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    isOpen = !isOpen;
    showHintBubble = false;
    if (isOpen) {
      scrollChatToBottom();
      tick().then(() => chatInputEl?.focus());
    }
  }

  function closeChat() {
    isOpen = false;
    launcherBtnEl?.focus();
  }

  function resetPosition() {
    pos = defaultPosition(viewportW, viewportH);
    savePosition(pos);
  }

  function clearConversation() {
    clearMoodTimers();
    mood = 'idle';
    messages = [
      {
        id: nextId++,
        sender: 'glo',
        inContext: true,
        text: 'Obrolan dibersihkan! Silakan tanya apa saja seputar isi website **Gluttony** ya~',
        suggestions: QUICK_PROMPTS.slice(0, 3),
      },
    ];
    scrollChatToBottom();
  }

  function jumpToSection(href: string) {
    const target = document.querySelector(href);
    if (target) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function startDrag(e: PointerEvent) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    const pointerId = e.pointerId;
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startPosX = pos.x;
    const startPosY = pos.y;
    let movedPastThreshold = false;

    const handleMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pointerId) return;
      const dx = moveEvent.clientX - startClientX;
      const dy = moveEvent.clientY - startClientY;
      if (!movedPastThreshold && Math.hypot(dx, dy) > 5) {
        movedPastThreshold = true;
        isDragging = true;
        showHintBubble = false;
      }
      if (movedPastThreshold) {
        pos = clampPosition(startPosX + dx, startPosY + dy, viewportW, viewportH);
      }
    };

    const finishDrag = (endEvent: PointerEvent) => {
      if (endEvent.pointerId !== pointerId) return;
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);

      if (movedPastThreshold) {
        suppressNextClick = true;
        savePosition(pos);
        window.setTimeout(() => {
          suppressNextClick = false;
        }, 60);
      }
      isDragging = false;
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
  }

  function handleLauncherKeydown(e: KeyboardEvent) {
    const step = e.shiftKey ? 40 : 16;
    let nextX = pos.x;
    let nextY = pos.y;

    if (e.key === 'ArrowLeft') nextX -= step;
    else if (e.key === 'ArrowRight') nextX += step;
    else if (e.key === 'ArrowUp') nextY -= step;
    else if (e.key === 'ArrowDown') nextY += step;
    else return;

    e.preventDefault();
    pos = clampPosition(nextX, nextY, viewportW, viewportH);
    savePosition(pos);
  }

  onMount(() => {
    viewportW = window.innerWidth;
    viewportH = window.innerHeight;
    pos = loadSavedPosition(viewportW, viewportH);
    initialized = true;

    const handleResize = () => {
      viewportW = window.innerWidth;
      viewportH = window.innerHeight;
      pos = clampPosition(pos.x, pos.y, viewportW, viewportH);
    };

    const handleWindowKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        closeChat();
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleWindowKeydown);

    return () => {
      clearMoodTimers();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleWindowKeydown);
    };
  });
</script>

{#if initialized}
  <div class="glo-root" aria-live="polite">
    {#if isOpen}
      <section
        id="glo-chat-panel"
        class="glo-panel"
        style="left: {panelGeometry.left}px; top: {panelGeometry.top}px; width: {panelGeometry.width}px; height: {panelGeometry.height}px;"
        aria-label="Glo Gluttony Website Assistant"
      >
        <header class="glo-panel-header">
          <div
            class="header-drag-handle"
            class:dragging={isDragging}
            role="presentation"
            onpointerdown={startDrag}
            title="Geser header untuk memindahkan Glo"
          >
            <span class="header-grip font-mono" aria-hidden="true">::</span>
            <span class="header-title font-mono">GLO</span>
            <span class="header-scope font-mono">WEB ONLY</span>
          </div>

          <div class="header-actions">
            <button
              type="button"
              class="header-icon-btn font-mono"
              onclick={resetPosition}
              title="Kembalikan posisi Glo ke pojok kanan bawah"
              aria-label="Reset posisi Glo"
            >
              Reset
            </button>
            <button
              type="button"
              class="header-icon-btn font-mono"
              onclick={clearConversation}
              title="Bersihkan riwayat obrolan"
              aria-label="Bersihkan obrolan"
            >
              Clear
            </button>
            <button
              type="button"
              class="header-close-btn font-mono"
              onclick={closeChat}
              aria-label="Tutup jendela chat Glo"
            >
              ×
            </button>
          </div>
        </header>

        <div class="glo-chat-feed" bind:this={chatFeedEl}>
          {#each messages as msg (msg.id)}
            {@const isMsgStreaming = streamingMsgId === msg.id}
            {@const lines = revealLines(msg.text, msg.displayedChars)}
            <div class="msg-row" class:is-user={msg.sender === 'user'}>
              <div
                class="msg-bubble"
                class:user-bubble={msg.sender === 'user'}
                class:glo-bubble={msg.sender === 'glo'}
                class:rejected-bubble={msg.sender === 'glo' && msg.inContext === false}
                class:streaming={isMsgStreaming}
              >
                {#if msg.sender === 'glo'}
                  <div class="msg-meta font-mono">
                    <span class="msg-author">GLO</span>
                    {#if msg.inContext === false}
                      <span class="scope-badge rejected">OUT OF CONTEXT</span>
                    {:else}
                      <span class="scope-badge verified">IN-CONTEXT</span>
                    {/if}
                  </div>
                {/if}

                <div class="msg-body">
                  {#each lines as segs, lineIdx}
                    <p class="msg-line">
                      {#each segs as seg}
                        {#if seg.kind === 'bold'}
                          <strong class="seg-bold">{seg.value}</strong>
                        {:else if seg.kind === 'code'}
                          <code class="seg-code font-mono">{seg.value}</code>
                        {:else}
                          {seg.value}
                        {/if}
                      {/each}
                      {#if isMsgStreaming && lineIdx === lines.length - 1}
                        <span class="stream-cursor" aria-hidden="true"></span>
                      {/if}
                    </p>
                  {/each}
                </div>

                {#if !isMsgStreaming && msg.sectionLink}
                  <button
                    type="button"
                    class="section-jump-btn font-mono"
                    onclick={() => jumpToSection(msg.sectionLink!.href)}
                  >
                    &gt; {msg.sectionLink.label}
                  </button>
                {/if}

                {#if !isMsgStreaming && msg.suggestions && msg.suggestions.length > 0}
                  <div class="quick-chips">
                    {#each msg.suggestions as suggestion}
                      <button
                        type="button"
                        class="quick-chip font-mono"
                        onclick={() => submitQuery(suggestion)}
                      >
                        {suggestion}
                      </button>
                    {/each}
                  </div>
                {/if}
              </div>
            </div>
          {/each}

          {#if mood === 'thinking'}
            <div class="msg-row">
              <div class="msg-bubble glo-bubble thinking-bubble font-mono">
                <span class="typing-dots" aria-hidden="true">
                  <span class="typing-dot"></span>
                  <span class="typing-dot"></span>
                  <span class="typing-dot"></span>
                </span>
                <span>Glo lagi ngecek isi web...</span>
              </div>
            </div>
          {/if}
        </div>

        <form class="glo-input-bar" onsubmit={handleFormSubmit}>
          <input
            type="text"
            class="glo-input font-mono"
            bind:this={chatInputEl}
            bind:value={inputText}
            placeholder="Tanya seputar web Gluttony..."
            aria-label="Ketik pertanyaan seputar website Gluttony"
            maxlength="240"
          />
          <button type="submit" class="btn-mist glo-send-btn font-mono">
            Kirim
          </button>
        </form>
      </section>
    {/if}

    <div
      class="glo-launcher-wrap"
      style="left: {pos.x}px; top: {pos.y}px;"
    >
      {#if !isOpen && showHintBubble}
        <div
          class="glo-hint-bubble font-mono"
          class:hint-left={hintOnLeft}
          class:hint-right={!hintOnLeft}
          role="status"
        >
          <span class="hint-text">Geser aku! Tanya soal Gluttony~</span>
          <button
            type="button"
            class="hint-dismiss"
            onclick={() => (showHintBubble = false)}
            aria-label="Tutup balon sapaan Glo"
          >
            ×
          </button>
        </div>
      {/if}

      <button
        type="button"
        bind:this={launcherBtnEl}
        class="glo-launcher-btn"
        class:dragging={isDragging}
        class:open={isOpen}
        onpointerdown={startDrag}
        onclick={toggleChat}
        onkeydown={handleLauncherKeydown}
        aria-expanded={isOpen}
        aria-controls="glo-chat-panel"
        aria-label="Glo AI Assistant. Klik untuk buka obrolan, atau geser untuk pindah posisi."
        title="Klik untuk chat atau geser dengan kursor"
      >
        <GloMascot mood={activeMood} {isOpen} isTalking={streamingMsgId !== null} size={launcherDims.mascot} />
        <span class="glo-nameplate font-mono">
          <span class="nameplate-dot" class:rejected={activeMood === 'rejected'} aria-hidden="true"></span>
          <span>GLO</span>
        </span>
      </button>
    </div>
  </div>
{/if}

<style>
  .glo-root {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 180;
  }

  .glo-launcher-wrap {
    position: fixed;
    width: 88px;
    height: 104px;
    pointer-events: auto;
    z-index: 200;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .glo-launcher-btn {
    position: relative;
    width: 88px;
    height: 104px;
    padding: 2px 4px 4px;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 10px;
    cursor: grab;
    touch-action: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1), border-color 150ms ease, background-color 150ms ease;
    user-select: none;
  }

  .glo-launcher-btn:hover {
    background-color: rgba(14, 27, 42, 0.72);
    border-color: var(--color-border-strong);
    transform: translateY(-2px);
  }

  .glo-launcher-btn.open {
    background-color: rgba(14, 27, 42, 0.85);
    border-color: var(--color-coral-pulse);
  }

  .glo-launcher-btn.dragging {
    cursor: grabbing;
    transform: scale(1.06);
    background-color: rgba(14, 27, 42, 0.9);
    border-color: var(--color-coral-pulse);
  }

  .glo-nameplate {
    margin-top: -2px;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 8px;
    background-color: var(--color-ink);
    border: 1px solid var(--color-border-strong);
    color: var(--color-pure-white);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.08em;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
  }

  .nameplate-dot {
    width: 6px;
    height: 6px;
    background-color: var(--color-success-green);
    flex-shrink: 0;
  }

  .nameplate-dot.rejected {
    background-color: var(--color-error);
  }

  .glo-hint-bubble {
    position: absolute;
    top: 22px;
    display: flex;
    align-items: center;
    gap: 8px;
    background-color: var(--color-ink);
    border: 1px solid var(--color-coral-pulse);
    color: var(--color-pure-white);
    font-size: 11px;
    line-height: 1.35;
    padding: 7px 10px;
    white-space: nowrap;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.5);
  }

  .glo-hint-bubble.hint-left {
    right: 96px;
  }

  .glo-hint-bubble.hint-right {
    left: 96px;
  }

  .hint-dismiss {
    background: transparent;
    border: none;
    color: var(--color-ash);
    font-family: var(--font-mono);
    font-size: 14px;
    line-height: 1;
    padding: 2px 4px;
    cursor: pointer;
    min-width: 24px;
    min-height: 24px;
  }

  .hint-dismiss:hover {
    color: var(--color-pure-white);
  }

  .glo-panel {
    position: fixed;
    pointer-events: auto;
    z-index: 195;
    background-color: var(--color-ink);
    border: 1px solid var(--color-border-strong);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.6);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    animation: glo-panel-enter 220ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .glo-panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 6px 10px 6px 12px;
    background-color: var(--color-void-black);
    border-bottom: 1px solid var(--color-border);
    flex-shrink: 0;
  }

  .header-drag-handle {
    display: flex;
    align-items: center;
    gap: 7px;
    flex: 1;
    min-width: 0;
    min-height: 30px;
    cursor: grab;
    touch-action: none;
    user-select: none;
  }

  .header-drag-handle.dragging {
    cursor: grabbing;
  }

  .header-grip {
    color: var(--color-smoke);
    font-size: 11px;
    letter-spacing: -1px;
  }

  .header-title {
    font-size: 12.5px;
    font-weight: 700;
    color: var(--color-pure-white);
    letter-spacing: 0.05em;
  }

  .header-scope {
    font-size: 9.5px;
    font-weight: 600;
    color: var(--color-coral-pulse);
    background-color: var(--color-obsidian);
    border: 1px solid var(--color-border);
    padding: 2px 6px;
    letter-spacing: 0.05em;
    white-space: nowrap;
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }

  .header-icon-btn,
  .header-close-btn {
    background-color: var(--color-obsidian);
    border: 1px solid var(--color-border);
    color: var(--color-ash);
    font-size: 10.5px;
    padding: 4px 8px;
    cursor: pointer;
    min-height: 28px;
    transition: border-color 150ms ease, color 150ms ease;
  }

  .header-close-btn {
    font-size: 15px;
    line-height: 1;
    min-width: 28px;
    padding: 2px 7px;
  }

  .header-icon-btn:hover,
  .header-close-btn:hover {
    color: var(--color-pure-white);
    border-color: var(--color-coral-pulse);
  }

  .glo-chat-feed {
    flex: 1;
    overflow-y: auto;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    background-color: var(--color-obsidian);
  }

  .msg-row {
    display: flex;
    justify-content: flex-start;
  }

  .msg-row.is-user {
    justify-content: flex-end;
  }

  .msg-bubble {
    max-width: 90%;
    padding: 10px 12px;
    font-size: 12.5px;
    line-height: 1.55;
    border: 1px solid var(--color-border);
  }

  .glo-bubble {
    background-color: var(--color-ink);
    color: var(--color-pure-white);
    border-left: 3px solid var(--color-coral-pulse);
    transform-origin: bottom left;
    animation: msg-pop-glo 260ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .glo-bubble.rejected-bubble {
    border-left-color: var(--color-error);
    animation: msg-pop-reject 340ms ease-out;
  }

  .user-bubble {
    background-color: var(--color-graphite);
    color: var(--color-pure-white);
    border-color: var(--color-border-strong);
    transform-origin: bottom right;
    animation: msg-pop-user 200ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .thinking-bubble {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    color: var(--color-ash);
    font-size: 11.5px;
  }

  .typing-dots {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .typing-dot {
    width: 6px;
    height: 6px;
    background-color: var(--color-coral-pulse);
    animation: typing-wave 0.9s ease-in-out infinite;
  }

  .typing-dot:nth-child(2) {
    animation-delay: 0.15s;
  }

  .typing-dot:nth-child(3) {
    animation-delay: 0.3s;
  }

  .stream-cursor {
    display: inline-block;
    width: 7px;
    height: 13px;
    margin-left: 3px;
    vertical-align: -2px;
    background-color: var(--color-coral-pulse);
    animation: cursor-blink 0.7s steps(2, start) infinite;
  }

  .msg-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 6px;
    font-size: 10px;
  }

  .msg-author {
    font-weight: 700;
    color: var(--color-coral-pulse);
    letter-spacing: 0.06em;
  }

  .scope-badge {
    padding: 1px 5px;
    font-size: 9px;
    letter-spacing: 0.05em;
    border: 1px solid var(--color-border);
    background-color: var(--color-obsidian);
  }

  .scope-badge.verified {
    color: var(--color-success-green);
  }

  .scope-badge.rejected {
    color: var(--color-error);
  }

  .msg-body {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .msg-line {
    margin: 0;
    word-break: break-word;
  }

  .seg-bold {
    color: var(--color-pure-white);
    font-weight: 700;
  }

  .seg-code {
    background-color: var(--color-obsidian);
    border: 1px solid var(--color-border);
    color: var(--color-coral-pulse);
    padding: 1px 5px;
    font-size: 11.5px;
  }

  .section-jump-btn {
    margin-top: 8px;
    display: inline-flex;
    align-items: center;
    background-color: var(--color-obsidian);
    border: 1px solid var(--color-border-strong);
    color: var(--color-electric-sky);
    font-size: 11px;
    padding: 5px 9px;
    cursor: pointer;
    transition: border-color 150ms ease, color 150ms ease;
    animation: chips-rise 220ms ease-out;
  }

  .section-jump-btn:hover {
    border-color: var(--color-electric-sky);
    color: var(--color-pure-white);
  }

  .quick-chips {
    margin-top: 9px;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    animation: chips-rise 260ms ease-out;
  }

  .quick-chip {
    background-color: var(--color-obsidian);
    border: 1px solid var(--color-border-strong);
    color: #d2deed;
    font-size: 11px;
    padding: 6px 10px;
    cursor: pointer;
    text-align: left;
    transition: border-color 150ms ease, color 150ms ease;
  }

  .quick-chip:hover {
    color: var(--color-pure-white);
    border-color: var(--color-coral-pulse);
  }

  .glo-input-bar {
    display: flex;
    align-items: stretch;
    gap: 8px;
    padding: 10px;
    background-color: var(--color-void-black);
    border-top: 1px solid var(--color-border);
    flex-shrink: 0;
  }

  .glo-input {
    flex: 1;
    min-width: 0;
    background-color: var(--color-obsidian);
    border: 1px solid var(--color-border);
    color: var(--color-pure-white);
    font-size: 12px;
    padding: 8px 10px;
    min-height: 40px;
  }

  .glo-input::placeholder {
    color: var(--color-smoke);
  }

  .glo-input:focus-visible {
    outline: 2px solid var(--color-coral-pulse);
    outline-offset: 0;
  }

  .glo-send-btn {
    padding: 8px 14px;
    font-size: 11.5px;
    min-height: 40px;
    flex-shrink: 0;
  }

  @keyframes glo-panel-enter {
    from { opacity: 0; transform: translateY(10px) scale(0.96); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }

  @keyframes msg-pop-glo {
    from { opacity: 0; transform: translateY(8px) scale(0.95); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }

  @keyframes msg-pop-user {
    from { opacity: 0; transform: translateY(6px) scale(0.97); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }

  @keyframes msg-pop-reject {
    0% { opacity: 0; transform: translateX(-6px); }
    35% { opacity: 1; transform: translateX(5px); }
    65% { transform: translateX(-3px); }
    100% { transform: translateX(0); }
  }

  @keyframes typing-wave {
    0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
    30% { transform: translateY(-4px); opacity: 1; }
  }

  @keyframes cursor-blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0; }
  }

  @keyframes chips-rise {
    from { opacity: 0; transform: translateY(5px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @media (prefers-reduced-motion: reduce) {
    .glo-panel,
    .glo-bubble,
    .glo-bubble.rejected-bubble,
    .user-bubble,
    .typing-dot,
    .stream-cursor,
    .section-jump-btn,
    .quick-chips {
      animation: none !important;
    }
  }

  @media (max-width: 768px) {
    .glo-launcher-wrap,
    .glo-launcher-btn {
      width: 72px;
      height: 86px;
    }

    .glo-nameplate {
      font-size: 9.5px;
      padding: 1px 6px;
    }

    .glo-hint-bubble {
      display: none;
    }

    .header-icon-btn,
    .header-close-btn,
    .quick-chip,
    .section-jump-btn,
    .glo-input,
    .glo-send-btn {
      min-height: 44px;
    }

    .header-close-btn {
      min-width: 44px;
    }
  }
</style>

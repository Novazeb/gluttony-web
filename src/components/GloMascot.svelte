<script lang="ts">
  import type { GloMood } from '../lib/gloKnowledge';

  let {
    mood = 'idle',
    isOpen = false,
    isTalking = false,
    size = 84,
  }: {
    mood?: GloMood;
    isOpen?: boolean;
    isTalking?: boolean;
    size?: number;
  } = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 128 128"
  class="glo-svg mood-{mood}"
  class:open={isOpen}
  class:talking={isTalking}
  aria-hidden="true"
>
  <defs>
    <linearGradient id="glo-body-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#243c56" />
      <stop offset="55%" stop-color="#17293d" />
      <stop offset="100%" stop-color="#0f1d2d" />
    </linearGradient>

    <linearGradient id="glo-belly-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#2e4a69" />
      <stop offset="100%" stop-color="#1b2f45" />
    </linearGradient>

    <linearGradient id="glo-horn-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffc166" />
      <stop offset="65%" stop-color="#ff9f30" />
      <stop offset="100%" stop-color="#c96f10" />
    </linearGradient>

    <radialGradient id="glo-blush-grad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ff7b72" stop-opacity="0.72" />
      <stop offset="100%" stop-color="#ff7b72" stop-opacity="0" />
    </radialGradient>
  </defs>

  <!-- Ground shadow shrinks subtly with float bob -->
  <ellipse class="glo-shadow" cx="64" cy="119" rx="28" ry="4.5" fill="rgba(0, 0, 0, 0.45)" />

  <g class="glo-float-group">
    <!-- Curled mythological devil-plush tail with amber diamond tip -->
    <g class="glo-tail">
      <path
        d="M90 88 C108 90, 117 77, 113 64 C111 57, 104 56, 102 61"
        fill="none"
        stroke="#152639"
        stroke-width="7"
        stroke-linecap="round"
      />
      <path
        d="M90 88 C108 90, 117 77, 113 64 C111 57, 104 56, 102 61"
        fill="none"
        stroke="#365472"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-dasharray="3 3"
      />
      <path
        d="M101 55 L108 61 L101 67 L94 61 Z"
        fill="#ff9f30"
        stroke="#0b1623"
        stroke-width="1.5"
        stroke-linejoin="round"
      />
    </g>

    <!-- Mini plush bat/chimera wings -->
    <g class="glo-wing-left">
      <path
        d="M31 62 C17 50, 9 58, 12 69 C16 69, 19 72, 20 76 C24 74, 28 75, 31 78 Z"
        fill="#16273a"
        stroke="#3a5978"
        stroke-width="1.6"
        stroke-linejoin="round"
      />
      <path d="M27 65 L17 63 M27 70 L20 71" stroke="#ff9f30" stroke-width="1.2" stroke-linecap="round" opacity="0.75" />
    </g>

    <g class="glo-wing-right">
      <path
        d="M97 62 C111 50, 119 58, 116 69 C112 69, 109 72, 108 76 C104 74, 100 75, 97 78 Z"
        fill="#16273a"
        stroke="#3a5978"
        stroke-width="1.6"
        stroke-linejoin="round"
      />
      <path d="M101 65 L111 63 M101 70 L108 71" stroke="#ff9f30" stroke-width="1.2" stroke-linecap="round" opacity="0.75" />
    </g>

    <!-- Cute plush hound/imp ears -->
    <g class="glo-ears">
      <path
        d="M33 42 C24 27, 32 18, 45 27 Z"
        fill="#1a2d42"
        stroke="#3a5978"
        stroke-width="1.8"
        stroke-linejoin="round"
      />
      <path d="M35 38 C30 29, 34 24, 42 29 Z" fill="#ff7b72" opacity="0.45" />

      <path
        d="M95 42 C104 27, 96 18, 83 27 Z"
        fill="#1a2d42"
        stroke="#3a5978"
        stroke-width="1.8"
        stroke-linejoin="round"
      />
      <path d="M93 38 C98 29, 94 24, 86 29 Z" fill="#ff7b72" opacity="0.45" />
    </g>

    <!-- Stubby curved mythological plush horns -->
    <g class="glo-horns">
      <path
        d="M45 31 C40 20, 44 12, 52 15 C49 21, 51 26, 54 30 Z"
        fill="url(#glo-horn-grad)"
        stroke="#0b1623"
        stroke-width="1.6"
        stroke-linejoin="round"
      />
      <path d="M44 23 Q48 21 51 24" fill="none" stroke="#ffe0b2" stroke-width="1.5" stroke-linecap="round" />

      <path
        d="M83 31 C88 20, 84 12, 76 15 C79 21, 77 26, 74 30 Z"
        fill="url(#glo-horn-grad)"
        stroke="#0b1623"
        stroke-width="1.6"
        stroke-linejoin="round"
      />
      <path d="M84 23 Q80 21 77 24" fill="none" stroke="#ffe0b2" stroke-width="1.5" stroke-linecap="round" />
    </g>

    <!-- Sewn plush fabric tag on hip -->
    <g transform="rotate(-12 27 89)">
      <rect x="20" y="85" width="9" height="7" rx="1.5" fill="#ff9f30" stroke="#0b1623" stroke-width="1.3" />
      <line x1="23" y1="88.5" x2="27" y2="88.5" stroke="#0b1623" stroke-width="1.2" />
    </g>

    <!-- Chubby squishable plush doll body + head -->
    <path
      d="M64 26
         C84 26, 97 38, 97 56
         C97 63, 102 72, 100 84
         C98 99, 84 108, 64 108
         C44 108, 30 99, 28 84
         C26 72, 31 63, 31 56
         C31 38, 44 26, 64 26 Z"
      fill="url(#glo-body-grad)"
      stroke="#3f6285"
      stroke-width="2"
    />

    <!-- Soft stitched tummy/face fabric patch -->
    <ellipse
      cx="64"
      cy="75"
      rx="26"
      ry="25"
      fill="url(#glo-belly-grad)"
      stroke="#527599"
      stroke-width="1.2"
      stroke-dasharray="3.5 3"
    />

    <!-- Forehead plushie cross-stitch seam -->
    <path
      d="M64 27 L64 41"
      stroke="#7f93ad"
      stroke-width="1.3"
      stroke-dasharray="2.5 2.5"
      stroke-linecap="round"
    />
    <path d="M61 33 L67 33" stroke="#7f93ad" stroke-width="1.2" stroke-linecap="round" />

    <!-- Iconic mythological Gluttony belly-maw pouch made cute -->
    <g class="glo-belly-maw">
      {#if mood === 'rejected'}
        <!-- Zipped/closed tummy pouch when politely refusing off-topic query -->
        <line x1="48" y1="87" x2="80" y2="87" stroke="#7f93ad" stroke-width="2" stroke-linecap="round" />
        <path d="M52 84 L52 90 M58 84 L58 90 M64 84 L64 90 M70 84 L70 90 M76 84 L76 90" stroke="#f0f0f0" stroke-width="1.3" stroke-linecap="round" />
      {:else}
        <path
          d="M46 82 Q64 97 82 82 Q64 87 46 82 Z"
          fill="#07101a"
          stroke="#527599"
          stroke-width="1.4"
          stroke-linejoin="round"
        />
        <!-- Tiny rounded plush felt teeth -->
        <path
          d="M52 84 L54.5 87.5 L57 84.5 M71 84.5 L73.5 87.5 L76 84"
          fill="#f0f0f0"
          stroke="#f0f0f0"
          stroke-width="1"
          stroke-linejoin="round"
        />
        <!-- Amber Gluttony diamond core tucked inside belly pouch -->
        <path
          class="glo-belly-core"
          d="M64 82.5 L68.5 87 L64 91.5 L59.5 87 Z"
          fill="#ff9f30"
        />
      {/if}
    </g>

    <!-- Stubby plush paws -->
    <ellipse cx="37" cy="76" rx="6.5" ry="5" transform="rotate(24 37 76)" fill="#1c3148" stroke="#48698a" stroke-width="1.5" />
    <ellipse cx="91" cy="76" rx="6.5" ry="5" transform="rotate(-24 91 76)" fill="#1c3148" stroke="#48698a" stroke-width="1.5" />

    <!-- Stubby plush feet -->
    <ellipse cx="47" cy="107" rx="8" ry="5.5" fill="#17293d" stroke="#3f6285" stroke-width="1.6" />
    <ellipse cx="81" cy="107" rx="8" ry="5.5" fill="#17293d" stroke="#3f6285" stroke-width="1.6" />
    <circle cx="47" cy="108" r="2.2" fill="#ff7b72" opacity="0.55" />
    <circle cx="81" cy="108" r="2.2" fill="#ff7b72" opacity="0.55" />

    <!-- Rosy coral plush cheek blushes -->
    <ellipse cx="39" cy="60" rx="7.5" ry="4.5" fill="url(#glo-blush-grad)" />
    <ellipse cx="89" cy="60" rx="7.5" ry="4.5" fill="url(#glo-blush-grad)" />
    <path d="M36 60 L38 58 M39 60 L41 58" stroke="#ff7b72" stroke-width="1" stroke-linecap="round" opacity="0.7" />
    <path d="M87 60 L89 58 M90 60 L92 58" stroke="#ff7b72" stroke-width="1" stroke-linecap="round" opacity="0.7" />

    <!-- Expressive eyes by mood -->
    {#if mood === 'dragging'}
      <path d="M40 53 Q46 44 52 53" fill="none" stroke="#f0f0f0" stroke-width="2.6" stroke-linecap="round" />
      <path d="M76 53 Q82 44 88 53" fill="none" stroke="#f0f0f0" stroke-width="2.6" stroke-linecap="round" />
    {:else if mood === 'rejected'}
      <path d="M40 48 L51 53 L40 58" fill="none" stroke="#f0f0f0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M88 48 L77 53 L88 58" fill="none" stroke="#f0f0f0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
      <!-- Cute anime sweatdrop -->
      <path
        class="glo-sweatdrop"
        d="M97 38 C100 42, 101 46, 97 48 C93 46, 94 42, 97 38 Z"
        fill="#38bdf8"
        stroke="#0b1623"
        stroke-width="1"
      />
    {:else}
      <g class="glo-eyes-blink">
        <!-- Left eye -->
        <ellipse cx="46" cy="52" rx="6.8" ry="7.6" fill="#07101a" />
        <circle cx="46" cy="53" r="4.5" fill={mood === 'thinking' ? '#38bdf8' : '#ff9f30'} opacity="0.88" />
        <circle cx="46" cy="52.5" r="2.7" fill="#07101a" />
        <circle cx="43.8" cy="49.2" r="2.3" fill="#ffffff" />
        <circle cx="48.5" cy="55.2" r="1.1" fill="#ffffff" />

        <!-- Right eye -->
        <ellipse cx="82" cy="52" rx="6.8" ry="7.6" fill="#07101a" />
        <circle cx="82" cy="53" r="4.5" fill={mood === 'thinking' ? '#38bdf8' : '#ff9f30'} opacity="0.88" />
        <circle cx="82" cy="52.5" r="2.7" fill="#07101a" />
        <circle cx="79.8" cy="49.2" r="2.3" fill="#ffffff" />
        <circle cx="84.5" cy="55.2" r="1.1" fill="#ffffff" />
      </g>
    {/if}

    <!-- Cute Gluttony mouth + mini plush fangs -->
    {#if mood === 'happy'}
      <g class="glo-happy-mouth">
        <path
          d="M55 61 Q64 71 73 61 Z"
          fill="#07101a"
          stroke="#f0f0f0"
          stroke-width="1.3"
          stroke-linejoin="round"
        />
        <ellipse cx="64" cy="65.5" rx="4" ry="2.2" fill="#ff7b72" />
        <polygon points="57,61.5 59.5,61.5 58.2,64.2" fill="#f0f0f0" />
        <polygon points="68.5,61.5 71,61.5 69.8,64.2" fill="#f0f0f0" />
      </g>
    {:else if mood === 'thinking'}
      <circle class="glo-think-mouth" cx="64" cy="63" r="3" fill="#07101a" stroke="#f0f0f0" stroke-width="1.4" />
      <g class="glo-think-dots">
        <circle class="glo-think-dot glo-think-dot-1" cx="98" cy="24" r="2.1" fill="#38bdf8" />
        <circle class="glo-think-dot glo-think-dot-2" cx="105" cy="20" r="2.1" fill="#38bdf8" />
        <circle class="glo-think-dot glo-think-dot-3" cx="112" cy="16" r="2.1" fill="#38bdf8" />
      </g>
    {:else if mood === 'rejected'}
      <path
        d="M57 64 Q60.5 61 64 64 Q67.5 67 71 64"
        fill="none"
        stroke="#f0f0f0"
        stroke-width="2"
        stroke-linecap="round"
      />
    {:else}
      <!-- Idle / dragging sweet :3 fang grin -->
      <path
        d="M56 61 Q60 66 64 62 Q68 66 72 61"
        fill="none"
        stroke="#f0f0f0"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <polygon points="57.5,61.5 60,62.2 58.5,64.8" fill="#f0f0f0" />
      <polygon points="68,62.2 70.5,61.5 69.5,64.8" fill="#f0f0f0" />
    {/if}
  </g>
</svg>

<style>
  .glo-svg {
    display: block;
    overflow: visible;
    user-select: none;
    -webkit-user-drag: none;
    filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.55));
  }

  .glo-float-group {
    transform-origin: 64px 64px;
    animation: glo-bob 3.1s ease-in-out infinite;
  }

  .glo-shadow {
    transform-origin: 64px 119px;
    animation: glo-shadow-pulse 3.1s ease-in-out infinite;
  }

  .glo-wing-left {
    transform-origin: 31px 68px;
    animation: glo-flap-left 1.8s ease-in-out infinite;
  }

  .glo-wing-right {
    transform-origin: 97px 68px;
    animation: glo-flap-right 1.8s ease-in-out infinite;
  }

  .glo-tail {
    transform-origin: 90px 88px;
    animation: glo-wag 2.6s ease-in-out infinite;
  }

  .glo-eyes-blink {
    transform-origin: 64px 52px;
    animation: glo-blink 4.8s ease-in-out infinite;
  }

  .glo-svg.mood-dragging .glo-float-group {
    animation: glo-wiggle 0.45s ease-in-out infinite;
  }

  .glo-svg.mood-thinking .glo-float-group {
    animation: glo-think-tilt 1.1s ease-in-out infinite;
  }

  .glo-svg.mood-thinking .glo-belly-core {
    animation: glo-core-pulse 0.9s ease-in-out infinite;
  }

  .glo-svg.mood-thinking .glo-think-mouth {
    transform-origin: 64px 63px;
    animation: glo-think-o 0.9s ease-in-out infinite;
  }

  .glo-think-dot {
    animation: glo-dot-bounce 0.9s ease-in-out infinite;
  }

  .glo-think-dot-2 {
    animation-delay: 0.16s;
  }

  .glo-think-dot-3 {
    animation-delay: 0.32s;
  }

  .glo-svg.mood-happy .glo-float-group {
    animation: glo-happy-hop 0.72s cubic-bezier(0.34, 1.56, 0.64, 1) 2, glo-bob 3.1s ease-in-out 1.44s infinite;
  }

  .glo-svg.talking .glo-float-group {
    animation: glo-talk-bounce 0.46s ease-in-out infinite;
  }

  .glo-svg.talking .glo-happy-mouth {
    transform-origin: 64px 62px;
    animation: glo-talk-mouth 0.28s ease-in-out infinite;
  }

  .glo-svg.talking .glo-wing-left {
    animation: glo-flap-left 0.48s ease-in-out infinite;
  }

  .glo-svg.talking .glo-wing-right {
    animation: glo-flap-right 0.48s ease-in-out infinite;
  }

  .glo-svg.talking .glo-tail,
  .glo-svg.mood-happy .glo-tail {
    animation: glo-wag 0.55s ease-in-out infinite;
  }

  .glo-svg.mood-rejected .glo-float-group {
    animation: glo-reject-shake 0.52s ease-out 1, glo-bob 3.1s ease-in-out 0.52s infinite;
  }

  .glo-svg.mood-rejected .glo-sweatdrop {
    animation: glo-sweatdrop 1.4s ease-in-out infinite;
  }

  @keyframes glo-bob {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-4px); }
  }

  @keyframes glo-shadow-pulse {
    0%, 100% { transform: scaleX(1); opacity: 0.45; }
    50% { transform: scaleX(0.86); opacity: 0.3; }
  }

  @keyframes glo-flap-left {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(-11deg); }
  }

  @keyframes glo-flap-right {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(11deg); }
  }

  @keyframes glo-wag {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(9deg); }
  }

  @keyframes glo-blink {
    0%, 92%, 100% { transform: scaleY(1); }
    96% { transform: scaleY(0.1); }
  }

  @keyframes glo-wiggle {
    0%, 100% { transform: rotate(-4deg) translateY(-2px); }
    50% { transform: rotate(4deg) translateY(-5px); }
  }

  @keyframes glo-think-tilt {
    0%, 100% { transform: rotate(-3deg) translateY(0px); }
    50% { transform: rotate(3.5deg) translateY(-3px); }
  }

  @keyframes glo-think-o {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.18); }
  }

  @keyframes glo-dot-bounce {
    0%, 60%, 100% { transform: translateY(0px); opacity: 0.45; }
    30% { transform: translateY(-4px); opacity: 1; }
  }

  @keyframes glo-happy-hop {
    0% { transform: translateY(0px) scale(1.06, 0.94); }
    45% { transform: translateY(-9px) scale(0.96, 1.05); }
    75% { transform: translateY(1px) scale(1.04, 0.96); }
    100% { transform: translateY(0px) scale(1, 1); }
  }

  @keyframes glo-talk-bounce {
    0%, 100% { transform: translateY(0px) scale(1.03, 0.97); }
    50% { transform: translateY(-5px) scale(0.98, 1.03); }
  }

  @keyframes glo-talk-mouth {
    0%, 100% { transform: scaleY(0.72); }
    50% { transform: scaleY(1.12); }
  }

  @keyframes glo-reject-shake {
    0% { transform: translateX(0px) scale(1, 1); }
    20% { transform: translateX(-6px) rotate(-5deg) scale(1.04, 0.96); }
    45% { transform: translateX(6px) rotate(5deg) scale(1.04, 0.96); }
    70% { transform: translateX(-4px) rotate(-3deg); }
    100% { transform: translateX(0px) rotate(0deg) scale(1, 1); }
  }

  @keyframes glo-sweatdrop {
    0%, 100% { transform: translateY(0px); opacity: 0.95; }
    60% { transform: translateY(4px); opacity: 0.65; }
  }

  @keyframes glo-core-pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.45; }
  }

  @media (prefers-reduced-motion: reduce) {
    .glo-float-group,
    .glo-shadow,
    .glo-wing-left,
    .glo-wing-right,
    .glo-tail,
    .glo-eyes-blink,
    .glo-belly-core,
    .glo-think-mouth,
    .glo-think-dot,
    .glo-happy-mouth,
    .glo-sweatdrop {
      animation: none !important;
    }
  }
</style>

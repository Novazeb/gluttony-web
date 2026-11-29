<script lang="ts">
  import { onMount } from 'svelte';
  import { copyText } from '../lib/clipboard';

  let { starCount }: { starCount: number | null } = $props();

  let copied = $state(false);
  let mobileMenuOpen = $state(false);
  let scrollProgress = $state(0);
  let activeSection = $state('');

  const navItems = [
    { href: '#cockpit', label: 'Cockpit' },
    { href: '#diff', label: 'Diff' },
    { href: '#rules', label: 'Rules' },
    { href: '#skills', label: 'Skills' },
    { href: '#setup', label: 'Setup' },
    { href: '#benchmark', label: 'Benchmark' },
    { href: '#contrast', label: 'Contrast' },
    { href: '#platforms', label: 'Platforms' },
    { href: '#faq', label: 'FAQ' },
  ];

  const desktopItems = navItems.filter((item) =>
    ['#cockpit', '#diff', '#rules', '#skills', '#setup', '#benchmark', '#faq'].includes(item.href)
  );

  onMount(() => {
    const sections = ['faq', 'platforms', 'contrast', 'benchmark', 'setup', 'skills', 'rules', 'diff', 'cockpit'];

    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;

      const scrollPos = window.scrollY + 160;
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          activeSection = id;
          return;
        }
      }
      activeSection = '';
    };

    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        mobileMenuOpen = false;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('keydown', handleKeydown);
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeydown);
    };
  });

  async function copyInstall() {
    if (await copyText('/plugin install gluttony@gluttony')) {
      copied = true;
      setTimeout(() => {
        copied = false;
      }, 2000);
    }
  }

  function closeMobileMenu() {
    mobileMenuOpen = false;
  }
</script>

<header class="nav-wrapper">
  <nav class="nav-pill" aria-label="Main navigation">
    <div
      class="nav-progress-bar"
      style="width: {scrollProgress}%;"
      aria-hidden="true"
    ></div>

    <a href="/" class="brand-link">
      <div class="diamond-icon" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path d="M12 2L22 12L12 22L2 12L12 2Z" fill="#ff9f30" />
          <path d="M12 6L18 12L12 18L6 12L12 6Z" fill="#0b1623" />
        </svg>
      </div>
      <span class="brand-name font-mono">Gluttony</span>
      <span class="badge-tag hide-mobile">v2.2.0</span>
    </a>

    <div class="nav-links">
      {#each desktopItems as item}
        <a
          href={item.href}
          class="nav-link"
          class:active={activeSection === item.href.slice(1)}
        >
          {item.label}
        </a>
      {/each}
    </div>

    <div class="nav-actions">
      <a
        href="https://github.com/Novazeb/gluttony"
        target="_blank"
        rel="noopener noreferrer"
        class="github-pill-link"
        aria-label="Gluttony GitHub Repository"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
        </svg>
        <span class="star-badge font-mono">{starCount !== null ? `★ ${starCount}` : 'GitHub'}</span>
      </a>

      <button type="button" onclick={copyInstall} class="btn-mist nav-cta">
        <span>{copied ? 'Copied' : 'Install'}</span>
      </button>

      <button
        type="button"
        class="mobile-menu-btn"
        onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
        aria-expanded={mobileMenuOpen}
        aria-controls="mobile-nav-drawer"
        aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          {#if mobileMenuOpen}
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          {:else}
            <line x1="4" y1="7" x2="20" y2="7"></line>
            <line x1="4" y1="12" x2="20" y2="12"></line>
            <line x1="4" y1="17" x2="20" y2="17"></line>
          {/if}
        </svg>
      </button>
    </div>
  </nav>

  {#if mobileMenuOpen}
    <div id="mobile-nav-drawer" class="mobile-drawer" role="region" aria-label="Mobile section links">
      {#each navItems as item}
        <a
          href={item.href}
          class="mobile-drawer-link"
          class:active={activeSection === item.href.slice(1)}
          onclick={closeMobileMenu}
        >
          <span class="drawer-prefix">#</span>
          <span>{item.label}</span>
        </a>
      {/each}
    </div>
  {/if}
</header>

<style>
  .nav-wrapper {
    position: fixed;
    top: 12px;
    left: 0;
    right: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    z-index: 100;
    padding: 0 16px;
    pointer-events: none;
    box-sizing: border-box;
    width: 100%;
  }

  .nav-pill {
    position: relative;
    overflow: hidden;
    pointer-events: auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    background-color: rgba(11, 22, 35, 0.96);
    border: 1px solid var(--color-border);
    border-radius: 0px;
    padding: 6px 14px;
    max-width: 1232px;
    width: 100%;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.45);
  }

  .nav-progress-bar {
    position: absolute;
    bottom: 0;
    left: 0;
    height: 2px;
    background: var(--color-coral-pulse);
    pointer-events: none;
    z-index: 2;
  }

  .brand-link {
    display: flex;
    align-items: center;
    gap: 8px;
    text-decoration: none;
    color: var(--color-pure-white);
    flex-shrink: 0;
    min-height: 36px;
  }

  .diamond-icon {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .brand-name {
    font-size: 13.5px;
    font-weight: 700;
    letter-spacing: -0.02em;
  }

  .nav-links {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .nav-link {
    color: var(--color-ash);
    font-family: var(--font-mono);
    font-size: 12.5px;
    font-weight: 500;
    text-decoration: none;
    transition: color 150ms ease;
    white-space: nowrap;
    padding: 4px 0;
    border-bottom: 2px solid transparent;
  }

  .nav-link:hover {
    color: var(--color-pure-white);
  }

  .nav-link.active {
    color: var(--color-coral-pulse);
    border-bottom-color: var(--color-coral-pulse);
  }

  .nav-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .github-pill-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: var(--color-ink);
    border: 1px solid var(--color-border);
    border-radius: 0px;
    padding: 5px 10px;
    color: var(--color-ash);
    text-decoration: none;
    min-height: 34px;
    transition: border-color 150ms ease, color 150ms ease;
  }

  .github-pill-link:hover {
    color: var(--color-pure-white);
    border-color: var(--color-coral-pulse);
  }

  .star-badge {
    font-size: 11px;
    font-weight: 600;
    color: var(--color-pure-white);
  }

  .nav-cta {
    padding: 6px 12px;
    font-size: 11px;
    min-height: 34px;
    border-radius: 0px;
  }

  .mobile-menu-btn {
    display: none;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    background: var(--color-ink);
    border: 1px solid var(--color-border);
    color: var(--color-pure-white);
    cursor: pointer;
    border-radius: 0px;
    transition: border-color 150ms ease;
  }

  .mobile-menu-btn:hover {
    border-color: var(--color-coral-pulse);
  }

  .mobile-drawer {
    pointer-events: auto;
    width: 100%;
    max-width: 1232px;
    background-color: var(--color-ink);
    border: 1px solid var(--color-border);
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1px;
    background-clip: padding-box;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.55);
  }

  .mobile-drawer-link {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 10px 14px;
    background-color: var(--color-ink);
    color: var(--color-ash);
    text-decoration: none;
    font-size: 12.5px;
    border-bottom: 1px solid var(--color-border);
    transition: background-color 150ms ease, color 150ms ease;
  }

  .mobile-drawer-link:hover,
  .mobile-drawer-link.active {
    background-color: var(--color-graphite);
    color: var(--color-coral-pulse);
  }

  .drawer-prefix {
    color: var(--color-smoke);
  }

  @media (max-width: 900px) {
    .nav-links {
      display: none;
    }

    .mobile-menu-btn {
      display: inline-flex;
    }
  }

  @media (max-width: 768px) {
    .nav-wrapper {
      top: 10px;
      padding: 0 12px;
    }

    .nav-pill {
      padding: 6px 10px;
      gap: 8px;
    }

    .brand-link,
    .github-pill-link,
    .nav-cta {
      min-height: 44px;
    }

    .hide-mobile {
      display: none;
    }
  }
</style>

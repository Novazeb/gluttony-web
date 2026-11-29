<script lang="ts">
  import { onMount } from 'svelte';
  import Navbar from './components/Navbar.svelte';
  import Hero from './components/Hero.svelte';
  import CommandCenter from './components/CommandCenter.svelte';
  import DiffViewer from './components/DiffViewer.svelte';
  import RuleCheatSheet from './components/RuleCheatSheet.svelte';
  import SkillsGrid from './components/SkillsGrid.svelte';
  import SetupWizard from './components/SetupWizard.svelte';
  import BenchmarkSection from './components/BenchmarkSection.svelte';
  import ContrastWidget from './components/ContrastWidget.svelte';
  import PlatformGrid from './components/PlatformGrid.svelte';
  import FaqSection from './components/FaqSection.svelte';
  import Footer from './components/Footer.svelte';
  import GloAssistant from './components/GloAssistant.svelte';

  let starCount = $state<number | null>(null);

  onMount(() => {
    const controller = new AbortController();

    fetch('https://api.github.com/repos/Novazeb/gluttony', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.stargazers_count === 'number') {
          starCount = data.stargazers_count;
        }
      })
      .catch(() => {
        // Offline or rate-limited fallback keeps starCount null cleanly.
      });

    return () => controller.abort();
  });
</script>

<div class="site-root">
  <Navbar {starCount} />
  <main>
    <Hero {starCount} />
    <CommandCenter />
    <DiffViewer />
    <RuleCheatSheet />
    <SkillsGrid />
    <SetupWizard />
    <BenchmarkSection />
    <ContrastWidget />
    <PlatformGrid />
    <FaqSection />
  </main>
  <Footer />
  <GloAssistant />
</div>

<style>
  .site-root {
    position: relative;
    min-height: 100dvh;
    background-color: var(--color-void-black);
    color: var(--color-pure-white);
    display: flex;
    flex-direction: column;
    overflow-x: hidden;
  }

  main {
    position: relative;
    z-index: 1;
    flex-grow: 1;
    display: flex;
    flex-direction: column;
    gap: clamp(4rem, 7vw, 6.5rem);
    padding-bottom: 4rem;
  }
</style>

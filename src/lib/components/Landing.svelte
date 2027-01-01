<script lang="ts">
  import { onMount } from "svelte";
  import { snowfield } from "#lib/snow/snowfield.ts";

  let back: HTMLCanvasElement;
  let front: HTMLCanvasElement;
  let first: HTMLElement;
  let second: HTMLElement;

  onMount(() => snowfield({ back, front, words: [first, second] }));
</script>

<div class="hero">
  <canvas bind:this={back} aria-hidden="true"></canvas>
  <div class="content">
    <p class="hi">Hi, I'm</p>
    <h1 aria-label="Minh Hanh">
      <span class="word"><span bind:this={first}>Minh</span></span>
      <span class="word"><span bind:this={second}>Hanh</span></span>
    </h1>
    <div class="below">
      <p>Game Developer, Software Engineer, Test Automation Engineer.</p>
      <nav aria-label="Social">
        <a href="https://www.linkedin.com/in/hanjismin/">LinkedIn</a>
        <a href="https://github.com/hans-min">GitHub</a>
      </nav>
    </div>
  </div>
  <canvas bind:this={front} aria-hidden="true"></canvas>
</div>

<style>
  .hero {
    position: relative;
    /* starts under the sticky header */
    margin-top: calc(-1 * var(--header));
    min-height: 100vh;
    min-height: 100svh;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    overflow: hidden;
    background: linear-gradient(#c3d6e4, #dbe7f0 55%, var(--ice));
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .content {
    position: relative;
    padding: calc(var(--header) + 3.2rem) var(--gutter) clamp(4rem, 9vh, 9.6rem);
  }
  .hi {
    margin: 0 0 clamp(1.6rem, 3vw, 4rem);
    font-size: clamp(1.76rem, 1.6vw, 2.4rem);
  }
  /* small text stays in front of the snow, a flake would hide a whole letter */
  .hi,
  .below {
    position: relative;
    z-index: 1;
  }
  h1 {
    margin: 0;
    font-family: var(--display);
    font-weight: 400;
    margin-left: -0.045em; /* the M starts on the same line as the text */
    font-size: min(27.4vw, 66vh);
    word-spacing: -0.05em;
    line-height: 0.8;
    text-transform: uppercase;
    white-space: nowrap;
    color: var(--ink);
  }
  .word {
    display: inline-block;
  }
  .word + .word {
    margin-left: 0.02em;
  }
  .below {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 1.6rem 4.8rem;
    margin-top: clamp(1.6rem, 2.5vw, 3.2rem);
  }
  .below p {
    margin: 0;
    max-width: 38ch;
  }
  nav {
    display: flex;
    gap: 2.4rem;
  }
  nav a {
    text-decoration: underline;
    text-underline-offset: 0.3em;
    color: var(--ink);
  }

  @media (max-width: 700px) {
    h1 {
      font-size: min(54vw, 34vh);
      line-height: 0.9;
    }
    .word {
      display: block;
    }
    .word + .word {
      margin-left: 0;
    }
  }
</style>

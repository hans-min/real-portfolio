<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    sectionName: string;
    /** night: light text, for the dark part of the map */
    night?: boolean;
    children: Snippet;
  }

  let { sectionName, night = false, children }: Props = $props();
</script>

<section id={sectionName} class={{ night }}>
  <div class="inner">
    <h2>{sectionName}</h2>
    {@render children()}
  </div>
</section>

<style>
  section {
    padding: clamp(5.6rem, 9vw, 12.8rem) var(--gutter);
    scroll-margin-top: calc(var(--header) - 1px);
  }
  section.night {
    color: var(--moon);
  }
  .inner {
    position: relative;
    z-index: 2;
    max-width: 108.8rem;
    margin: 0 auto;
  }
  h2 {
    margin: 0 0 clamp(2.4rem, 4vw, 4.8rem);
    font-family: var(--display);
    font-weight: 400;
    font-size: clamp(5.6rem, 9vw, 12rem);
    line-height: 0.9;
  }
</style>

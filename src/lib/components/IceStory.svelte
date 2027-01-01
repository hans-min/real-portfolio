<script lang="ts">
  // A few short lines on the way over the ice, down to the coast.
  // The heights are parts of the map's width, so the lines stay on calm ice at every window size.
  import MapImage from "#lib/components/MapImage.svelte";
  import large from "#lib/images/iceMap-1920.webp";
  import small from "#lib/images/iceMap-1200.webp";

  const lines = [
    "Born in Vietnam.",
    "Lyon, 2019. Engineering school, then games.",
    "Two years of Bluetooth apps.",
    "Now in Paris, testing the systems that trade Europe's electricity.",
  ];
</script>

<section aria-label="My story">
  <MapImage {small} {large} width={1920} height={3150} alt="Satellite map of the coast of Antarctica, from white ice down to the dark sea" />
  <div class="lines">
    {#each lines as line}
      <p>{line}</p>
    {/each}
  </div>
</section>

<style>
  section {
    position: relative;
    box-sizing: border-box;
    height: calc(var(--map-width) * 1.640625); /* 3150 / 1920 */
    /* above: mountains, below: the coast */
    padding: calc(var(--map-width) * 0.36) var(--gutter) calc(var(--map-width) * 0.34);
    background: linear-gradient(var(--ice) 70%, var(--night));
  }
  .lines {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 100%;
    max-width: 40vw;
  }
  p {
    margin: 0;
    font-family: var(--display);
    font-size: clamp(3.6rem, 4.6vw, 8rem);
    line-height: 1;
    color: var(--ink);
    text-wrap: balance;
  }

  @media (max-width: 700px) {
    .lines {
      max-width: none;
    }
    p {
      font-size: clamp(4rem, 12vw, 6.4rem);
    }
  }
</style>

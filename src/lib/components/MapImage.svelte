<script lang="ts">
  // One piece of the satellite map, behind a stretch of the page.
  // All pieces share --map-width (styles.css), so the coast runs on from one to the next.
  interface Props {
    small: string;
    large: string;
    width: number;
    height: number;
    alt?: string;
  }

  let { small, large, width, height, alt = "" }: Props = $props();
</script>

<div class="map">
  <img
    src={large}
    srcset="{small} 1200w, {large} 1920w"
    sizes="max(100vw, 120vh)"
    {width}
    {height}
    {alt}
    loading="lazy"
    decoding="async"
  />
</div>

<style>
  .map {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }
  img {
    display: block;
    width: var(--map-width);
    max-width: none;
    height: auto;
    /* a phone sees a third of the map, this is where that third starts */
    margin-left: calc((100vw - var(--map-width)) * 0.24);
  }
</style>

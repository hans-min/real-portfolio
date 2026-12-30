<script lang="ts">
  import type { Snippet } from "svelte";

  let { sectionName, children }: { sectionName: string; children: Snippet } = $props();
</script>

<section id={sectionName}>
  <h2 class="is-center">{sectionName}</h2>
  {@render children()}
</section>
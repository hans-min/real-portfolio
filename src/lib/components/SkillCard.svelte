<script lang="ts">
  let { skill, imgName, size = "50" }: { skill: string; imgName: string; size?: string } = $props();
</script>

<li>
  <span class="tile">
    <img src="https://cdn.worldvectorlogo.com/logos/{imgName}.svg" alt="" width={size} height={size} />
  </span>
  {skill}
</li>

<style>
  li {
    display: flex;
    flex-direction: column;
    gap: 0.96rem;
    width: 11.2rem;
    font-size: 1.44rem;
  }
  /* some of the logos are black, so they sit on snow */
  .tile {
    display: grid;
    place-items: center;
    height: 11.2rem;
    border-radius: 0.8rem;
    background: var(--ice);
  }
</style>

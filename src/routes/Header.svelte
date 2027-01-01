<script lang="ts">
  import { resolve } from '$app/paths'

  const items = ["About", "Skills", "Projects", "Contact"];

  let activeItem = $state(items[0]); // default active item
  function setActiveItem(name: string) {
    activeItem = name;
  }
</script>

<header class="sticky glass">
  <nav class="nav">
    <div class="nav-center">
      <div class="tabs">    
        {#each items as item}
          <a
            href="{resolve('/')}#{item}"
            class={item === activeItem ? "active" : ""}
            onclick={() => setActiveItem(item)}
          >
            {item}
          </a>
        {/each}
      </div>
    </div>
  </nav>
</header>

<style>
  header.sticky {
    position: -webkit-sticky;
    position: sticky;
    z-index: 1101;
    top: 0;
    height: var(--header);
  }

  header.glass {
    background: rgba(233, 241, 247, 0.72);
    backdrop-filter: blur(20px);
  }

  .nav {
    height: 100%;
    flex-flow: row nowrap;
    align-items: center;
    padding: 0 var(--gutter);
  }

  .nav-center {
    flex: 1;
    justify-content: flex-start;
  }

  @media (max-width: 700px) {
    .nav {
      padding: 0 0.8rem;
    }
    .nav-center {
      min-width: 0;
      overflow-x: auto;
    }
    .tabs a {
      padding: 1.6rem 0.6rem;
      font-size: 1.28rem;
    }
  }
</style>

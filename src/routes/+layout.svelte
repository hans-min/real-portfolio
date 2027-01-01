<script>
  import Header from "./Header.svelte";
  import Footer from "./Footer.svelte";
  import "chota/dist/chota.min.css";
  import "./styles.css";
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { huskyCursor } from "#lib/husky/husky-cursor.js";

  /** @type {{ children: import("svelte").Snippet }} */
  let { children } = $props();

  onMount(() => {
    document.body.style.opacity = "1";
    // https://www.nucleiotechnologies.com/fade-in-animation-when-scroll-in-your-website/
    function reveal() {
      var reveals = document.querySelectorAll(".fadeIn");

      for (var i = 0; i < reveals.length; i++) {
        var windowHeight = window.innerHeight;
        var elementTop = reveals[i].getBoundingClientRect().top;
        var elementVisible = 128;

        if (elementTop < windowHeight - elementVisible) {
          reveals[i].classList.add("onScreen");
        }
      }
    }

    window.addEventListener("scroll", reveal);
  });

  // on its own: it returns the clean-up function that brings the normal cursor back
  onMount(() => huskyCursor());

</script>

<div class="page">
  <Header />
  {#if page.route.id === "/"}
    <!-- the home page runs to the edges of the window -->
    <main>{@render children()}</main>
  {:else}
    <main class="container text">{@render children()}</main>
  {/if}
  <Footer />
</div>

<style>
  .page {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }
  main {
    flex: 1;
  }
  .text {
    width: 100%;
    padding: 3.2rem var(--gutter);
  }
</style>

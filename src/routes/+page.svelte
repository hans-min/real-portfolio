<script>
  import ContactForm from "#lib/components/ContactForm.svelte";
  import IceStory from "#lib/components/IceStory.svelte";
  import Landing from "#lib/components/Landing.svelte";
  import MapImage from "#lib/components/MapImage.svelte";
  import Projects from "#lib/components/Projects.svelte";
  import Section from "#lib/components/Section.svelte";
  import Skills from "#lib/components/Skills.svelte";
  import seaLarge from "#lib/images/seaMap-1920.webp";
  import seaSmall from "#lib/images/seaMap-1200.webp";
  import shoreLarge from "#lib/images/shoreMap-1920.webp";
  import shoreSmall from "#lib/images/shoreMap-1200.webp";

  /** @type {{ form?: unknown }} */
  let { form } = $props();
</script>

<Landing />
<IceStory />
<div class="sea">
<MapImage small={seaSmall} large={seaLarge} width={1920} height={4650} />
<Section sectionName="About" night>
  <p class="fadeIn about">
    Hi, I'm Minh Hanh and I love learning and trying new things. I'm currently working as a test automation engineer at EPEX SPOT. I live in Paris, and I was born in Vietnam. I moved to Lyon, France in 2019 to study at the engineering school INSA Lyon. In 2021, I reoriented to CNAM ENJMIN to study game development and joined Akensys as an apprentice mobile developer for 2 years. Then I did my Master at CAWEB, University of Strasbourg and have been working at EPEX SPOT since.
  </p>
</Section>
<Section sectionName="Skills" night>
  <Skills />
</Section>
<Section sectionName="Projects" night>
  <Projects />
</Section>
</div>
<div class="shore">
<MapImage small={shoreSmall} large={shoreLarge} width={1920} height={2304} />
<Section sectionName="Contact">
  <ContactForm />
  {#if form}
    <p>Form submitted successfully!</p>
  {/if}
</Section>
<a class="credit" href="https://worldview.earthdata.nasa.gov/">Satellite map: NASA Worldview, Aqua / MODIS, 25 January 2026</a>
</div>

<style>
  .sea,
  .shore {
    position: relative;
    margin-top: -1px; /* no hairline where two pieces of the map meet */
  }
  .sea {
    background: var(--night);
  }
  .shore {
    /* the water comes first, the contact form stands on the ice */
    padding: calc(var(--map-width) * 0.2) 0 3.2rem;
    background: linear-gradient(var(--night) 10%, var(--ice) 10%);
  }
  /* the map fades out before the footer, however tall the form is */
  .shore::after {
    content: "";
    position: absolute;
    inset: auto 0 0;
    height: 24rem;
    background: linear-gradient(transparent, var(--ice));
    pointer-events: none;
  }
  .credit {
    position: relative;
    z-index: 2;
    display: block;
    margin: 0 var(--gutter);
    color: var(--ink);
    font-size: 1.2rem;
    text-align: center;
  }
  .about {
    max-width: 62ch;
    margin: 0;
    font-size: clamp(1.68rem, 1.5vw, 2rem);
    line-height: 1.8;
  }
</style>

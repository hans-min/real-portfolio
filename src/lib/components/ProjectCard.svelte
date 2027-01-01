<script lang="ts">
  interface Props {
    projectName: string;
    link?: string | null;
    workplace: string;
    imgSrc: string;
    altText: string;
    description: string;
    toolsUsed: string;
  }

  let { projectName, link = null, workplace, imgSrc, altText, description, toolsUsed }: Props = $props();
</script>

<article class="fadeIn">
  <div>
    <a class="subTitle" href={link} target="_blank">{projectName}</a>
    <p class="workplace">{workplace}, {toolsUsed}</p>
    <p>{description}</p>
  </div>
  <a href={link} target="_blank" tabindex="-1" aria-hidden="true">
    <img src={imgSrc} alt={altText} />
  </a>
</article>

<style>
  article {
    display: grid;
    grid-template-columns: 1.2fr 1fr;
    gap: 2.4rem clamp(2.4rem, 5vw, 6.4rem);
    align-items: center;
    margin-bottom: clamp(4.8rem, 7vw, 9.6rem);
  }
  /* every second picture on the left */
  article:nth-child(even) > div {
    order: 1;
  }
  .subTitle {
    font-family: var(--display);
    font-size: clamp(3.52rem, 4.5vw, 5.76rem);
    line-height: 1;
    color: inherit;
  }
  .workplace {
    margin: 0.64rem 0 1.6rem;
    color: var(--tongue);
  }
  img {
    display: block;
    width: 100%;
    max-height: 38.4rem;
    object-fit: contain;
    border-radius: 0.8rem;
  }

  @media (max-width: 700px) {
    article {
      grid-template-columns: 1fr;
    }
    article:nth-child(even) > div {
      order: 0;
    }
  }
</style>

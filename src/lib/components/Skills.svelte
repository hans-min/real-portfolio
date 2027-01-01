<script>
  import SkillCard from './SkillCard.svelte';
</script>

<div class="fadeIn">
  <h3>Languages</h3>
  <ul>
    <SkillCard skill="Swift" imgName="swift-15"/>
    <SkillCard skill="Python" imgName="python-5"/>
    <SkillCard skill="Dart" imgName="dart"/>
    <SkillCard skill="Javascript" imgName="javascript-1"/>
  </ul>
  <h3>Framework/Tools</h3>
  <ul>
    <SkillCard skill="Flutter" imgName="flutter-logo"/>
    <SkillCard skill="Godot" imgName="godot-1" size="80"/>
    <SkillCard skill="Robot Framework" imgName="robot-framework" size="70"/>
    <SkillCard skill="Blender" imgName="blender-2" size="60"/>
    <SkillCard skill="Svelte" imgName="svelte-1" size="60"/>
  </ul>
</div>

<style>
  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 2.4rem;
    list-style: none;
    padding: 0;
    margin: 0 0 4rem;
  }
  h3 {
    margin: 0 0 1.6rem;
    font-size: 1.76rem;
    font-weight: 500;
  }
</style>

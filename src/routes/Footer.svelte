<script>
  import { resolve } from "$app/paths";
  import github from "#lib/images/github.svg";
  import linkedin from "#lib/images/linkedin.svg";
</script>

<footer>
  <p>Socia<span class="fade-out">lly arkward</span></p>
  <div>
      <a href="https://www.linkedin.com/in/hanjismin/">
        <img
          src={linkedin}
          alt="linkedIn" width="24" height="24"
        />
      </a>
      &nbsp;
      <a href="https://github.com/hans-min">
        <img src={github} alt="github" width="24" height="24" />
      </a>
    </div>
  <a href="{resolve('/privacyPolicy')}">Privacy Policy</a>
  <a href="{resolve('/legalNotice')}">Legal Notice</a>
  <p> © 2024 Nguyen Minh Hanh. All rights reserved.</p>
</footer>

<style>
.fade-out {
    background: linear-gradient(to right, rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.02));
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  footer {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 12px;
  }
</style>

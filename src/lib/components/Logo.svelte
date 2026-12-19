<script lang="ts">
  // Marque Ohmio : pont diviseur stylisé (R1/R2 CMS, nœud de sortie Vout, réticule de mesure).
</script>

<svg class="ohmio-mark" aria-hidden="true" focusable="false" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="ohmio-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#112a52"/>
      <stop offset="0.5" stop-color="#08172f"/>
      <stop offset="1" stop-color="#030812"/>
    </linearGradient>
    <pattern id="ohmio-grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M48 0H0V48" fill="none" stroke="#7fb5ff" stroke-width="1.6" opacity="0.12"/>
      <path d="M24 0V48M0 24H48" fill="none" stroke="#7fb5ff" stroke-width="1" opacity="0.055"/>
    </pattern>
    <radialGradient id="ohmio-ambient" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#2b7fff" stop-opacity="0.24"/>
      <stop offset="0.6" stop-color="#1b4b9e" stop-opacity="0.09"/>
      <stop offset="1" stop-color="#112a52" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ohmio-accent" gradientUnits="userSpaceOnUse" x1="230" y1="40" x2="230" y2="470">
      <stop offset="0" stop-color="#b5e6ff"/>
      <stop offset="0.42" stop-color="#5cb8ff"/>
      <stop offset="1" stop-color="#2f7bf0"/>
    </linearGradient>
    <linearGradient id="ohmio-body" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1d4d90"/>
      <stop offset="0.55" stop-color="#0e2a56"/>
      <stop offset="1" stop-color="#071a36"/>
    </linearGradient>
    <linearGradient id="ohmio-metal" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5e97d8"/>
      <stop offset="0.38" stop-color="#c9e7ff"/>
      <stop offset="0.68" stop-color="#7fb3e8"/>
      <stop offset="1" stop-color="#4a7fbe"/>
    </linearGradient>
    <linearGradient id="ohmio-edge" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#b5e6ff" stop-opacity="0.7"/>
      <stop offset="0.5" stop-color="#5cb8ff" stop-opacity="0.18"/>
      <stop offset="1" stop-color="#4ff0e6" stop-opacity="0.48"/>
    </linearGradient>
    <radialGradient id="ohmio-glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#4ff0e6" stop-opacity="0.52"/>
      <stop offset="0.5" stop-color="#3b8ef6" stop-opacity="0.2"/>
      <stop offset="1" stop-color="#3b82f6" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ohmio-sheen" x1="0" y1="0" x2="0.85" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.14"/>
      <stop offset="0.42" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <rect width="512" height="512" rx="112" fill="url(#ohmio-bg)"/>
  <rect width="512" height="512" rx="112" fill="url(#ohmio-grid)" opacity="0.62"/>
  <circle cx="230" cy="262" r="214" fill="url(#ohmio-ambient)" opacity="0.75"/>
  <rect x="10" y="10" width="492" height="492" rx="102" fill="none" stroke="url(#ohmio-edge)" stroke-width="4"/>
  <rect width="512" height="512" rx="112" fill="url(#ohmio-sheen)"/>


  <!-- Cadre HUD à coins techniques -->
  <g fill="none" stroke="#83d6ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.44">
    <path d="M34 164V122A88 88 0 0 1 122 34H164"/>
    <path d="M348 34H390A88 88 0 0 1 478 122V164"/>
    <path d="M478 348V390A88 88 0 0 1 390 478H348"/>
    <path d="M164 478H122A88 88 0 0 1 34 390V348"/>
  </g>

  <!-- Pistes PCB décoratives -->
  <g fill="none" stroke="#6bc7ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.34">
    <path d="M60 158H102L126 182H150"/>
    <path d="M452 354H410L386 330H360"/>
  </g>
  <g fill="#0a1c38" stroke="#6bc7ff" stroke-width="4" opacity="0.62">
    <circle cx="60" cy="158" r="6"/>
    <circle cx="150" cy="182" r="5"/>
    <circle cx="452" cy="354" r="6"/>
    <circle cx="360" cy="330" r="5"/>
  </g>

  <!-- Halo de sortie -->
  <circle cx="230" cy="267" r="98" fill="url(#ohmio-glow)"/>

  <!-- Pont diviseur -->
  <g fill="none" stroke="url(#ohmio-accent)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">
    <line x1="230" y1="70" x2="230" y2="96"/>
    <line x1="230" y1="228" x2="230" y2="306"/>
    <line x1="230" y1="267" x2="426" y2="267"/>
  </g>

  <!-- R1 : boîtier CMS avec terminaux -->
  <rect x="174" y="100" width="112" height="122" rx="20" fill="url(#ohmio-body)" stroke="url(#ohmio-accent)" stroke-width="11"/>
  <g stroke-linecap="round" stroke-width="8">
    <line x1="197" y1="137" x2="263" y2="137" stroke="#9fe4ff" opacity="0.92"/>
    <line x1="197" y1="161" x2="263" y2="161" stroke="#4ff0e6" opacity="0.72"/>
    <line x1="197" y1="185" x2="263" y2="185" stroke="#9fe4ff" opacity="0.46"/>
  </g>
  <g fill="url(#ohmio-metal)" stroke="#0b2142" stroke-width="3">
    <rect x="194" y="91" width="72" height="21" rx="8"/>
    <rect x="194" y="210" width="72" height="21" rx="8"/>
  </g>

  <!-- R2 : boîtier CMS avec terminaux -->
  <rect x="174" y="312" width="112" height="122" rx="20" fill="url(#ohmio-body)" stroke="url(#ohmio-accent)" stroke-width="11"/>
  <g stroke-linecap="round" stroke-width="8">
    <line x1="197" y1="349" x2="263" y2="349" stroke="#9fe4ff" opacity="0.92"/>
    <line x1="197" y1="373" x2="263" y2="373" stroke="#4ff0e6" opacity="0.72"/>
    <line x1="197" y1="397" x2="263" y2="397" stroke="#9fe4ff" opacity="0.46"/>
  </g>
  <g fill="url(#ohmio-metal)" stroke="#0b2142" stroke-width="3">
    <rect x="194" y="303" width="72" height="21" rx="8"/>
    <rect x="194" y="422" width="72" height="21" rx="8"/>
  </g>

  <!-- Réticule de mesure autour du nœud de sortie -->
  <g fill="none" stroke="#4ff0e6" stroke-linecap="round">
    <circle cx="230" cy="267" r="37" stroke-width="4" stroke-dasharray="8 11" opacity="0.42"/>
    <g stroke-width="5" opacity="0.55">
      <line x1="196" y1="233" x2="191" y2="228"/>
      <line x1="264" y1="233" x2="269" y2="228"/>
      <line x1="196" y1="301" x2="191" y2="306"/>
      <line x1="264" y1="301" x2="269" y2="306"/>
    </g>
  </g>

  <!-- Bornes -->
  <circle cx="230" cy="58" r="13" fill="#071224" stroke="url(#ohmio-accent)" stroke-width="12"/>
  <circle cx="230" cy="58" r="4.5" fill="#c8efff" opacity="0.9"/>
  <circle cx="430" cy="267" r="15" fill="#071224" stroke="#4ff0e6" stroke-width="12"/>
  <circle cx="430" cy="267" r="5.5" fill="#eaffff" opacity="0.92"/>

  <!-- Nœud de sortie -->
  <circle cx="230" cy="267" r="20" fill="none" stroke="#4ff0e6" stroke-width="5" opacity="0.42"/>
  <circle cx="230" cy="267" r="13" fill="#4ff0e6"/>
  <circle cx="230" cy="267" r="5.5" fill="#eaffff" opacity="0.9"/>

  <!-- Masse -->
  <g stroke="#9fe0ff" stroke-width="13" stroke-linecap="round">
    <line x1="172" y1="467" x2="288" y2="467"/>
    <line x1="192" y1="484" x2="268" y2="484" opacity="0.82" stroke-width="12"/>
    <line x1="212" y1="499" x2="248" y2="499" opacity="0.62" stroke-width="11"/>
  </g>

</svg>

<style>
  .ohmio-mark {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>

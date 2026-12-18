<script lang="ts">
  let { onclose }: { onclose: () => void } = $props();
</script>

<svelte:window onkeydown={(event) => event.key === 'Escape' && onclose()} />

<div class="modal-layer">
  <button type="button" class="modal-backdrop-btn" aria-label="Fermer l'aide" onclick={onclose}></button>
  <dialog open class="modal-card modal-card-wide" aria-labelledby="help-title">
    <div class="modal-head">
      <div>
        <p class="eyebrow">Mode aide &amp; pédagogie</p>
        <h2 id="help-title">Comprendre le pont diviseur</h2>
      </div>
      <button type="button" class="icon-btn" onclick={onclose} aria-label="Fermer">✕</button>
    </div>

    <div class="help-grid">
      <article class="help-section">
        <h3>1 · Calcul direct</h3>
        <p>
          Un pont diviseur résistif donne, sans charge :
          <code>Vout = VCC × R2 / (R1 + R2)</code>. Le courant total vaut
          <code>I = VCC / (R1 + R2)</code>. L'impédance de sortie (Thévenin) est
          <code>Rth = R1 ∥ R2</code>.
        </p>
        <p>
          Avec une charge <code>Rload</code> branchée en parallèle sur R2, on remplace R2 par
          <code>R2 ∥ Rload</code>. La tension à vide <code>Vth</code> et la chute en charge sont
          affichées séparément.
        </p>
      </article>

      <article class="help-section">
        <h3>2 · Tolérances &amp; pire cas</h3>
        <p>
          Le pire cas exact utilise les bornes défavorables : VCC et R2 au minimum, R1 au maximum
          pour <code>Vout min</code> ; VCC et R2 au maximum, R1 au minimum pour <code>Vout max</code>.
        </p>
        <p>
          L'estimation RSS combine les contributions indépendantes de VCC, R1 et R2 :
          <code>RSS = √(cVCC² + cR1² + cR2²)</code>. C'est une estimation statistique, pas une
          garantie de borne : le pire cas reste la référence pour la fiabilité.
        </p>
        <p>
          La simulation Monte-Carlo (10 000 tirages à loi uniforme indépendante sur R1, R2 et VCC)
          complète l'analyse : intervalle 95 %, écart-type et part des tirages à ±1 % / ±2 % de la
          tension nominale. Le générateur étant à graine fixe, un même calcul donne toujours le
          même résultat ; ce n'est pas une garantie de conception.
        </p>
      </article>

      <article class="help-section">
        <h3>3 · Synthèse E-series</h3>
        <p>
          Pour atteindre une cible, le rapport idéal est <code>R1 / R2 = (VCC / Vout) − 1</code>.
          L'application teste les paires des séries normalisées CEI 60063 (E6, E12, E24, E48, E96)
          de 0,1 Ω à 10 MΩ, dans les bornes d'impédance demandées.
        </p>
        <p>
          Le tri « écart pire cas » prend en compte les tolérances séparées R1, R2 et VCC :
          il privilégie les paires dont la plage <code>[Vout min, Vout max]</code> reste la plus
          proche de la cible. Les paires proportionnelles identiques (1k/2k et 10k/20k) sont
          regroupées.
        </p>
        <p>
          Lecture des colonnes : <strong>Vout nominale</strong> (valeurs centrales, avec la plage
          pire cas), <strong>erreur nominale</strong> (+ au-dessus / − en dessous de la cible),
          <strong>écart pire cas</strong> (± dû aux tolérances), <strong>cible dans la plage</strong>
          (la cible reste atteinte même dans le pire cas). Le bouton « ? Comprendre » dans les
          résultats rappelle ces définitions.
        </p>
      </article>

      <article class="help-section">
        <h3>4 · Courants, puissances &amp; charge</h3>
        <p>
          Les puissances dissipées sont <code>P = R·I²</code> pour R1 et R2 (et la charge).
          Le calculateur compare chaque dissipation à la puissance nominale choisie : au-delà de
          100 %, la résistance est en surpuissance ; au-delà de 50 %, la marge est signalée comme
          faible.
        </p>
      </article>

      <article class="help-section">
        <h3>5 · Saisies acceptées</h3>
        <p>
          Les champs acceptent les notations d'ingénieur : <code>4k7</code> = 4,7 kΩ,
          <code>1M2</code> = 1,2 MΩ, <code>4R7</code> = 4,7 Ω, <code>R47</code> = 0,47 Ω,
          <code>10kΩ</code>, <code>470u</code> = 470 µΩ, <code>5V</code>, virgule ou point,
          notation scientifique <code>1e3</code>. Suffixes : p, n, µ/u, m, k/K, M, G, T.
        </p>
      </article>

      <article class="help-section">
        <h3>6 · Précision &amp; fiabilité</h3>
        <p>
          Tous les calculs du cœur sont effectués en fractions rationnelles exactes avec
          <code>BigInt</code> : aucune erreur binaire d'arrondi n'est introduite avant l'affichage.
          Le nombre de chiffres significatifs affichés se règle en haut de page.
        </p>
        <p>
          L'application fonctionne hors-ligne après installation (PWA) sur PC et mobile. Les
          préférences, l'historique et les calculs restent stockés localement ; le lien de partage
          encode l'état complet dans l'URL.
        </p>
      </article>
    </div>

    <div class="modal-foot">
      <button type="button" class="btn btn-primary btn-small" onclick={onclose}>J'ai compris</button>
    </div>
  </dialog>
</div>

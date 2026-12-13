// The drawing is a visual analogy for the workshop study. It runs no classifier.
const researchViews = {
  scene: {
    label: 'Whole image',
    alt: 'A whale’s tail rises above waves, with mountains and a low sun in the distance.',
    note: 'I see a whale. How much of that guess comes from the shape of the tail, and how much comes from the sea?'
  },
  object: {
    label: 'Whale only',
    alt: 'The flukes of the whale against a blank page.',
    note: 'The outline still gives the whale away. A clean cut keeps that distinctive shape and removes the competing edges of the waves.'
  },
  context: {
    label: 'Sea only',
    alt: 'The same waves, mountains and low sun with the whale removed.',
    note: 'Imagine the choices are a whale, a dog or an ice cream. The water gives you a clue even after the whale is gone.'
  }
};

function researchPrint() {
  // Fixed coordinates keep the two layers in register as the reader switches views.
  const waves = Array.from({length: 15}, (_, row) => {
    const y = 204 + row * 9;
    return Array.from({length: 12}, (_, column) => {
      const x = column * 61 - (row * 29 % 64);
      const n = (column * 7 + row * 11) % 17;
      const length = 22 + n * 2;
      return `<path d="M${x} ${y + n % 6}q11 -4 ${length / 2} -1t${length / 2} 0" stroke-width="${1 + n % 3 * .5}"/>`;
    }).join('');
  }).join('');
  return `<svg viewBox="0 0 640 334" role="img" aria-label="${researchViews.scene.alt}"
    xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <defs>
      <pattern id="rs-ridge" patternUnits="userSpaceOnUse" width="6" height="8">
        <path d="M-1 8 7 0M-1 2 1 0M5 8 7 6" stroke="var(--accent)" stroke-width="1.3"/>
      </pattern>
      <pattern id="rs-grain" patternUnits="userSpaceOnUse" width="7" height="7">
        <circle cx="1" cy="1" r=".65" fill="var(--ink)" opacity=".19"/>
      </pattern>
    </defs>
    <g class="rs-context">
      <circle cx="503" cy="87" r="43" fill="var(--annotation)" opacity=".88"/>
      <path d="M412 100h85m-9 10h107m-175 9h124m-118 6h156" stroke="var(--paper)" stroke-width="2"/>
      <path d="M0 133 44 115 77 122 108 109 146 134 178 130 258 167 330 184 383 162 417 165 477 132 505 145 569 118 590 124 640 104V196H0Z"
        fill="var(--accent)" opacity=".12"/>
      <path d="M0 148 62 125 82 144 104 140 153 159 169 156 250 190 400 190 484 164 503 166 535 150 558 151 604 135 640 146V197H0Z"
        fill="url(#rs-ridge)" stroke="var(--accent)" stroke-width="2"/>
      <path d="M0 159 45 168 83 171 117 181 163 184 202 195H0ZM423 195 501 185 524 172 546 173 590 162 640 158V195Z" fill="var(--accent)"/>
      <path d="M0 196H640M5 201H137M520 201H633" stroke="var(--ink)" stroke-width="1.6"/>
      <path d="M0 196H640V334H0Z" fill="var(--accent)" opacity=".06"/>
      <g stroke="var(--accent)" opacity=".75">${waves}</g>
      <path d="M50 81q10 -3 18 4 6 -10 16 -11M90 51q7 0 12 6 6 -5 12 -4M42 60q7 -2 10 3 4 -6 10 -6" stroke="var(--ink)" stroke-width="2.2"/>
    </g>
    <g class="rs-object">
      <path fill="var(--accent)" stroke="var(--ink)" stroke-width="2.5"
        d="M284 251C291 203 283 173 244 157L218 145 202 142 191 135 176 134 155 122
           Q134 113 107 117Q138 87 172 85C213 75 259 94 301 102Q313 105 317 121
           Q320 102 340 96C377 80 410 47 448 44Q476 39 497 59Q475 59 452 83
           L436 99 423 105 411 118 400 120 394 129 380 134Q348 154 351 184Q351 212 369 248
           Q336 259 284 251Z"/>
      <path fill="var(--ink)" opacity=".42" d="M110 115Q154 94 192 101C237 106 275 128 304 127Q265 127 237 113C207 104 157 109 110 115ZM345 131Q367 118 403 84T493 58Q473 59 431 99L393 127 379 133Q344 156 352 191L365 248 334 251Q310 167 345 131Z"/>
      <g stroke="var(--paper)">
        <path d="M145 103Q175 88 211 97M157 110Q175 103 211 111T280 131M217 119Q258 127 277 142 297 154 307 187M210 130Q224 135 231 137M253 143Q296 159 299 203M325 131Q331 112 364 98T414 68M348 119Q378 105 405 81T462 54M386 108L431 74M303 210 303 231M318 166Q310 198 320 243M327 161Q318 190 334 234" opacity=".82" stroke-width="1.7"/>
        <path d="M230 108 268 117M166 119 192 123M286 146Q301 151 312 173M365 125 379 115M438 65 454 59M338 174Q330 202 348 235" opacity=".68" stroke-width="3"/>
      </g>
      <path d="M267 245q31 -6 45 3t66 -4M254 253q37 -5 61 0t70 -2" stroke="var(--paper)" stroke-width="4"/>
    </g>
    <rect width="640" height="334" fill="url(#rs-grain)"/>
  </svg>`;
}

function researchPage() {
  return `<section class="research narrow-page">
    <header class="rs-heading">
      <h1>Research</h1>
      <a class="text-link" href="https://iclr.cc/virtual/2022/9080" target="_blank" rel="noopener">ICLR 2022 · CSS Workshop talk ↗</a>
    </header>
    <article class="rs-study">
      <h2>Object Recognition With Help From Background</h2>
      <div class="rs-credit"><span>Raza Hashmi and Qiang Li</span>
        <a class="text-link" href="https://raw.githubusercontent.com/razahashmi/razahashmi.github.io/b743ca591091ce2d458b531a620984a417aa6b3e/files/objectrecognitionBackgroundICLR.pdf" target="_blank" rel="noopener">${icon('download')} Workshop slides · PDF, 16 MB</a>
      </div>
      <figure class="rs-figure" data-view="scene">
        <div class="rs-print">${researchPrint()}</div>
        <figcaption>
          <span class="eyebrow">Interactive illustration</span>
          <h3>Can you spot a whale without seeing it?</h3>
          <div class="rs-options" role="group" aria-label="Choose what to keep in the illustration">
            ${Object.entries(researchViews).map(([id, view]) => `<button type="button" data-layer="${id}" aria-pressed="${id === 'scene'}">${view.label}</button>`).join('')}
          </div>
          <p class="rs-note" aria-live="polite" aria-atomic="true">${researchViews.scene.note}</p>
        </figcaption>
      </figure>
      <div class="rs-evidence">
        <section>
          <h3>What we tested</h3>
          <p>We used Pixel-ImageNet masks to isolate foreground objects in a subset of about 14,300 ImageNet photographs. We trained classifiers on the original images and on the cutouts, keeping the training settings the same. We also tried blurring the background.</p>
        </section>
        <section>
          <h3>What we found</h3>
          <p>In one ImageNet comparison, we reported a <strong>3% improvement in accuracy</strong> with carefully cut-out objects. Blurring the scenery also helped in a separate test.</p>
          <p>So why can a classifier still guess from the background alone? Some details, like the sea around a whale, often go with a particular class. Other details can make the object harder to pick out.</p>
        </section>
      </div>
      <details class="rs-sources">
        <summary>Where the results come from</summary>
        <p>In the workshop slides, page 12 compares blurred and original backgrounds (Figure 3.3). Pages 19 and 20 show the foreground masks and the accuracy comparison (Figures 3.8 and 3.9). Page 23 shows why the sea can be a clue that a whale is present (Figure 3.12).</p>
        <p>The drawing above demonstrates that idea. It uses no model predictions.</p>
      </details>
    </article>
    <h2>Related reading</h2>
    <div class="research-row">${['adaptive','delivery','city','personas','valet'].map(id=>postRow(essayFor(id))).join('')}</div>
  </section>`;
}

function setupResearch() {
  const figure = document.querySelector('.rs-figure');
  if (!figure) return;
  const buttons = figure.querySelectorAll('button[data-layer]');
  for (const button of buttons) {
    button.onclick = () => {
      const layer = button.dataset.layer;
      figure.dataset.view = layer;
      for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
      figure.querySelector('svg').setAttribute('aria-label', researchViews[layer].alt);
      figure.querySelector('.rs-note').textContent = researchViews[layer].note;
    };
  }
}

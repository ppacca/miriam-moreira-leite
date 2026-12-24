# Miriam Lifchitz Moreira Leite (1926–2013)

Bilingual archival monograph and bibliography website honoring the life and works of Brazilian historian, sociologist, writer, and visual anthropology pioneer **Miriam Lifchitz Moreira Leite**.

*Site bilíngue (PT / EN) dedicado à memória, trajetória intelectual e bibliografia de Miriam Lifchitz Moreira Leite.*

---

## Features / Recursos

- **Bilingual (PT-BR / EN):** Instant language switcher with URL parameter support (`?lang=pt` / `?lang=en`) and `localStorage` persistence.
- **Archival Editorial Design:** Warm paper palette, museum-monograph typography (`Cormorant Garamond` & `Newsreader`), photographic registration marks, and a clean printable bibliography stylesheet.
- **Interactive Bibliography Catalog:** 64 cataloged works cross-checked against her official CNPq Lattes CV (`5181395079788133`) and post-2004 archives — 11 books/critical editions, 48 journal articles, chapters, prefaces & press essays, and 5 documentary films, interviews & tributes — with:
  - Category tabs, research-pillar filters (including *Theater & Stage Memory*), chronological/featured sorting, and live full-text search
  - Card view (with real archival book covers, stage photography & documentary stills alongside typographic monograph plates) and Archival Index Table view
  - Deep-linkable archival record modal (`#obra/<id>`) with one-click **ABNT** and **APA** citation copying
- **Theater Career & Archival Visuals:** Dedicated bilingual section documenting her 1944–1948 stage career with USP’s **Grupo Universitário de Teatro (GUT)** under Décio de Almeida Prado (including H. Ballot’s 1948 stage photograph from *O Baile dos Ladrões*), portraits and photo plates from LISA-USP’s *Caminhos da Memória*, *Maria Lacerda de Moura — Trajetória de uma Rebelde* (co-directed by Miriam), ComCiência, and original book covers (*Retratos de Família*, *Outra Face do Feminismo*, *A Condição Feminina no Rio de Janeiro*, *Livros de Viagem*, *Roteiros Inconscientes*, *A Mulher no Rio de Janeiro no Século XIX*, and *Os Diários de Langsdorff*).
- **Zero-dependency static site:** Pure HTML, CSS, and vanilla ES Modules — built to last decades on GitHub Pages with no build step or dependency rot.

---

## Publishing on GitHub Pages

1. Push this repository to `main` on GitHub (`ppacca/miriam-moreira-leite`).
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions** (the workflow in `.github/workflows/pages.yml` deploys automatically on every push to `main`).
4. Your site will be live at `https://ppacca.github.io/miriam-moreira-leite/`.

---

## Adding Family Photos, Book Covers, or New Works

### Add a book cover scan or family photograph
1. Create an `assets/images/` folder and place your image there (e.g., `assets/images/retratos-de-familia.jpg`).
2. In [`data/works.js`](data/works.js), add a `coverImage` property to that work's entry:
   ```js
   coverImage: 'assets/images/retratos-de-familia.jpg',
   ```

### Add a new bibliography entry
Open [`data/works.js`](data/works.js) and append a new object following the existing entries (with `titlePt`, `titleEn`, `publisher`, `year`, `summaryPt`, `summaryEn`, `citationAbnt`, `citationApa`).

### Edit biographical text or timeline milestones
All Portuguese and English narrative copy lives in [`data/content.js`](data/content.js).

---

## Running Locally

Because the site uses native ES Modules (`<script type="module">`), serve it with any local static server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

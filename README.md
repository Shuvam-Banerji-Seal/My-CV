# Shuvam Banerji Seal – CV Repository

BS-MS Dual Degree student (Chemistry Major, Computer Science Minor) at IISER Kolkata.

- Email: [sbs22ms076@iiserkol.ac.in](mailto:sbs22ms076@iiserkol.ac.in)
- GitHub: [github.com/Shuvam-Banerji-Seal](https://github.com/Shuvam-Banerji-Seal)
- LinkedIn: [linkedin.com/in/mastersbs](https://www.linkedin.com/in/mastersbs)
- Website: [shuvam-banerji-seal.github.io](https://shuvam-banerji-seal.github.io)
- ORCID: [0009-0000-0714-569X](https://orcid.org/0009-0000-0714-569X)
- Hugging Face: [huggingface.co/ShuvBan](https://huggingface.co/ShuvBan)

## The three CVs

| File | Length | Use it for |
|---|---|---|
| `Shuvam_Banerji_Seal_CV_2page.pdf` | 2 pages | Jobs, residencies, scholarships |
| `Shuvam_Banerji_Seal_CV_3page.pdf` | 3 pages | PhD applications and academic contacts |
| `Shuvam_Banerji_Seal_CV.pdf` | 4 pages | The complete record |

All three are built from one file, so they cannot disagree:

- **`cv-content.tex`** holds every entry, written once. The number in brackets is the
  shortest CV an entry appears in: `[2]`, `[3]` or `[9]` (full only). `\more{...}` adds
  detail in the full CV only, `\more[3]{...}` in the three-page one as well.
- **`cv.sty`** is the design: the grid, the type (Newsreader and Hanken Grotesk, as on the
  website, bundled in `fonts/` under the SIL Open Font License) and the colours.
- The three `.tex` files only choose the length.

`Shuvam_Banerji_Seal_OnePager.tex` is a one-page summary in the previous design. It is not
built from `cv-content.tex`, so check its facts before sending it.

## Latest profile highlights (2026)

- **Master's thesis (ongoing), two projects:**
  - Gray-code / Karnaugh-map structure of nucleic-acid and protein sequences,
    with every theorem machine-checked in **Lean 4** (Mathlib).
  - A sparse **Mixture-of-Experts transformer** for RNA structure prediction.
- **Publications:**
  - ECIR 2026 – *AgriIR: A Scalable Framework for Domain-Specific Knowledge Retrieval*
    ([DOI](https://doi.org/10.1007/978-3-032-21324-2_37), [arXiv:2604.16353](https://arxiv.org/abs/2604.16353))
  - FIRE 2026 (presented) – *Overview of the SYCOLEX Track at FIRE 2026*
  - FIRE 2026 (presented) – *Cross Once, Verify Everything*, with Avishek Anand and Mandeep Rathee
  - FIRE 2025 – *Hierarchical Opinion Classification using Large Language Models*
  - TREC 2024 – *IISERK@ToT 2024*
- **Open datasets** on Hugging Face:
  [TAREEKH](https://huggingface.co/datasets/ShuvBan/tareekh) (635,965 Indian news stories
  with evidence for their dates), [SycoLex](https://huggingface.co/datasets/ShuvBan/SycoLex) (1,954 legal cases,
  three jurisdictions) and
  [AgriIR_dataset](https://huggingface.co/datasets/ShuvBan/AgriIR_dataset) (15,247 entries).
- **Flagship software:**
  [Molecule3D / LAMMPS Web GUI](https://shuvam-banerji-seal.github.io/lammps-web-gui/)
  (runs LAMMPS scripts in the browser, checked against native LAMMPS on 2,700+ cases)
  and IISERKonnect (campus app, in testing with 2,000+ users).
- **Awards:** 1st Prize, **UIDAI Data Hackathon 2026** ([winners](https://event.data.gov.in/challenge/uidai-data-hackathon-2026/#tabs-winner_detail),
  out of 5,000+ submitting teams) · Capital One Launchpad Top 14 of 5,073.
- **Entrepreneurship:** co-founder of **iFiNN** (AI-fintech) and
  **UnderWater AI** (deeptech), both funded under MeitY Startup Hub GENESIS.
- **Leadership:** President of Slashdot, IISER Kolkata's programming and design
  club, elected with a 99% approval vote.

## Build

```bash
make                 # all three PDFs, with LuaLaTeX
make view            # build, then open the full CV
```

On Overleaf, set the compiler to LuaLaTeX. After adding an entry, check that the page
counts are still 2, 3 and 4.

## Logo

`assets/logo/` holds the SBS mark. The initials are element symbols: S–B–S is the
sulfur–boron–sulfur edge of a six-membered ring, boron's third bond makes the ring a
magnifying glass, and its double bond is the glint on the lens.

| File | Use it on |
|---|---|
| `sbs-mark.svg`, `.pdf`, `-1024.png` | Light backgrounds, documents |
| `sbs-mark-dark.svg` | Dark backgrounds |
| `sbs-mark-mono.svg` | One-colour printing |
| `sbs-badge.svg`, `-512.png` | Avatars, email signatures |
| `sbs-icon.svg` | 32 pixels and below, such as a favicon |

`make logo` redraws them all from `make_logo.py`.

## Interactive CV

[`cv-explorer/`](cv-explorer/) turns the same CV into a small Three.js game:
drive a nanocar across a C60 molecule and find a beacon for every entry. The
codex and a plain-text view keep the whole CV readable without playing.

Live at <https://shuvam-banerji-seal.github.io/My-CV/>, deployed by GitHub
Actions on every push to `main` that touches `cv-explorer/`.

```bash
cd cv-explorer && npm install && npm run dev
```

`cv-explorer/src/data/cvData.js` is derived from `cv-content.tex`. When the
CVs change, update it and run `npm test`.

## Notes

- Edit `cv-content.tex`, run `make`, then carry any changed fact into
  `cv-explorer/src/data/cvData.js`.
- Papers under review stay out of the two- and three-page CVs, and double-blind
  submissions are never named.
- Generated application assets (cover letters, personal statements) are ignored
  via `.gitignore`.

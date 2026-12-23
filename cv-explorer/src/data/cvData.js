/**
 * CV data for the 3D road.
 *
 * Everything here is derived from the LaTeX sources in the repository root.
 * Shuvam_Banerji_Seal_CV_3page.tex carries the latest editorial decisions
 * (what is listed and how it is worded); Shuvam_Banerji_Seal_CV.tex, the full
 * master, fills in extra detail. Where the two disagree, the 3-page CV wins.
 * The road renders `milestones` in `sortKey` order, so the walk down the road
 * *is* the chronology.
 *
 * If the .tex files change, update this file and run `npm test`.
 */

export const profile = {
  name: 'Shuvam Banerji Seal',
  tagline: 'Computational Chemist · AI/ML & Information Retrieval Researcher · DeepTech & AI-Fintech Co-Founder',
  degree: 'BS-MS Dual Degree, Fifth Year (Chemistry Major, Computer Science Minor)',
  institution: 'IISER Kolkata',
  interests: [
    'Electronic structure and molecular simulation (DFT, MD, structure search)',
    'Machine learning for the physical and life sciences, notably RNA structure prediction',
    'Information retrieval and RAG',
    'LLM evaluation and AI safety (sycophancy, LLM-as-a-Judge)',
    'Machine-checked mathematics in Lean 4',
    'Information-theoretic structure of biological sequences'
  ],
  links: [
    { label: 'Email', url: 'mailto:sbs22ms076@iiserkol.ac.in' },
    { label: 'GitHub', url: 'https://github.com/Shuvam-Banerji-Seal' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/mastersbs' },
    { label: 'Portfolio', url: 'https://shuvam-banerji-seal.github.io' },
    { label: 'ORCID', url: 'https://orcid.org/0009-0000-0714-569X' },
    { label: 'Hugging Face', url: 'https://huggingface.co/ShuvBan' }
  ]
};

/**
 * Marker kinds. `color` drives the pillar glow, the timeline dot and the
 * detail-panel accent, so the same colour always means the same kind of thing.
 */
export const KINDS = {
  education: { label: 'Education', color: '#7dd3fc' },
  award: { label: 'Award', color: '#fb923c' },
  hackathon: { label: 'Hackathon', color: '#f472b6' },
  publication: { label: 'Publication', color: '#fbbf24' },
  dataset: { label: 'Open Dataset', color: '#34d399' },
  research: { label: 'Research', color: '#a78bfa' },
  project: { label: 'Project', color: '#60a5fa' },
  startup: { label: 'Startup', color: '#f87171' },
  talk: { label: 'Talk / Jury', color: '#22d3ee' },
  leadership: { label: 'Leadership', color: '#c084fc' },
  teaching: { label: 'Teaching', color: '#4ade80' },
  work: { label: 'Work', color: '#94a3b8' }
};

/**
 * One entry per station along the road.
 *
 *  id       stable slug (used by tests and by the deep-link hash)
 *  sortKey  year + fraction; the only thing that decides road order
 *  when     human-readable date shown on the marker
 *  kind     key of KINDS
 *  title    marker headline
 *  org      one-line affiliation / venue
 *  summary  one or two sentences shown in the panel
 *  bullets  optional detail lines
 *  tags     optional keyword chips
 *  links    optional [{ label, url }]
 */
export const milestones = [
  {
    id: 'tutor-start',
    sortKey: 2018,
    when: '2018 – Present',
    kind: 'work',
    title: 'Private Educator & Technical Trainer',
    org: 'Advanced Computing & Basic Sciences Instruction (self-employed), Kolkata',
    summary:
      'Developing and teaching courses in computer science, physics, chemistry and English for high-school students on the ICSE, CBSE and West Bengal Board syllabi.',
    bullets: ['Mentored 50+ students for board and competitive examinations.']
  },
  {
    id: 'school-new-horizon',
    sortKey: 2019,
    when: '2019',
    kind: 'education',
    title: 'The New Horizon High School',
    org: 'Secondary schooling (WBBSE), English medium',
    summary: 'Secondary level schooling in the English medium under WBBSE, finishing at 83.75%.',
    tags: ['WBBSE', '83.75%']
  },
  {
    id: 'young-scientist-speaker',
    sortKey: 2019.1,
    when: '2019',
    kind: 'award',
    title: 'Best Young Scientist Speaker on Nanotechnology',
    org: 'World Science Conference, Jadavpur University',
    summary: 'Awarded for a conference presentation on nanotechnology.'
  },
  {
    id: 'school-jodhpur-park',
    sortKey: 2019.2,
    when: '2019 – 2021',
    kind: 'education',
    title: "Jodhpur Park Boys' High School",
    org: 'Higher Secondary (WBCHSE)',
    summary:
      'Higher secondary education in Physics, Mathematics, Chemistry and Computer Science, finishing at 83%.',
    tags: ['WBCHSE', '83%']
  },
  {
    id: 'mindscapes',
    sortKey: 2020.1,
    when: '2020',
    kind: 'work',
    title: 'Published Author – MindScapes',
    org: 'Creative anthology, ISBN 978-9389923209, Kolkata',
    summary: 'A published creative anthology on metaphorical and philosophical themes.',
    bullets: ['Conducted workshops on technical and creative writing.']
  },
  {
    id: 'covid-relief',
    sortKey: 2020.5,
    when: '2020 – Present',
    kind: 'leadership',
    title: 'COVID-19 Relief Coordinator & Ek-Pehal Mentor',
    org: 'Social impact and community service',
    summary:
      'Coordinated COVID-19 relief work in 2020–21; now mentoring students under the Ek-Pehal education initiative.'
  },
  {
    id: 'calcutta-university',
    sortKey: 2021.1,
    when: '2021 – 2022',
    kind: 'education',
    title: 'University of Calcutta',
    org: 'B.Sc. Honours in Physics (first year only)',
    summary:
      'One year of B.Sc. Honours in Physics, before starting the BS-MS dual degree at IISER Kolkata in 2022.',
    tags: ['CGPA 8.308/10']
  },
  {
    id: 'technical-consultant',
    sortKey: 2021.5,
    when: '2021 – Present',
    kind: 'work',
    title: 'Technical Consultant',
    org: 'Self-employed, Kolkata',
    summary:
      'Designing and implementing high-performance computing solutions, with system optimisation, BIOS/UEFI configuration and OS installation.',
    bullets: ['50+ custom builds completed.']
  },
  {
    id: 'entrance-exams',
    sortKey: 2022.1,
    when: '2022',
    kind: 'award',
    title: 'JEE Main and Advanced, IAT and WBJEE',
    org: 'National entrance examinations',
    summary: 'Placed in the top 0.1%, 0.06% and 0.05% of candidates respectively.',
    tags: ['JEE top 0.1%', 'IAT top 0.06%', 'WBJEE top 0.05%']
  },
  {
    id: 'iiser-kolkata',
    sortKey: 2022.2,
    when: '2022 – 2027 (expected)',
    kind: 'education',
    title: 'IISER Kolkata – BS-MS Dual Degree',
    org: 'Chemistry Major with Computer Science Minor',
    summary:
      'The BS-MS dual degree at the Indian Institute of Science Education and Research Kolkata, now in its fifth year: where the computational chemistry and the AI/ML strands of this CV converge.',
    tags: ['CGPA 8.1/10']
  },
  {
    id: 'reliance-scholar',
    sortKey: 2023.1,
    when: '2023',
    kind: 'award',
    title: 'Reliance Foundation Undergraduate Scholar',
    org: 'Reliance Foundation',
    summary: 'Top 5,000 nationally in the RF-UG aptitude test.'
  },
  {
    id: 'naest',
    sortKey: 2023.4,
    when: '2023',
    kind: 'award',
    title: 'NAEST – Zonal Runner-up',
    org: 'IIT Kanpur and Shiksha Sopan',
    summary:
      'National Anveshika Experimental Skill Test: experimental setups built from household items.',
    links: [
      {
        label: 'Sample experiments',
        url: 'https://github.com/Shuvam-Banerji-Seal/NAEST_Sample_Experiments'
      }
    ]
  },
  {
    id: 'anicon-event-lead',
    sortKey: 2023.6,
    when: '2023 – 2025',
    kind: 'leadership',
    title: 'Event Lead, Anicon 3.0 and 2.0',
    org: 'IISER Kolkata',
    summary: 'Led two editions of the sci-fi convention with 500+ participants.',
    tags: ['500+ participants']
  },
  {
    id: 'statuscode0',
    sortKey: 2023.8,
    when: '2023',
    kind: 'hackathon',
    title: 'StatusCode0 – 1st Rank, MATLAB Track',
    org: 'IIIT Kalyani',
    summary: 'A domestic-waste type data analysis tool for a proposed start-up solution.',
    links: [{ label: 'Project', url: 'https://devfolio.co/projects/cycleit-a26a' }]
  },
  {
    id: 'trec-tot',
    sortKey: 2024.1,
    when: '2024',
    kind: 'publication',
    title: 'IISERK@ToT 2024: Query Reformulation and Layered Retrieval for Tip-of-the-Tongue Items',
    org: 'TREC 2024 Proceedings',
    summary:
      'Known-item retrieval for searchers who cannot recall exact identifiers, in the TREC Tip-of-the-Tongue track: four-step query reformulation with two-layer retrieval (tuned BM25 plus LLM query enhancement).',
    bullets: [
      'Authors: S. Adhikary*, S. Banerji Seal*, S. Sar, D. Roy (*equal contribution).',
      'The two-layer approach performed best, with Recall@1000 of 0.8067 and improved NDCG.',
      'Guided by Dr. Dwaipayan Roy: layered BM25 in Lucene (Java) with dynamic search-domain contraction, plus LLM query expansion via multi-shot and chain-of-thought prompting; on par with modified DPR.'
    ],
    tags: ['BM25', 'Lucene', 'Information Retrieval'],
    links: [
      { label: 'Paper', url: 'https://trec.nist.gov/pubs/trec33/papers/IISER-K.tot.pdf' }
    ]
  },
  {
    id: 'mimansa',
    sortKey: 2024.2,
    when: '2024',
    kind: 'award',
    title: 'Mimansa – Zonal Topper',
    org: 'IISER Pune',
    summary: 'Zonal topper in mathematics.'
  },
  {
    id: 'supramolecular-discussions',
    sortKey: 2024.3,
    when: '2024',
    kind: 'leadership',
    title: 'Organiser, Supramolecular Discussions 2024',
    org: 'IISER Kolkata',
    summary: 'Organised the Supramolecular Discussions 2024 academic event.',
    bullets: ['Also organised GIAN courses on soft oxometalates and X-ray crystallography.']
  },
  {
    id: 'sih-2024',
    sortKey: 2024.4,
    when: '2024',
    kind: 'hackathon',
    title: 'Smart India Hackathon – Participant',
    org: 'Proposals: court-case retrieval (RAG) and air-quality mapping',
    summary:
      'Proposals on commercial-courts case retrieval with retrieval-augmented generation, and on deep-learning air-quality mapping.'
  },
  {
    id: 'statuscode1',
    sortKey: 2024.6,
    when: '2024',
    kind: 'hackathon',
    title: 'StatusCode1 – 1st Rank, GIAN Track',
    org: 'IIIT Kalyani',
    summary:
      "An AI-based natural-language search engine for GIAN's database of abandoned US patents, so users need no patent jargon.",
    bullets: [
      'Nomic embeddings of patent abstracts, ranked by similarity.',
      'Built the web scraper that collected the patent data (Selenium, BeautifulSoup).'
    ],
    links: [
      {
        label: 'GitHub',
        url: 'https://github.com/Shuvam-Banerji-Seal/LLM-based-Searcher-for-GIAN-s-Abandoned-US-Patents'
      },
      { label: 'GIAN patents', url: 'https://gian.org/abandoned-us-patents/' },
      {
        label: 'Project',
        url: 'https://devfolio.co/projects/offline-document-based-form-filling-and-qnagenai-8ed6'
      }
    ]
  },
  {
    id: 'freelance-web',
    sortKey: 2024.9,
    when: '2024 – 2025',
    kind: 'work',
    title: 'Freelance Web Developer & Designer',
    org: 'ChemActiva Innovations · Anicon 3.0 · EFAML Lab',
    summary:
      'Websites for a nanocellulose DeepTech startup, the Anicon 3.0 convention and the EFAML laboratory at IISER Kolkata.',
    bullets: [
      'ChemActiva Innovations Pvt. Ltd. (nanocellulose DeepTech startup; DST-NIDHI PRAYAS and HDFC Parivartan grantee): designed and built the public website end to end, from information architecture and responsive layout to product and technology pages and deployment.',
      "Anicon 3.0 (Inquivesta XI, IISER Kolkata): led the event's web development.",
      "EFAML laboratory, IISER Kolkata (2025): designed the lab's information page."
    ],
    links: [
      { label: 'ChemActiva', url: 'https://chemactiva.com/' },
      { label: 'Anicon 3.0', url: 'https://anicon3.github.io/' },
      { label: 'EFAML', url: 'https://github.com/Shuvam-Banerji-Seal/EFAML_WEB' }
    ]
  },
  {
    id: 'c60-solvation',
    sortKey: 2025.2,
    when: '2025',
    kind: 'project',
    title: 'Solvation of C₆₀ in Water',
    org: 'CH4114 project, IISER Kolkata',
    summary:
      'LAMMPS molecular dynamics of C₆₀ solvation with AIREBO potentials, feeding a surrogate machine-learning model for system properties.',
    bullets: [
      'Automated structural feature extraction: radial distribution functions and coordination numbers.',
      'Surrogate pipeline (Gaussian process regression, neural networks, XGBoost) predicting system properties at unsampled parameter values.'
    ],
    tags: ['LAMMPS', 'AIREBO', 'Molecular Dynamics'],
    links: [
      {
        label: 'GitHub',
        url: 'https://github.com/Shuvam-Banerji-Seal/Solvent-Structure-around-NanoParticles'
      }
    ]
  },
  {
    id: 'histoxai',
    sortKey: 2025.4,
    when: 'May – July 2025',
    kind: 'work',
    title: 'Research Intern, HistoXai',
    org: 'Astroloop Technologies Pvt. Ltd., Bangalore',
    summary:
      'Compared 30+ open-source digital-histopathology slide quality-assessment frameworks: architectures, datasets, performance metrics and limitations, for future model integration.',
    bullets: [
      'Frameworks included HistoQC, PathProfiler, GrandQC, HistoROI and FASTPathology.',
      'Tech: Python, OpenCV, PyTorch, scikit-learn, Pandas.'
    ],
    tags: ['Digital Pathology', 'PyTorch']
  },
  {
    id: 'hybrid-rag',
    sortKey: 2025.5,
    when: 'July 2025',
    kind: 'research',
    title: 'Hybrid RAG for Verifiable Answer Synthesis',
    org: 'Guided by Dr. Dwaipayan Roy, Dept. of Computation and Data-Science, IISER Kolkata',
    summary:
      'A retrieval-augmented generation pipeline over IISER Kolkata intranet documents that answers with verifiable inline citations.',
    bullets: [
      'Automated Selenium crawling, OCR with PyMuPDF and EasyOCR, and metadata-aware chunking.',
      'Qwen3-4B embeddings in FAISS; dense plus BM25 retrieval fused by Reciprocal Rank Fusion.',
      'Hypothetical-answer query refinement, served through a Streamlit interface.'
    ],
    tags: ['RAG', 'FAISS', 'Reciprocal Rank Fusion'],
    links: [{ label: 'Dr. Dwaipayan Roy', url: 'https://dwaipayanroy.github.io/' }]
  },
  {
    id: 'la-martiniere-judge',
    sortKey: 2025.55,
    when: 'July 2025',
    kind: 'talk',
    title: 'Domain Judge, Computer Science Events',
    org: 'La Martiniere for Boys Annual Science Fest, Kolkata',
    summary:
      'External judge for the Computer Science events: project demonstrations, live coding and problem-solving rounds.'
  },
  {
    id: 'local-llm-talk',
    sortKey: 2025.6,
    when: 'August 2025',
    kind: 'talk',
    title: 'Technical Talk – Running and Optimising Local LLMs',
    org: 'Slashdot, IISER Kolkata',
    summary:
      'A hands-on session on hardware setups, quantisation, embedding pipelines, vector databases and optimisation for local LLM deployment.'
  },
  {
    id: 'sustainability-talk',
    sortKey: 2025.62,
    when: 'August 2025',
    kind: 'talk',
    title: 'Talk – Sustainability, AI and Emerging Technologies',
    org: 'Valence Chemistry Club, IISER Kolkata',
    summary:
      'An interdisciplinary talk bridging sustainability science with AI-driven modelling, retrieval systems and computational chemistry tools.'
  },
  {
    id: 'slashdot-president',
    sortKey: 2025.65,
    when: 'August 2025 – Present',
    kind: 'leadership',
    title: 'President, Slashdot, the Programming and Design Club',
    org: 'IISER Kolkata',
    summary:
      'Elected to lead the official programming and design club of IISER Kolkata with a 99% approval vote.',
    bullets: [
      "Directing the club's technical programme: workshops, hackathons, machine-learning and local-LLM sessions, and the club's open-source and web presence."
    ],
    tags: ['99% approval vote'],
    links: [{ label: 'Club site', url: 'https://slashdot-iiserk.github.io/' }]
  },
  {
    id: 'valence-office-bearer',
    sortKey: 2025.66,
    when: 'August 2025 – Present',
    kind: 'leadership',
    title: 'Office Bearer, Valence Chemistry Club',
    org: 'IISER Kolkata',
    summary: 'Office bearer of the Valence Chemistry Club at IISER Kolkata.'
  },
  {
    id: 'capital-one',
    sortKey: 2025.7,
    when: '2025',
    kind: 'hackathon',
    title: 'Capital One Launchpad – Top 14 of 5,073 Teams',
    org: 'Capital One India',
    summary:
      'IndicAgri: an agentic, multi-modal RAG advisor for Indian agriculture in 20+ Indian languages, with cited, hyper-localised answers.',
    bullets: [
      'Built with RAG, LangChain and open-source LLMs (Gemma, DeepSeek).',
      'Engineered an autonomous curation pipeline for a 15k+ document Indian-agriculture corpus.'
    ],
    tags: ['RAG', 'LangChain', 'Team Fibonacci'],
    links: [
      { label: 'Finalists', url: 'https://capitalone.hackerearth.com/' }
    ]
  },
  {
    id: 'startups',
    sortKey: 2025.75,
    when: '2025 – Present',
    kind: 'startup',
    title: 'Co-Founder – iFiNN and UnderWater AI',
    org: 'Funded by MeitY Startup Hub (GENESIS), incubated at the RISE Foundation, IISER Kolkata',
    summary:
      'Two funded ventures: iFiNN, an AI-fintech startup delivering ML-driven trading alerts, and UnderWater AI, a DeepTech startup for underwater image enhancement.',
    bullets: [
      'iFiNN (Co-Founder & Lead Developer): a platform with a simple UI/UX that delivers ML-driven trading alerts across stocks, crypto and mutual funds.',
      'UnderWater AI (Co-Founder & CTO): deep neural networks and early-fusion learning for underwater image enhancement and marine species identification, aimed at researchers and marine-industry applications.',
      'Both funded; DPIIT registration in progress; products shipping by 2027.'
    ],
    tags: ['MeitY GENESIS', 'DeepTech', 'Fintech'],
    links: [
      { label: 'iFiNN', url: 'https://synapse-iiserk.github.io/' },
      { label: 'UnderWater AI', url: 'https://underwater-ai.github.io/' }
    ]
  },
  {
    id: 'chemenigma',
    sortKey: 2025.8,
    when: '2025',
    kind: 'award',
    title: 'ChemEnigma – 1st Rank',
    org: 'IISc Bangalore',
    summary: 'Won a 72-hour chemistry contest spanning theory, experiment and presentation.'
  },
  {
    id: 'bengal-chem-quiz',
    sortKey: 2025.82,
    when: '2025',
    kind: 'award',
    title: 'All Bengal Chemistry Quiz – Second Runner-up',
    org: 'Presidency University',
    summary: 'Second runner-up in the All Bengal Chemistry Quiz.'
  },
  {
    id: 'qiskit-fallfest',
    sortKey: 2025.85,
    when: 'October 2025',
    kind: 'leadership',
    title: 'Organiser, Qiskit Fallfest 2025',
    org: 'Sponsored by IBM Quantum',
    summary:
      'Organised the local chapter of Qiskit Fallfest, one of 150 institutes selected globally and sponsored by IBM Quantum, with hands-on workshops on the Qiskit SDK and quantum computing fundamentals.'
  },
  {
    id: 'fire-2025',
    sortKey: 2025.9,
    when: '2025',
    kind: 'publication',
    title: 'Hierarchical Opinion Classification using Large Language Models',
    org: 'FIRE 2025 Working Notes (CEUR-WS)',
    summary:
      'Parameter-efficient fine-tuning of Gemma-1B, updating only the final transformer block, normalisation and output layers, with a custom two-layer classification head and class-weighted cross-entropy against class imbalance.',
    bullets: [
      'Authors: S. Banerji Seal, A. Mishra, U. Ghosh.',
      'Recast the three-level opinion hierarchy as an 8-class flat scheme.',
      'Compared selective fine-tuning with instruction-tuning under compute constraints.'
    ],
    tags: ['Gemma', 'PEFT', 'Classification'],
    links: [{ label: 'Paper', url: 'https://ceur-ws.org/Vol-4173/T10-3.pdf' }]
  },
  {
    id: 'open-curricula',
    sortKey: 2025.95,
    when: '2025 – 2026',
    kind: 'teaching',
    title: 'Open Curricula – C, Python and Shaders',
    org: 'Open-source teaching resources',
    summary:
      'Three open courses: a 20-module C curriculum, a Python course for beginners, and a GPU shader series with an interactive WebGL editor.',
    bullets: [
      'C (2025): 20 modules from fundamentals to network programming, machine learning and GUI development with GTK4.',
      'Python (2025): core concepts through to local LLM deployment, with interactive notebooks, real-world projects and database integration.',
      'Shaders (2026): 11 progressive lessons on OpenGL and GLSL, the graphics pipeline, an introduction to Vulkan and audio-reactive shaders, with 15+ worked shaders and C/C++ host implementations.'
    ],
    links: [
      { label: 'C course', url: 'https://github.com/Shuvam-Banerji-Seal/C-Programming-for-Beginners' },
      { label: 'Python course', url: 'https://github.com/Shuvam-Banerji-Seal/Python-Course-for-Beginners' },
      { label: 'Shaders', url: 'https://github.com/Shuvam-Banerji-Seal/shaders-for-beginners' },
      { label: 'Shaders site', url: 'https://shuvam-banerji-seal.github.io/shaders-for-beginners/' }
    ]
  },
  {
    id: 'animemate',
    sortKey: 2025.97,
    when: '2025 – 2026',
    kind: 'project',
    title: 'AnimeMate',
    org: 'Android app (Kotlin)',
    summary:
      'A swipe-based recommender for anime, manga and light novels on the MyAnimeList API, with a Twitter/X-inspired recommendation engine.',
    tags: ['Kotlin', 'Android', 'MyAnimeList API'],
    links: [
      { label: 'GitHub', url: 'https://github.com/Shuvam-Banerji-Seal/AnimeMate' },
      { label: 'Site', url: 'https://shuvam-banerji-seal.github.io/AnimeMate/' }
    ]
  },
  {
    id: 'uidai-hackathon',
    sortKey: 2026.05,
    when: 'January – May 2026',
    kind: 'hackathon',
    title: 'UIDAI Data Hackathon 2026 – 1st Prize',
    org: 'UIDAI, NIC and MeitY',
    summary:
      'Won the national Aadhaar data hackathon among 5,000+ submissions from nearly 15,000 registered teams.',
    bullets: [
      '30 projects shortlisted and 15 finalist teams assessed by the jury.',
      'Team drawn from IISER Kolkata and the Institute of Engineering and Management (IEM), Kolkata.',
      'Analysed Aadhaar enrolment and biometric-update patterns across regions, states and demographic groups, with predictive indicators and service-delivery recommendations.'
    ],
    tags: ['1st Prize', 'UIDAI · NIC · MeitY'],
    links: [
      { label: 'Winners', url: 'https://event.data.gov.in/challenge/uidai-data-hackathon-2026/#tabs-winner_detail' },
      { label: 'PIB', url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2259168' },
      {
        label: 'Akashvani News',
        url: 'https://newsonair.gov.in/uidai-data-hackathon-2026-showcases-innovative-student-led-governance-solutions/'
      },
      {
        label: 'The Tribune',
        url: 'https://www.tribuneindia.com/news/business/uidai-data-hackathon-2026-highlights-student-led-digital-identity-innovations/'
      }
    ]
  },
  {
    id: 'ecir-agriir',
    sortKey: 2026.1,
    when: 'ECIR 2026',
    kind: 'publication',
    title: 'AgriIR: A Scalable Framework for Domain-Specific Knowledge Retrieval',
    org: 'ECIR 2026, IR for Good track',
    summary:
      'A configurable six-stage RAG framework with deterministic citations, for agricultural knowledge access in developing regions.',
    bullets: [
      'Authors: S. Banerji Seal, A. Poddar, A. Mishra, D. Roy.',
      'Dense retrieval over a FAISS index combined with filtered web search, domain-specific agents and Ollama-served open-weight LLMs.',
      'With an open 27B model, rated statistically level with ChatGPT-4o by 30 human annotators over 191 queries; 73% of its citations judged perfect.',
      'Released with a 15,247-entry open dataset.'
    ],
    tags: ['RAG', 'ECIR 2026', 'IR for Good'],
    links: [
      { label: 'DOI', url: 'https://doi.org/10.1007/978-3-032-21324-2_37' },
      { label: 'arXiv', url: 'https://arxiv.org/abs/2604.16353' },
      { label: 'Code', url: 'https://github.com/Shuvam-Banerji-Seal/AgriIR' }
    ]
  },
  {
    id: 'ch5103-term-paper',
    sortKey: 2026.15,
    when: '2026',
    kind: 'research',
    title: 'CH5103 Term Paper',
    org: 'Verification of a WIREs review of uncommon electronic configurations',
    summary:
      'Checked a WIREs review of uncommon electronic configurations derivation by derivation, and found a sign error and a citation error.',
    bullets: [
      '18 sections of derivations checked with PySCF, SymPy and exact diagonalisation.',
      'Identities proved in Lean 4.',
      'Presented as a 134-frame deck and a nearly three-hour narrated video.'
    ],
    tags: ['PySCF', 'SymPy', 'Lean 4', 'Electronic Structure'],
    links: [
      { label: 'GitHub', url: 'https://github.com/Shuvam-Banerji-Seal/CH5103_Term_Paper' },
      { label: 'Site', url: 'https://shuvam-banerji-seal.github.io/CH5103_Term_Paper/' }
    ]
  },
  {
    id: 'drone-video-3d',
    sortKey: 2026.25,
    when: '2026',
    kind: 'project',
    title: 'Drone Video to 3D Model',
    org: 'Smart India Hackathon problem 26158 (NTRO)',
    summary:
      'Turns one video into a georeferenced textured mesh and point cloud on a single GPU.',
    bullets: [
      'Pipeline: RAFT-flow structure from motion, Depth Anything V2 and TSDF.',
      'Exports OBJ, PLY, LAS, GeoTIFF and glTF.'
    ],
    tags: ['SfM', 'Depth Anything V2', 'TSDF', '3D Reconstruction'],
    links: [{ label: 'GitHub', url: 'https://github.com/Shuvam-Banerji-Seal/SIH_2D-to-3D' }]
  },
  {
    id: 'agriir-dataset',
    sortKey: 2026.3,
    when: '2026',
    kind: 'dataset',
    title: 'AgriIR_dataset on Hugging Face',
    org: 'CC-BY-4.0 · released with the AgriIR paper (ECIR 2026)',
    summary:
      '15,247 curated Indian agricultural knowledge entries with quality scores and domain metadata (crops, soils, regions, farming practices).',
    tags: ['Hugging Face', 'CC-BY-4.0', '15,247 entries'],
    links: [
      { label: 'Dataset', url: 'https://huggingface.co/datasets/ShuvBan/AgriIR_dataset' },
      { label: 'arXiv', url: 'https://arxiv.org/abs/2604.16353' }
    ]
  },
  {
    id: 'opngx',
    sortKey: 2026.33,
    when: '2026',
    kind: 'project',
    title: 'opngx – High-Speed Camera Footage Extractor',
    org: 'C engine for Optronis high-speed-camera recordings',
    summary:
      "Extracts 50,000 frames in about 10 s, pixel-identical to the vendor's export.",
    bullets: [
      'Saturates all CPU cores with runtime SIMD dispatch.',
      'Sub-pixel tracking and optical-trap analysis (MSD, PSD, stiffness).',
      'Shipped as a command line, a desktop studio and a Python package for Linux and Windows.'
    ],
    tags: ['C', 'SIMD', 'Python'],
    links: [{ label: 'GitHub', url: 'https://github.com/Shuvam-Banerji-Seal/opngx' }]
  },
  {
    id: 'rtl8852bd-bt-dkms',
    sortKey: 2026.36,
    when: '2026',
    kind: 'project',
    title: 'rtl8852bd-bt-dkms',
    org: 'Linux Bluetooth driver patch (DKMS)',
    summary:
      'A patched Linux btrtl module, packaged with DKMS, that brings up Realtek RTL8852BD Bluetooth.',
    bullets: ['Shipped as an Arch package, with an RFC patch to mainline.'],
    tags: ['Linux Kernel', 'DKMS', 'Arch Linux'],
    links: [{ label: 'GitHub', url: 'https://github.com/Shuvam-Banerji-Seal/rtl8852bd-bt-dkms' }]
  },
  {
    id: 'sycolex-dataset',
    sortKey: 2026.45,
    when: '2026',
    kind: 'dataset',
    title: 'SycoLex on Hugging Face',
    org: 'CC-BY-4.0',
    summary:
      'An open benchmark for sycophancy in legal case reasoning across three jurisdictions.',
    bullets: [
      '1,954 legal cases: US Supreme Court (300), Indian Supreme Court (1,500), Indian Consumer Courts (154).',
      'Six sycophancy-inducing prompt variants, five LLM response sets, and LLM-as-a-Judge and human expert annotations.',
      'Tasks: text classification, text generation.'
    ],
    tags: ['AI Safety', 'Legal AI', 'Benchmark', 'CC-BY-4.0'],
    links: [{ label: 'Dataset', url: 'https://huggingface.co/datasets/ShuvBan/SycoLex' }]
  },
  {
    id: 'molecule3d',
    sortKey: 2026.5,
    when: '2025 – Present',
    kind: 'project',
    title: 'Molecule3D / LAMMPS Web GUI',
    org: 'LAMMPS in the browser · free for education and non-commercial research',
    summary:
      'Runs LAMMPS scripts in the browser on WebGPU or CPU threads, with nothing to install and nothing uploaded.',
    bullets: [
      'Checked against native LAMMPS on 2,700+ cases; covers 714 of its 868 example scripts.',
      'Script Builder: build an input script as a flowchart from 230 commands, or import an existing in.* file.',
      'Compiler Helper: LAMMPS build options turned into a ready-to-run build script.',
      'Structure Viewer: LAMMPS data and dump, XYZ, PDB and CIF, with playback, measurements, RDF and MSD analysis.',
      'Stack: TypeScript, React, Three.js, WebGL and WebGPU.'
    ],
    tags: ['LAMMPS', 'WebGPU', 'TypeScript', 'Three.js'],
    links: [
      { label: 'Live', url: 'https://shuvam-banerji-seal.github.io/lammps-web-gui/' },
      { label: 'GitHub', url: 'https://github.com/Shuvam-Banerji-Seal/lammps-web-gui' }
    ]
  },
  {
    id: 'fernholz-spt',
    sortKey: 2026.52,
    when: 'Ongoing',
    kind: 'project',
    title: 'Fernholz Stochastic Portfolio Theory Library',
    org: 'Open-source Python library',
    summary:
      'A Python library for Stochastic Portfolio Theory: diversity-weighted portfolios and relative arbitrage via stochastic calculus and continuous semimartingales.',
    tags: ['Stochastic Calculus', 'Portfolio Theory', 'Python'],
  },
  {
    id: 'iiserkonnect',
    sortKey: 2026.55,
    when: '2026 – Present',
    kind: 'project',
    title: 'IISERKonnect – Campus Super-App',
    org: 'Sole developer · in campus-wide testing with 2,000+ users at IISER Kolkata',
    summary:
      'One native Android (Kotlin, Jetpack Compose) and web application that unifies the IISER Kolkata intranet.',
    bullets: [
      'WeLearn courses, files, deadlines and attendance; mess transactions and menu; academic calendar and events; grade cards; previous-year questions; notice boards; library catalogue; ePrints archive; VoIP directory; network tools.',
      'Every campus service is a hand-written HTML parser (Kotlin/Jsoup on Android, ported 1:1 to DOMParser on web), with captcha-backed logins, per-session cookie jars and a strict campus-only host allow-list.',
      'Serverless Campus Chat over WebRTC data channels: DTLS end-to-end encrypted, invite-code handshake, optional STUN for strict NATs.',
      'Stack: Kotlin, Jetpack Compose, Jsoup, OkHttp, JavaScript (ES modules), Node.js companion proxy, WebRTC, Playwright end-to-end tests.'
    ],
    tags: ['Kotlin', 'Jetpack Compose', 'WebRTC', '2,000+ users']
  },
  {
    id: 'open-science-notes',
    sortKey: 2026.58,
    when: '2026',
    kind: 'teaching',
    title: 'DFT Notes and Introduction to Molecular Simulation',
    org: 'Open knowledge bases',
    summary:
      'Two open resources: a density functional theory knowledge base, and a beginner-to-running-simulation molecular dynamics course.',
    bullets: [
      'DFT Notes: from the many-body Schrödinger problem through Hartree–Fock, the Hohenberg–Kohn theorems, the Kohn–Sham equations and exchange-correlation functionals, each with runnable Python and generated plots, plus a Mermaid-driven knowledge graph of the chapter dependencies.',
      'Introduction to Molecular Simulation (Marp slide deck, concept notes and runnable examples): statistical mechanics and force fields through integrators, thermostats and barostats versus Monte Carlo, NVE/NVT/NPT ensembles, and observables (RDF, MSD, VACF, free energy).',
      'Its reproducible LAMMPS simulations double as the demo trajectories for Molecule3D.'
    ],
    tags: ['DFT', 'Molecular Dynamics', 'LAMMPS'],
    links: [
      { label: 'DFT Notes', url: 'https://shuvam-banerji-seal.github.io/DFT-notes/' },
      { label: 'DFT Notes GitHub', url: 'https://github.com/Shuvam-Banerji-Seal/DFT-notes' },
      {
        label: 'Molecular Simulation',
        url: 'https://github.com/Shuvam-Banerji-Seal/introduction-to-molecular-simulation'
      }
    ]
  },
  {
    id: 'voice-of-youth',
    sortKey: 2026.6,
    when: '1 – 2 August 2026',
    kind: 'talk',
    title: 'Invited Judge, Voice of Youth 2026 National Summit',
    org: 'Raajkutir, Kolkata – national teen-led innovation and leadership summit',
    summary:
      'Judged shortlisted student teams in the technology and innovation domains on technical depth, feasibility and impact.'
  },
  {
    id: 'cbse-dld',
    sortKey: 2026.62,
    when: 'August 2026',
    kind: 'talk',
    title: 'Guest Lecturer & Guest of Honour, CBSE District-Level Deliberation',
    org: 'CBSE STEM DLD on Computational Thinking & AI, Abhinav Bharati High School, Kolkata',
    summary:
      'Invited by the Central Board of Secondary Education as an AI subject expert to address 64 teachers from 38 schools on "AI in the Real-World Context".',
    bullets: [
      "What today's AI tools actually are, the next-token prediction underneath them, and how to teach with and about them responsibly.",
      'The 60-minute talk is released openly, as an HTML slide deck and a LaTeX Beamer PDF, for reuse by attending schools.'
    ],
    tags: ['CBSE', '64 teachers', '38 schools'],
    links: [
      { label: 'HTML deck', url: 'https://shuvam-banerji-seal.github.io/ai-in-real-world-context/' },
      {
        label: 'Beamer PDF',
        url: 'https://shuvam-banerji-seal.github.io/ai-in-real-world-context/main.pdf'
      },
      {
        label: 'GitHub',
        url: 'https://github.com/Shuvam-Banerji-Seal/ai-in-real-world-context'
      }
    ]
  },
  {
    id: 'tareekh-dataset',
    sortKey: 2026.93,
    when: '2026',
    kind: 'dataset',
    title: 'TAREEKH: Three Decades of Indian News',
    org: 'With S. Datta, G. Singh, Y. Sajjan and D. Roy',
    summary:
      '635,965 news stories from 83 Indian outlets, each with the evidence for its publication date.',
    bullets: ['Benchmarks for document dating, wire attribution and retrieval over time.'],
    tags: ['News', 'Temporal Retrieval', 'Benchmark'],
    links: [
      { label: 'Dataset', url: 'https://huggingface.co/datasets/ShuvBan/tareekh' },
      { label: 'GitHub', url: 'https://github.com/Shuvam-Banerji-Seal/tareekh' }
    ]
  },
  {
    id: 'concept-atlas',
    sortKey: 2026.94,
    when: '2026',
    kind: 'dataset',
    title: 'Concept Atlas of British Moral Philosophy',
    org: 'With S. Datta, D. Roy and R. Boeker · CC-BY-4.0',
    summary:
      'A searchable map of 5,343 concepts from 197 sources printed between 1650 and 1823, each tied to a quotation.',
    tags: ['OCR', 'Knowledge Graph', 'Digital Humanities'],
    links: [
      { label: 'Dataset', url: 'https://huggingface.co/datasets/ShuvBan/bmoral-corpus' },
      { label: 'GitHub', url: 'https://github.com/suchanadatta/Concept-Atlas' }
    ]
  },
  {
    id: 'fire26-overview',
    sortKey: 2026.95,
    when: 'Dec 2026',
    kind: 'publication',
    title: 'Overview of SYCOLEX at FIRE 2026',
    org: 'FIRE 2026 · K. Ghosh, L. Ermakova, S. Banerji Seal, S. Adhikary, J. Kamps',
    summary:
      'LLM as a Judge? From Statute Prediction to Sycophancy Detection in Law. Shared-task overview, presented December 2026.',
    tags: ['FIRE 2026', 'Legal AI', 'Sycophancy'],
    links: [{ label: 'Results', url: 'https://sycolex.com/pages/results.html' }]
  },
  {
    id: 'fire26-mast',
    sortKey: 2026.96,
    when: 'Dec 2026',
    kind: 'publication',
    title: 'Cross Once, Verify Everything',
    org: 'FIRE 2026 · with A. Anand and M. Rathee',
    summary:
      'Parallel Clause Verification for Crosslingual Deep Search. MAST shared task, presented December 2026.',
    tags: ['FIRE 2026', 'Agentic Search', 'Multilingual']
  },
  {
    id: 'icms-poster',
    sortKey: 2026.8,
    when: 'Oct 2026',
    kind: 'talk',
    title: 'Poster at ICMS 2026',
    org: 'International Conference on Molecular Simulation, IISc Bangalore',
    summary: 'Presented a poster at the International Conference on Molecular Simulation.',
    tags: ['Molecular Simulation']
  },
  {
    id: 'fire-2026-track',
    sortKey: 2026.65,
    when: '2026',
    kind: 'leadership',
    title: 'Co-organiser, SYCOLEX Shared Task at FIRE 2026',
    org: 'IISER Kolkata · Université de Bretagne Occidentale · University of Amsterdam',
    summary:
      'Co-organised the shared task on explainable statute prediction and sycophancy detection in law, with 17 teams, and gave the overview talk in December 2026.',
    tags: ['FIRE 2026', 'Legal AI', 'Evaluation'],
    links: [{ label: 'Track site', url: 'https://sycolex.com/' }]
  },
  {
    id: 'teaching-assistant',
    sortKey: 2026.7,
    when: '2026 – Present',
    kind: 'teaching',
    title: 'Teaching Assistant, IISER Kolkata',
    org: 'CH4114 Molecular Simulation · CS3102 Introduction to Python Programming',
    summary:
      'Teaching assistant for CH4114 Molecular Simulation and CS3102 Introduction to Python Programming.',
    bullets: [
      'Incoming teaching assistant for the NPTEL course on Information Retrieval by Dr. Dwaipayan Roy.',
      'CH4114 hands-on tutorials on reproducible simulation work: Git and GitHub, project organisation and uv-based Python environments.'
    ],
    tags: ['CH4114', 'CS3102', 'NPTEL'],
    links: [
      {
        label: 'CH4114 tutorials',
        url: 'https://github.com/Shuvam-Banerji-Seal/CH4114_Molecular_Simulation_Tutorials'
      }
    ]
  },
  {
    id: 'peer-reviewer',
    sortKey: 2026.75,
    when: 'Present',
    kind: 'talk',
    title: 'Peer Reviewer – AAAI, ICWSM and WWW',
    org: 'AAAI · ICWSM · ACM Web Conference',
    summary:
      'Peer reviewer for the AAAI Conference on Artificial Intelligence, the International AAAI Conference on Web and Social Media (ICWSM) and the ACM Web Conference (WWW).',
    tags: ['AAAI', 'ICWSM', 'WWW']
  },
  {
    id: 'thesis-lean',
    sortKey: 2026.8,
    when: '2026 – Present',
    kind: 'research',
    title:
      "Master's Thesis I – Gray-Code and Karnaugh-Map Structure of Nucleic-Acid and Protein Sequences, in Lean 4",
    org: 'BS-MS Thesis (ongoing), IISER Kolkata',
    summary:
      'DNA, RNA and protein sequences encoded in binary space on Gray-code orderings and Karnaugh maps, so that adjacency in the map is a single-symbol mutation in the sequence.',
    bullets: [
      'Extracting the binary relations, symmetries and distance structure induced by the encoding.',
      'Testing whether that structure predicts codon degeneracy, mutation neighbourhoods and amino-acid physicochemical classes.',
      'Formalising the results in Lean 4 (Mathlib), with the aim of machine-checking every theorem, for fully rigorous proofs that the combinatorial formulation matches real genomic sequences.'
    ],
    tags: ['Lean 4', 'Mathlib', 'Gray Code', 'Genomics']
  },
  {
    id: 'thesis-moe',
    sortKey: 2026.85,
    when: '2026 – Present',
    kind: 'research',
    title:
      "Master's Thesis II – A Transformer Mixture-of-Experts Model for RNA / Nucleic-Acid Structure Prediction",
    org: 'BS-MS Thesis (ongoing), IISER Kolkata',
    summary:
      'A sparse Mixture-of-Experts transformer for RNA secondary and tertiary structure that routes helices, loops and pseudoknots to specialised experts at a fixed inference budget.',
    bullets: [
      'End-to-end sequence-to-structure pipeline: nucleotide tokenisation, evolutionary (MSA) features, geometry-aware attention.',
      'Distance-map and torsion-angle prediction heads with structure-quality losses.',
      'Multi-GPU, mixed-precision training on public RNA structure benchmarks, with ablations of routing strategies and expert counts.'
    ],
    tags: ['Mixture-of-Experts', 'Transformers', 'RNA', 'PyTorch']
  },
  {
    id: 'graduation',
    sortKey: 2027,
    when: '2027 (expected)',
    kind: 'education',
    title: 'BS-MS Dual Degree – Expected Completion',
    org: 'IISER Kolkata',
    summary: 'The road continues.'
  }
];

/** Milestones in road order. The road never re-sorts; it trusts this. */
export function orderedMilestones() {
  return [...milestones].sort((a, b) => a.sortKey - b.sortKey);
}

/** Distinct calendar years touched by the timeline, ascending. */
export function timelineYears() {
  const years = new Set(milestones.map((m) => Math.floor(m.sortKey)));
  return [...years].sort((a, b) => a - b);
}

# AI Option — AI Singularity Observatory (2000–2026+)

Interactive empirical observatory and forecasting dashboard tracking the phase transition toward recursive machine intelligence from **2000 to 2026** and beyond.

## Core Telemetry & Visualizations

1. **3D Tech-Tree & Non-Human-Controlled Singularity Space (2000–2035+)**
   - Interactive 3D orbit & plan-view observatory (`Z=0` empirical/baseline spine + `±Z` 3D causal divergence wings) mapping 56 nodes and 8 Industrial-Era historical mirrors (`1769–1950`) into three non-human-controlled singularity attractors: **Destruction (`☠`)**, **Replacement (`⟁`)**, and **Reformation (`✦`)**.
   - Enforces distance-from-timeline probability decay grounded in laws of physics, mathematics, thermodynamics, relativity, and information theory, paired with live Horizon Compression & Acceleration parameters.
2. **Global Cyberattack Volume (2000–2026)**
   - Tracks the scaling of global intrusion campaigns (`0.05M` → `6,840M/yr`), separating traditional human/scripted botnets from AI-orchestrated & autonomous multi-agent swarms (`54.5%` in 2026), with Linear, Log10, and Per-Organization Weekly views.
3. **Global Economic Damages from Cyberattacks (2000–2026)**
   - Harmonized series measuring verified direct financial losses (`$17.2B` → `$5.19T/yr`), total macroeconomic fallout (`$28B` → `$10.48T/yr`), and share of World Nominal GDP (`0.08%` → `8.92%`).
4. **Software Vulnerability Discovery (CVEs) vs. Pre-Discovery Zero-Day Ratio (2000–2026)**
   - Contrasts annual published NVD/MITRE CVEs (`1,020` → `61,800`) against the percentage of critical in-the-wild exploits weaponized *before* public discovery or patch availability (`4.2%` → `69.5%`, crossing the `50%` inversion threshold in 2023), plus median time-to-exploit collapse (`68 days` → `<11 hours`).
5. **AI Replacing Human Computer Activities & Self-Iterating LLM R&D (2000–2026)**
   - Models the five-stage progression from statistical ML input methods (Pinyin/CJK IMEs) & Naive Bayes spam filters, to neural search/translation, generative code co-pilots, autonomous agents directly deploying live cloud services, and the recursive share of frontier LLM R&D executed by AI itself (`57.4%` in 2026).
6. **Beyond Biological Limits — Superhuman AI Milestones (2000–2026)**
   - Human-ceiling crossover curves (`100 = Peak Human Expert`), capability radar, and filterable breakthrough ledger spanning Chess, Go, Bar/USMLE/PhD/IMO Gold exams, 200M folded proteins (AlphaFold), 2.2M inorganic crystals (GNoME), faster sorting assembly (AlphaDev), and machine-speed codebase auditing.
7. **Historical Mechanization Precedent — Industrial Revolution Textile Workers (1733–1860)**
   - Dual-axis British handloom weaver wipeout (`240,000` → `23,000`, `-90.4%`) & real weekly wage collapse (`33s/wk` → `5.2s/wk`, `-84%`), cotton-spinning unit-labor collapse (`50,000 hrs` → `135 hrs` on Roberts' Self-Acting Mule, `-99.7%`), 80-year steam vs. 4-year LLM compression velocity comparison (`~20×` speedup), and a full 8-machine technical specification & worker dismissal ledger (Flying Shuttle, Spinning Jenny, Water Frame, Spinning Mule / Self-Acting Mule, Steam Power Loom, Cotton Gin, Jacquard Punched-Card Loom, Mechanical Shearing Frame).
8. **LLM Era Cognitive & Creative Labor Shock (2021–2026)**
   - Exposed demand trajectories (`2021 = 100`) and role automation breakdowns across junior programmers (`-72%` entry-level hiring), commercial 2D illustrators & game artists (`-79%`), translators/copywriters (`-81%`), and Q&A/homework platforms (`-87%`), plus a filterable ledger of unconventional AI layoffs, platform cannibalization, and hiring freezes (**Stack Overflow** `-28%` cut & `>65%` question collapse, **Chegg** `-44%` cuts & `-99%` valuation wipeout, **Fiverr** `-30%` AI-first reset & **Upwork** `-21%`, **BlueFocus / Unity / Riot** art pipeline cuts, **Shopify & Duolingo** *"Prove AI Can't Do It"* hiring gates, **Salesforce** zero-net-SWE hiring & **Intuit** `1,800` AI swap, **Klarna** `700-FTE` bot replacement & **IBM** `7,800` back-office freeze).
9. **Unified Root-Cause Synthesis — ML-Fitted Policy & Distributional Lag Behind Productive Forces (1750–2034\*)**
   - *In-Browser 2-Stage Machine Learning Fit (Gaussian RBF Kernel Ridge + L2 Multi-Head Logistic Classifier)*: Unifies economic rupture, systemic war, and new "-ism" revolutions as three downstream outputs of a single latent state-space tracking error $\varepsilon_t = R^*(P_t) - R_t$. Benchmarked against `1933 Great Depression / WWII Eve = 100.0`, the model infers the **2026 Policy-Lag Error at `131.2` (`+3.27σ`)**, exposing **Control Sign Inversion** when obsolete central-bank rate cuts ($r \downarrow$) subsidize GPU/agent CAPEX during AI structural unemployment. Includes an interactive 2026 Policy Counterfactual Sandbox.
   - *Economic Factor Substitution & Strike-Power Collapse*: 300-year GDP factor capture shifting from Land (`62%` in 1750) → Physical Capital (`42%` in 1848) → Human Wage Labor (`64%` in 1965) → Autonomous Compute Capital (`40%` projected by 2034), contrasted against the collapse of human strike bargaining leverage.
   - *Geopolitical War-Pressure & Veto-Window Collapse*: Multi-vector conflict pressure benchmarked against `1914 WWI`, `1938 WWII`, and `1962 Cuba` vs. `2026 AI Swarms` (`69/100`) and `2030 AGI Chokepoint Panic` (`81/100`), alongside the Log10 collapse of human military command veto windows from `30 days` (1805) to `12 minutes` (1983) to `<2 seconds` (2030).
   - *Bridging Steam → The Wealth of Nations (1776) → 1848 Revolutions to Post-Singularity "-Isms"*: Six-axis invariant comparison table plus a filterable atlas of the 5 contending post-labor ideologies (*Compute Feudalism*, *Universal Compute Dividendism*, *Thermodynamic Accelerationism / e/acc*, *Humanist Sanctuaryism / Neo-Butlerianism*, and *Algorithmic Cyber-Planning*).

## Ultra-Low-Cost Cloudflare Pages Architecture

The site in [`site/`](./site) is a **zero-build, pure static asset bundle** (zero Worker runtime invocations, unlimited free CDN requests & bandwidth on Cloudflare Pages):

```text
site/
├── index.html             # Observatory UI, SEO & JSON-LD metadata
├── styles.css             # Dark-observatory responsive design system
├── data.js                # 2000–2026 annual empirical datasets & annotations
├── app.js                 # Chart.js 4 controllers, era filters & singularity simulator
├── _headers               # Cloudflare Pages native caching & CORS headers
├── llms.txt               # AI agent readable summary
└── api/
    └── singularity.json   # Static edge-cached JSON telemetry endpoint
```

### Cloudflare Deployment (`aioption.ai`)
- **Zero-cost Static Assets CDN**: Configured in [`wrangler.jsonc`](./wrangler.jsonc) (`assets.directory = "./site"`, routed to `aioption.ai/*` with zero JS Worker runtime invocations and unlimited free static asset requests).
- **Deploy update**:
  ```bash
  wrangler deploy
  ```

### Local Preview
```bash
python3 -m http.server 8788 --directory site
```

---

*Note: Legacy archived prototype files are preserved passively under [`archive/legacy-web3/`](./archive/legacy-web3) and are completely excluded from `site/` deployment.*

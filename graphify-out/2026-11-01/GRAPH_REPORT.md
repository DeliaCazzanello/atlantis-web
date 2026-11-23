# Graph Report - atlantis-web  (2026-11-01)

## Corpus Check
- 58 files · ~18,002 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 31 file(s) not represented in the graph (top: .css 28, (none) 2, .ico 1)

## Summary
- 154 nodes · 313 edges · 9 communities
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.83)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `56fa100f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- CRA Build & Docs
- App.js
- ProspectProfilePage.js
- ProspectsPage.js
- mock.js
- scripts
- Logo 192 Icon
- Logo 512 Icon

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 14 edges
2. `App()` - 13 edges
3. `react-router-dom` - 13 edges
4. `AdvisorProfilePage()` - 10 edges
5. `ProspectsPage()` - 10 edges
6. `Profile()` - 8 edges
7. `formatPrice()` - 8 edges
8. `react` - 8 edges
9. `index.html template` - 8 edges
10. `Layout()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `robots.txt allow-all policy` --conceptually_related_to--> `Create React App`  [INFERRED]
  public/robots.txt → README.md
- `index.html template` --references--> `npm start`  [EXTRACTED]
  public/index.html → README.md
- `ProspectsPage()` --indirect_call--> `getProspects()`  [INFERRED]
  src/pages/ProspectsPage.js → src/services/prospects.js
- `index.html template` --conceptually_related_to--> `Create React App`  [EXTRACTED]
  public/index.html → README.md
- `index.html template` --references--> `npm run build`  [EXTRACTED]
  public/index.html → README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **CRA build pipeline: template + PUBLIC_URL -> build folder** — readme_npm_run_build, public_index_html_template, public_index_public_url, readme_build_folder [INFERRED 0.85]

## Communities (9 total, 0 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.07
Nodes (33): browserslist, development, production, dependencies, react@^19.3.1, react-dom@^19.3.1, react-router-dom@^7.18.5, react-scripts@5.0.1 (+25 more)

### Community 1 - "CRA Build & Docs"
Cohesion: 0.10
Nodes (20): favicon.ico, index.html template, logo192.png, %PUBLIC_URL%, root div, background_color, display, icons (+12 more)

### Community 2 - "App.js"
Cohesion: 0.16
Nodes (18): react-router-dom, App(), handleLogout(), NAV, RequireRole(), renderAt(), Footer(), Header() (+10 more)

### Community 3 - "ProspectProfilePage.js"
Cohesion: 0.20
Nodes (15): react, AsyncView(), Breadcrumb(), MatchCard(), PillTabs(), OPERATION, PropertyCard(), ProspectCard() (+7 more)

### Community 4 - "ProspectsPage.js"
Cohesion: 0.28
Nodes (10): Icon(), PATHS, CONTACT_LINES, ProfileCard(), ProspectRow(), SelectField(), filterProspects(), HOME (+2 more)

### Community 5 - "mock.js"
Cohesion: 0.15
Nodes (10): ADVISOR, CONTACT, HISTORY, PREFS, PROPERTIES, PROSPECTS, RECOMMENDATIONS, USERS (+2 more)

### Community 6 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, eject, start, test

### Community 8 - "Logo 192 Icon"
Cohesion: 0.67
Nodes (3): Create React App default PWA icon, React (JavaScript UI library), React Logo (192px app icon)

### Community 9 - "Logo 512 Icon"
Cohesion: 0.67
Nodes (3): PWA app icon (Create React App default, 512x512), React (UI library), React Logo (512px atom icon)

## Knowledge Gaps
- **15 isolated node(s):** `react-app`, `react-app/jest`, `root div`, `robots.txt allow-all policy`, `%PUBLIC_URL%` (+10 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 50 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-router-dom` connect `App.js` to `package.json`, `ProspectProfilePage.js`, `ProspectsPage.js`?**
  _High betweenness centrality (0.186) - this node is a cross-community bridge._
- **What connects `react-app`, `react-app/jest`, `root div` to the rest of the system?**
  _15 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06606606606606606 - nodes in this community are weakly interconnected._
- **Why does `react` connect `ProspectProfilePage.js` to `package.json`, `App.js`, `ProspectsPage.js`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **Should `CRA Build & Docs` be split into smaller, more focused modules?**
  _Cohesion score 0.10476190476190476 - nodes in this community are weakly interconnected._
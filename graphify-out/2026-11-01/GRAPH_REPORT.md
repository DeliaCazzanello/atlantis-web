# Graph Report - atlantis-web  (2026-11-01)

## Corpus Check
- 33 files · ~4,220 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: .css 15, (none) 2, .ico 1)

## Summary
- 155 nodes · 331 edges · 9 communities
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 7 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d749ee08`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- CRA Build & Docs
- App.js
- ProspectProfilePage.js
- ProspectsPage.js
- mock.js
- ESLint Config
- Logo 192 Icon
- Logo 512 Icon

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 15 edges
2. `App()` - 14 edges
3. `react-router-dom` - 12 edges
4. `AdvisorProfilePage()` - 11 edges
5. `ProspectsPage()` - 10 edges
6. `AsyncView()` - 9 edges
7. `PropertyCard()` - 9 edges
8. `useAsync()` - 9 edges
9. `react` - 8 edges
10. `formatPrice()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `robots.txt allow-all policy` --conceptually_related_to--> `Create React App`  [INFERRED]
  public/robots.txt → README.md
- `index.html template` --references--> `npm start`  [EXTRACTED]
  public/index.html → README.md
- `index.html template` --conceptually_related_to--> `Create React App`  [EXTRACTED]
  public/index.html → README.md
- `index.html template` --references--> `npm run build`  [EXTRACTED]
  public/index.html → README.md
- `App()` --calls--> `AdvisorProfilePage()`  [EXTRACTED]
  src/App.js → src/pages/AdvisorProfilePage.js

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **CRA build pipeline: template + PUBLIC_URL -> build folder** — readme_npm_run_build, public_index_html_template, public_index_public_url, readme_build_folder [INFERRED 0.85]

## Communities (9 total, 0 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.07
Nodes (33): browserslist, development, production, dependencies, react-dom@^19.3.1, react-router-dom@^7.18.5, react-scripts@5.0.1, @supabase/supabase-js@^2.118.0 (+25 more)

### Community 1 - "CRA Build & Docs"
Cohesion: 0.10
Nodes (20): favicon.ico, index.html template, logo192.png, %PUBLIC_URL%, root div, background_color, display, icons (+12 more)

### Community 2 - "App.js"
Cohesion: 0.16
Nodes (19): react@^19.3.1, react, react-router-dom, App(), handleLogout(), NAV, RequireRole(), renderAt() (+11 more)

### Community 3 - "ProspectProfilePage.js"
Cohesion: 0.20
Nodes (16): AdvisorCard(), AsyncView(), Breadcrumb(), MatchCard(), PillTabs(), OPERATION, PropertyCard(), SearchRow() (+8 more)

### Community 4 - "ProspectsPage.js"
Cohesion: 0.23
Nodes (12): Icon(), PATHS, ProspectCard(), ProspectRow(), SelectField(), filterProspects(), formatPrice(), HOME (+4 more)

### Community 5 - "mock.js"
Cohesion: 0.22
Nodes (8): ADVISOR, CONTACT, HISTORY, PREFS, PROPERTIES, PROSPECTS, RECOMMENDATIONS, USERS

### Community 6 - "ESLint Config"
Cohesion: 0.50
Nodes (4): eslintConfig, extends, react-app, react-app/jest

### Community 8 - "Logo 192 Icon"
Cohesion: 0.67
Nodes (3): Create React App default PWA icon, React (JavaScript UI library), React Logo (192px app icon)

### Community 9 - "Logo 512 Icon"
Cohesion: 0.67
Nodes (3): PWA app icon (Create React App default, 512x512), React (UI library), React Logo (512px atom icon)

## Knowledge Gaps
- **15 isolated node(s):** `react-app`, `react-app/jest`, `root div`, `robots.txt allow-all policy`, `%PUBLIC_URL%` (+10 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 48 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-router-dom` connect `App.js` to `package.json`, `ProspectProfilePage.js`, `ProspectsPage.js`?**
  _High betweenness centrality (0.168) - this node is a cross-community bridge._
- **What connects `react-app`, `react-app/jest`, `root div` to the rest of the system?**
  _15 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06606606606606606 - nodes in this community are weakly interconnected._
- **Why does `react` connect `App.js` to `package.json`, `ProspectProfilePage.js`, `ProspectsPage.js`?**
  _High betweenness centrality (0.129) - this node is a cross-community bridge._
- **Should `CRA Build & Docs` be split into smaller, more focused modules?**
  _Cohesion score 0.10476190476190476 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `package.json` to `App.js`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
# Graph Report - atlantis-web  (2026-11-26)

## Corpus Check
- 103 files · ~40,605 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 42 file(s) not represented in the graph (top: .css 39, (none) 2, .ico 1)

## Summary
- 469 nodes · 1430 edges · 12 communities (11 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 32 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dc330a4d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- CRA Build & Docs
- App.js
- AdvisorProfilePage.js
- lib.js
- App.test.js
- panel/components/PropertyForm.js
- vercel.json
- Logo 192 Icon
- Logo 512 Icon
- react
- CatalogPage.js

## God Nodes (most connected - your core abstractions)
1. `react` - 36 edges
2. `react-router-dom` - 34 edges
3. `Icon()` - 33 edges
4. `App()` - 29 edges
5. `AdvisorProfilePage()` - 23 edges
6. `PropertyForm()` - 19 edges
7. `UsersPage()` - 19 edges
8. `usePropertyActions()` - 17 edges
9. `authError()` - 17 edges
10. `PropertyForm()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `robots.txt allow-all policy` --conceptually_related_to--> `Create React App`  [INFERRED]
  public/robots.txt → README.md
- `index.html template` --references--> `npm start`  [EXTRACTED]
  public/index.html → README.md
- `ClientProfilePage()` --indirect_call--> `getSavedProperties()`  [INFERRED]
  src/pages/ClientProfilePage.js → src/services/favorites.js
- `index.html template` --conceptually_related_to--> `Create React App`  [EXTRACTED]
  public/index.html → README.md
- `index.html template` --references--> `npm run build`  [EXTRACTED]
  public/index.html → README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **CRA build pipeline: template + PUBLIC_URL -> build folder** — readme_npm_run_build, public_index_html_template, public_index_public_url, readme_build_folder [INFERRED 0.85]

## Communities (12 total, 1 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.06
Nodes (37): browserslist, development, production, dependencies, react@^19.3.1, react-dom@^19.3.1, react-router-dom@^7.18.5, react-scripts@5.0.1 (+29 more)

### Community 1 - "CRA Build & Docs"
Cohesion: 0.10
Nodes (20): favicon.ico, index.html template, logo192.png, %PUBLIC_URL%, root div, background_color, display, icons (+12 more)

### Community 2 - "App.js"
Cohesion: 0.07
Nodes (53): react-router-dom, App(), handleLogout(), handleUserChange(), NAV, PROFILE, RequireRole(), Footer() (+45 more)

### Community 3 - "AdvisorProfilePage.js"
Cohesion: 0.09
Nodes (39): ConfirmDialog(), Icon(), PATHS, Modal(), open, CONTACT_LINES, ProfileCard(), decimal() (+31 more)

### Community 4 - "lib.js"
Cohesion: 0.07
Nodes (49): MatchCard(), ProspectCard(), ProspectRow(), BUDGET_FIELDS, SEARCH_FIELDS, SearchRow(), SelectField(), ZoneField() (+41 more)

### Community 5 - "App.test.js"
Cohesion: 0.09
Nodes (25): ASESOR, CLIENTE, HOUSE, ME, openEditProfile(), PREFS, renderAt(), TEAM (+17 more)

### Community 6 - "panel/components/PropertyForm.js"
Cohesion: 0.10
Nodes (36): DEFAULTS, LocationField(), choose(), onKeyDown(), settle(), decimal(), digits(), EMPTY (+28 more)

### Community 8 - "Logo 192 Icon"
Cohesion: 0.67
Nodes (3): Create React App default PWA icon, React (JavaScript UI library), React Logo (192px app icon)

### Community 9 - "Logo 512 Icon"
Cohesion: 0.67
Nodes (3): PWA app icon (Create React App default, 512x512), React (UI library), React Logo (512px atom icon)

### Community 10 - "react"
Cohesion: 0.09
Nodes (55): react, ActionMenu(), AsyncView(), ConfirmDialog(), Icon(), PATHS, Layout(), NAV (+47 more)

### Community 11 - "CatalogPage.js"
Cohesion: 0.10
Nodes (42): AdvisorTile(), AsyncView(), ChipList(), Divider(), Gallery(), Hero(), PageNav(), PillTabs() (+34 more)

## Knowledge Gaps
- **15 isolated node(s):** `react-app`, `react-app/jest`, `root div`, `robots.txt allow-all policy`, `%PUBLIC_URL%` (+10 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 104 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `package.json`, `App.js`, `AdvisorProfilePage.js`, `lib.js`, `App.test.js`, `panel/components/PropertyForm.js`, `CatalogPage.js`?**
  _High betweenness centrality (0.198) - this node is a cross-community bridge._
- **What connects `react-app`, `react-app/jest`, `root div` to the rest of the system?**
  _15 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06025641025641026 - nodes in this community are weakly interconnected._
- **Why does `react-router-dom` connect `App.js` to `package.json`, `AdvisorProfilePage.js`, `lib.js`, `App.test.js`, `react`, `CatalogPage.js`?**
  _High betweenness centrality (0.112) - this node is a cross-community bridge._
- **Should `CRA Build & Docs` be split into smaller, more focused modules?**
  _Cohesion score 0.10476190476190476 - nodes in this community are weakly interconnected._
- **Why does `App()` connect `App.js` to `AdvisorProfilePage.js`, `lib.js`, `App.test.js`, `react`, `CatalogPage.js`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `App.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0711849957374254 - nodes in this community are weakly interconnected._
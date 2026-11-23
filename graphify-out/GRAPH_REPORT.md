# Graph Report - atlantis-web  (2026-11-01)

## Corpus Check
- 58 files · ~18,002 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 31 file(s) not represented in the graph (top: .css 28, (none) 2, .ico 1)

## Summary
- 287 nodes · 814 edges · 13 communities
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ed3e2611`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- CRA Build & Docs
- react-router-dom
- ProspectProfilePage.js
- lib.js
- mock.js
- App
- CatalogPage.js
- Logo 192 Icon
- Logo 512 Icon
- AdvisorProfilePage.js
- App.js
- PreferencesPage.js

## God Nodes (most connected - your core abstractions)
1. `react-router-dom` - 28 edges
2. `App()` - 27 edges
3. `Divider()` - 21 edges
4. `AdvisorProfilePage()` - 20 edges
5. `react` - 18 edges
6. `PropertyCard()` - 17 edges
7. `PageNav()` - 16 edges
8. `Icon()` - 15 edges
9. `CatalogPage()` - 15 edges
10. `ClientProfilePage()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `robots.txt allow-all policy` --conceptually_related_to--> `Create React App`  [INFERRED]
  public/robots.txt → README.md
- `index.html template` --references--> `npm start`  [EXTRACTED]
  public/index.html → README.md
- `AdvisorProfilePage()` --indirect_call--> `getAdvisorProfile()`  [INFERRED]
  src/pages/AdvisorProfilePage.js → src/services/properties.js
- `handleSubmit()` --calls--> `login()`  [EXTRACTED]
  src/pages/LoginPage.js → src/services/auth.js
- `index.html template` --conceptually_related_to--> `Create React App`  [EXTRACTED]
  public/index.html → README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **CRA build pipeline: template + PUBLIC_URL -> build folder** — readme_npm_run_build, public_index_html_template, public_index_public_url, readme_build_folder [INFERRED 0.85]

## Communities (13 total, 0 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.06
Nodes (37): browserslist, development, production, dependencies, react@^19.3.1, react-dom@^19.3.1, react-router-dom@^7.18.5, react-scripts@5.0.1 (+29 more)

### Community 1 - "CRA Build & Docs"
Cohesion: 0.10
Nodes (20): favicon.ico, index.html template, logo192.png, %PUBLIC_URL%, root div, background_color, display, icons (+12 more)

### Community 2 - "react-router-dom"
Cohesion: 0.18
Nodes (14): react, react-router-dom, Footer(), Header(), useScrollState(), Breadcrumb(), Layout(), root (+6 more)

### Community 3 - "ProspectProfilePage.js"
Cohesion: 0.31
Nodes (8): MatchCard(), PillTabs(), ProspectCard(), SearchRow(), formatPrice(), scoreLevel(), Profile(), TABS

### Community 4 - "lib.js"
Cohesion: 0.10
Nodes (24): digits(), EMPTY, isLocalPreview(), money(), OPERATION_KEYS, OPERATIONS, PRICE_LABEL, priceKey() (+16 more)

### Community 5 - "mock.js"
Cohesion: 0.11
Nodes (18): ADVISOR, ADVISORS, BATHS, GALLERY, HISTORY, PREFS, PROPERTIES, PROSPECTS (+10 more)

### Community 6 - "App"
Cohesion: 0.11
Nodes (36): App(), handleLogout(), handleUserChange(), ASESOR, CLIENTE, ME, openEditProfile(), PREFS (+28 more)

### Community 7 - "CatalogPage.js"
Cohesion: 0.24
Nodes (14): AdvisorTile(), Divider(), Hero(), SearchForm(), budgetLabels(), preferenceLabels(), AdvisorsPage(), CatalogPage() (+6 more)

### Community 8 - "Logo 192 Icon"
Cohesion: 0.67
Nodes (3): Create React App default PWA icon, React (JavaScript UI library), React Logo (192px app icon)

### Community 9 - "Logo 512 Icon"
Cohesion: 0.67
Nodes (3): PWA app icon (Create React App default, 512x512), React (UI library), React Logo (512px atom icon)

### Community 10 - "AdvisorProfilePage.js"
Cohesion: 0.19
Nodes (16): ChipList(), Icon(), PATHS, Modal(), CONTACT_LINES, ProfileCard(), ContactInfo(), OptionsMenu() (+8 more)

### Community 11 - "App.js"
Cohesion: 0.22
Nodes (16): NAV, PROFILE, RequireRole(), AsyncView(), Gallery(), PageNav(), OPERATIONS, useAsync() (+8 more)

### Community 12 - "PreferencesPage.js"
Cohesion: 0.24
Nodes (12): ANY, BUDGET, digits(), PreferencesForm(), handleSubmit(), SELECTS, toForm(), currentRow() (+4 more)

## Knowledge Gaps
- **15 isolated node(s):** `react-app`, `react-app/jest`, `root div`, `robots.txt allow-all policy`, `%PUBLIC_URL%` (+10 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 78 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-router-dom` connect `react-router-dom` to `package.json`, `ProspectProfilePage.js`, `lib.js`, `App`, `CatalogPage.js`, `AdvisorProfilePage.js`, `App.js`, `PreferencesPage.js`?**
  _High betweenness centrality (0.167) - this node is a cross-community bridge._
- **What connects `react-app`, `react-app/jest`, `root div` to the rest of the system?**
  _15 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06025641025641026 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react-router-dom` to `package.json`, `lib.js`, `App`, `CatalogPage.js`, `AdvisorProfilePage.js`, `App.js`, `PreferencesPage.js`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **Should `CRA Build & Docs` be split into smaller, more focused modules?**
  _Cohesion score 0.10476190476190476 - nodes in this community are weakly interconnected._
- **Why does `AdvisorProfilePage()` connect `AdvisorProfilePage.js` to `ProspectProfilePage.js`, `lib.js`, `mock.js`, `App`, `CatalogPage.js`, `App.js`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `lib.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10317460317460317 - nodes in this community are weakly interconnected._
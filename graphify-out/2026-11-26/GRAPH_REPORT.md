# Graph Report - atlantis-web  (2026-11-23)

## Corpus Check
- 79 files · ~29,869 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .css 30, (none) 2, .ico 1)

## Summary
- 340 nodes · 981 edges · 14 communities
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9e13322f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- CRA Build & Docs
- react-router-dom
- PropertyForm.js
- lib.js
- App.test.js
- EditProfilePage.js
- properties.js
- Logo 192 Icon
- Logo 512 Icon
- AdvisorProfilePage.js
- App.js
- PreferencesPage.js
- AdvisorProfilePage

## God Nodes (most connected - your core abstractions)
1. `App()` - 28 edges
2. `react-router-dom` - 28 edges
3. `AdvisorProfilePage()` - 24 edges
4. `react` - 21 edges
5. `PropertyCard()` - 18 edges
6. `PropertyForm()` - 17 edges
7. `CatalogPage()` - 17 edges
8. `ClientProfilePage()` - 15 edges
9. `ZoneField()` - 14 edges
10. `Divider()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `robots.txt allow-all policy` --conceptually_related_to--> `Create React App`  [INFERRED]
  public/robots.txt → README.md
- `index.html template` --references--> `npm start`  [EXTRACTED]
  public/index.html → README.md
- `CatalogPage()` --indirect_call--> `getProperties()`  [INFERRED]
  src/pages/CatalogPage.js → src/services/properties.js
- `ClientProfilePage()` --indirect_call--> `getSavedProperties()`  [INFERRED]
  src/pages/ClientProfilePage.js → src/services/favorites.js
- `AdvisorsPage()` --indirect_call--> `getAdvisors()`  [INFERRED]
  src/pages/AdvisorsPage.js → src/services/advisors.js

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **CRA build pipeline: template + PUBLIC_URL -> build folder** — readme_npm_run_build, public_index_html_template, public_index_public_url, readme_build_folder [INFERRED 0.85]

## Communities (14 total, 0 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.06
Nodes (38): browserslist, development, production, dependencies, react@^19.3.1, react-dom@^19.3.1, react-router-dom@^7.18.5, react-scripts@5.0.1 (+30 more)

### Community 1 - "CRA Build & Docs"
Cohesion: 0.10
Nodes (20): favicon.ico, index.html template, logo192.png, %PUBLIC_URL%, root div, background_color, display, icons (+12 more)

### Community 2 - "react-router-dom"
Cohesion: 0.14
Nodes (23): handleLogout(), Footer(), Header(), useScrollState(), Breadcrumb(), Layout(), LoginPage(), handleSubmit() (+15 more)

### Community 3 - "PropertyForm.js"
Cohesion: 0.18
Nodes (19): decimal(), digits(), EMPTY, isLocalPreview(), money(), OPERATION_KEYS, OPERATIONS, PRICE_LABEL (+11 more)

### Community 4 - "lib.js"
Cohesion: 0.10
Nodes (29): MatchCard(), ProspectCard(), ProspectRow(), BUDGET_FIELDS, SEARCH_FIELDS, SearchForm(), SearchRow(), SelectField() (+21 more)

### Community 5 - "App.test.js"
Cohesion: 0.11
Nodes (23): ASESOR, CLIENTE, ME, openEditProfile(), PREFS, renderAt(), ADVISOR, ADVISORS (+15 more)

### Community 6 - "EditProfilePage.js"
Cohesion: 0.19
Nodes (16): ChangePasswordForm(), handleSubmit(), save(), EditProfileForm(), handleSubmit(), save(), FIELDS, PASSWORD_FIELDS (+8 more)

### Community 7 - "properties.js"
Cohesion: 0.28
Nodes (12): filterProperties(), getAdvisor(), getAdvisors(), ADVISOR_COLUMNS, toAdvisor(), toProperty(), fetchProperties(), getAdvisorProfile() (+4 more)

### Community 8 - "Logo 192 Icon"
Cohesion: 0.67
Nodes (3): Create React App default PWA icon, React (JavaScript UI library), React Logo (192px app icon)

### Community 9 - "Logo 512 Icon"
Cohesion: 0.67
Nodes (3): PWA app icon (Create React App default, 512x512), React (UI library), React Logo (512px atom icon)

### Community 10 - "AdvisorProfilePage.js"
Cohesion: 0.13
Nodes (22): react, react-router-dom, ConfirmDialog(), Gallery(), Icon(), PATHS, Modal(), open (+14 more)

### Community 11 - "App.js"
Cohesion: 0.16
Nodes (29): App(), handleUserChange(), GUEST_NAV, NAV, PROFILE, RequireRole(), AdvisorTile(), AsyncView() (+21 more)

### Community 12 - "PreferencesPage.js"
Cohesion: 0.20
Nodes (16): searchToCriteria(), digits(), PreferencesForm(), handleSubmit(), save(), toForm(), COLUMNS, currentRow() (+8 more)

### Community 13 - "AdvisorProfilePage"
Cohesion: 0.25
Nodes (14): propertyToForm(), AdvisorProfilePage(), handleDelete(), handleEdit(), handleRegister(), titleOf(), authError(), compressImage() (+6 more)

## Knowledge Gaps
- **15 isolated node(s):** `react-app`, `react-app/jest`, `root div`, `robots.txt allow-all policy`, `%PUBLIC_URL%` (+10 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 78 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-router-dom` connect `AdvisorProfilePage.js` to `package.json`, `react-router-dom`, `lib.js`, `App.test.js`, `EditProfilePage.js`, `properties.js`, `App.js`?**
  _High betweenness centrality (0.133) - this node is a cross-community bridge._
- **What connects `react-app`, `react-app/jest`, `root div` to the rest of the system?**
  _15 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05537098560354374 - nodes in this community are weakly interconnected._
- **Why does `react` connect `AdvisorProfilePage.js` to `package.json`, `react-router-dom`, `PropertyForm.js`, `lib.js`, `App.test.js`, `EditProfilePage.js`, `App.js`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **Should `CRA Build & Docs` be split into smaller, more focused modules?**
  _Cohesion score 0.10476190476190476 - nodes in this community are weakly interconnected._
- **Why does `PropertyForm()` connect `PropertyForm.js` to `AdvisorProfilePage.js`, `lib.js`, `AdvisorProfilePage`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `react-router-dom` be split into smaller, more focused modules?**
  _Cohesion score 0.14022988505747128 - nodes in this community are weakly interconnected._
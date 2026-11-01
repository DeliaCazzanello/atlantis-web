# Graph Report - atlantis-web  (2026-11-01)

## Corpus Check
- Corpus is ~768 words - fits in a single context window. You may not need a graph.

## Summary
- 68 nodes · 77 edges · 10 communities
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.82)
- Token cost: 145,614 input · 0 output

## Community Hubs (Navigation)
- Package Dependencies
- CRA Build & Docs
- React App Entry
- PWA Manifest
- NPM Scripts
- Supabase Client
- ESLint Config
- Browserslist Targets
- Logo 192 Icon
- Logo 512 Icon

## God Nodes (most connected - your core abstractions)
1. `index.html template` - 8 edges
2. `Create React App` - 7 edges
3. `scripts` - 5 edges
4. `@supabase/supabase-js` - 3 edges
5. `react` - 3 edges
6. `react-dom` - 3 edges
7. `extends` - 3 edges
8. `browserslist` - 3 edges
9. `npm run build` - 3 edges
10. `@supabase/supabase-js@^2.118.0` - 2 edges

## Surprising Connections (you probably didn't know these)
- `robots.txt allow-all policy` --conceptually_related_to--> `Create React App`  [INFERRED]
  public/robots.txt → README.md
- `index.html template` --references--> `npm start`  [EXTRACTED]
  public/index.html → README.md
- `index.html template` --conceptually_related_to--> `Create React App`  [EXTRACTED]
  public/index.html → README.md
- `index.html template` --references--> `npm run build`  [EXTRACTED]
  public/index.html → README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **CRA build pipeline: template + PUBLIC_URL -> build folder** — readme_npm_run_build, public_index_html_template, public_index_public_url, readme_build_folder [INFERRED 0.85]

## Communities (10 total, 0 thin omitted)

### Community 0 - "Package Dependencies"
Cohesion: 0.16
Nodes (16): dependencies, react-scripts@5.0.1, @testing-library/dom@^10.4.2, @testing-library/jest-dom@^6.9.1, @testing-library/react@^16.3.3, @testing-library/user-event@^13.5.0, web-vitals@^2.1.4, name (+8 more)

### Community 1 - "CRA Build & Docs"
Cohesion: 0.18
Nodes (13): favicon.ico, index.html template, logo192.png, %PUBLIC_URL%, root div, robots.txt allow-all policy, build folder, Create React App (+5 more)

### Community 2 - "React App Entry"
Cohesion: 0.29
Nodes (6): react@^19.3.1, react-dom@^19.3.1, react, react-dom, App(), root

### Community 3 - "PWA Manifest"
Cohesion: 0.25
Nodes (7): background_color, display, icons, name, short_name, start_url, theme_color

### Community 4 - "NPM Scripts"
Cohesion: 0.40
Nodes (5): scripts, build, eject, start, test

### Community 5 - "Supabase Client"
Cohesion: 0.50
Nodes (3): @supabase/supabase-js@^2.118.0, @supabase/supabase-js, supabase

### Community 6 - "ESLint Config"
Cohesion: 0.50
Nodes (4): eslintConfig, extends, react-app, react-app/jest

### Community 7 - "Browserslist Targets"
Cohesion: 0.67
Nodes (3): browserslist, development, production

### Community 8 - "Logo 192 Icon"
Cohesion: 0.67
Nodes (3): Create React App default PWA icon, React (JavaScript UI library), React Logo (192px app icon)

### Community 9 - "Logo 512 Icon"
Cohesion: 0.67
Nodes (3): PWA app icon (Create React App default, 512x512), React (UI library), React Logo (512px atom icon)

## Knowledge Gaps
- **15 isolated node(s):** `react-app`, `react-app/jest`, `npm test`, `npm run eject`, `build folder` (+10 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 33 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `Package Dependencies` to `React App Entry`, `Supabase Client`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **What connects `react-app`, `react-app/jest`, `npm test` to the rest of the system?**
  _15 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Why does `scripts` connect `NPM Scripts` to `Package Dependencies`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Why does `index.html template` connect `CRA Build & Docs` to `PWA Manifest`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
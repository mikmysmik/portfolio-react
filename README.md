# MIKMYS — React Website

A responsive website concept for a beauty brand, rebuilt with React and Three.js. The project combines a component-based interface with an interactive 3D scene and is being developed in stages.

> **Project status:** In development. Some navigation destinations are placeholders, and authentication is currently a UI prototype. Login, registration, password recovery, and a user account are not connected to a backend yet.

## Highlights

- React application with a single root and reusable page components
- Interactive 3D scene and animated objects powered by Three.js
- Responsive header and mobile navigation
- Service, team, about/contact, and footer sections
- Login/sign-up modal interface prepared for future integration
- Vite development server and production build

## Tech stack

- React 19
- Three.js
- Vite 6
- JavaScript (ES modules)
- CSS

## Run locally

Requirements: a current version of Node.js and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in the terminal.

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run check` | Run the project's lightweight static smoke check |
| `npm run build` | Create an optimized production build in `dist/` |
| `npm run preview` | Preview the production build locally |

Recommended pre-deployment check:

```bash
npm run check
npm run build
npm run preview
```

The static check and successful build are useful safeguards, but they do not replace testing the site in a browser.

## Project structure

```text
src/                    React components and Three.js helpers
  App.jsx               Main page composition and shared UI state
  main.jsx              React entry point
  Header.jsx            Header and navigation
  AuthModal.jsx         Login/sign-up interface prototype
  ThreeScene.jsx        Three.js scene lifecycle
  styles.css            Site styles
objects/                3D object setup modules
models/                 3D models used by the scene
ribbons/                Ribbon configuration modules
images/                 Site imagery
migration-archive/      Legacy JavaScript kept for reference
scripts/                Project verification scripts
index.html              Vite HTML entry point
```

## Current limitations

- Some pages are represented by a `Coming Soon` page while the site is expanded.
- Authentication forms are visual prototypes and do not create accounts or submit credentials to a server.
- Contact details and map information are sample content and should be replaced before using the site for a real business.
- No production backend or user dashboard is included at this stage.

## Before publishing

1. Replace sample contact information with approved details, or clearly label it as demo content.
2. Test navigation, modal interactions, responsive layouts, and 3D performance on desktop and mobile.
3. Run `npm run check` and `npm run build`.
4. Test the built version with `npm run preview`.

## Notes

The legacy script in `migration-archive/` is retained for comparison and is not the active page entry point. The current application is mounted through `src/main.jsx`.

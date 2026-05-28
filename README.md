# Charging Product Launch Control Tower

Synthetic program-management command center for charging hardware launch readiness, validation tracking, dependency management, risk escalation, and executive updates.

Synthetic portfolio project. Not affiliated with Tesla. No real Tesla data used.

## Why This Was Built

This portfolio application was designed to demonstrate how an Engineering Program Manager can drive charging hardware launches by coordinating:

- cross-functional design execution
- milestone ownership and roadmap timing
- launch-readiness scoring
- validation issue triage
- supply chain and manufacturing dependencies
- system integration risk
- weekly executive communication
- 30/60/90-day launch planning

## Key Features

- Premium, Tesla-inspired dark command-center interface with motion-rich visuals
- Four synthetic charging hardware programs with realistic launch data
- Interactive roadmap timeline with milestone drawer and critical-path emphasis
- Weighted readiness scoring across six launch dimensions
- Cross-functional dependency board with escalation filtering
- Validation issue tracker with severity, phase, and triage-priority charts
- Risk engine with heatmap, score cards, escalation queue, and mitigation panel
- Scenario simulator that recalculates readiness and risk after modeled schedule shocks
- Weekly EPM update generator with copy, download, and print actions
- Dynamic 30/60/90 launch plan tied to the selected program phase
- Frontend-only architecture ready for Render Static Sites

## Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- Recharts
- Lucide React

## Project Structure

```text
src/
  components/
    layout/
    dashboard/
    roadmap/
    readiness/
    dependencies/
    validation/
    risks/
    simulator/
    memo/
    methodology/
    ui/
  data/
  hooks/
  types/
  utils/
  App.tsx
  main.tsx
  index.css
```

## Running Locally

1. Open the app directory:

```bash
cd charging-product-launch-control-tower
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

4. Open the Vite URL shown in the terminal.

## Building

```bash
cd charging-product-launch-control-tower
npm run build
```

## Previewing The Production Build

```bash
cd charging-product-launch-control-tower
npm run preview
```

## Deploying On Render

This project is configured for Render Static Sites.

1. Push the repository to GitHub.
2. Create a new Static Site on Render.
3. Connect the repository.
4. Use build command: `npm install && npm run build`
5. Use publish directory: `dist`
6. Use `render.yaml` or add the rewrite rule `/* -> /index.html`
7. Deploy

## Deployment Notes

- No backend, database, API key, or external API is required.
- All data is generated locally in TypeScript.
- The app is an SPA and is safe for static hosting when the rewrite rule sends unmatched routes to `/index.html`.
- The Vite build does not depend on localhost URLs.

## Synthetic Data Disclaimer

Synthetic portfolio project. Not affiliated with Tesla. No real Tesla data used.

## Role Relevance

This project was designed to mirror the workflow of an Engineering Program Manager supporting charging hardware launches: track milestones, coordinate cross-functional teams, identify blockers, manage validation issues, escalate risks, and communicate launch readiness clearly.

## Future Improvements

- Scenario history and saved comparisons
- Exportable PDF executive memo formatting
- More detailed team-level workload and owner-capacity views
- Additional synthetic launch programs and phase transitions
- Optional route-based deep links for specific programs or issues

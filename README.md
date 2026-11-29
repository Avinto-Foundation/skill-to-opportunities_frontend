# Skill-to-Opportunities: Frontend

## Project summary
React + TypeScript frontend for a platform where students turn project work into a skills portfolio and find internships and entry-level openings. It talks to the Django API in `skill-to-opportunities_backend`.

Done so far: project setup, routing, accessible login and register forms with API calls, and tests.

## Tech stack
React 18, TypeScript, Vite, React Router, Vitest, React Testing Library.

## Setup steps
1. Install Node.js 20 or newer.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env`.
4. Start the backend first (see its README) so the forms can reach the API.

## Environment variables
| Variable | Meaning |
|---|---|
| VITE_API_URL | Backend address, for example `http://localhost:8000` |

## How to run
`npm run dev` then open http://localhost:5173

Other commands: `npm run build` (production build) and `npm run preview`.

## How to test
`npm test` runs all tests once. `npm run test:watch` re-runs them as you edit.

## Folder guide
- `src/api`: functions that call the backend
- `src/components`: reusable parts such as `FormField`
- `src/pages`: one file per screen

## Git workflow
Never commit to `main`. Work on branches such as `neha/feat/login-page`, open a pull request with a clear description, add a label, and write `Closes #<issue>` in the description.

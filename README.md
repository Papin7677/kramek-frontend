# Krámek frontend

[![ci](https://github.com/Papin7677/kramek-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/Papin7677/kramek-frontend/actions/workflows/ci.yml)

[![Krámek showcase: shopping, card and transfer payments, and the admin](docs/showcase.gif)](docs/showcase.mp4?raw=true)

[Download the sharper video](docs/showcase.mp4?raw=true) (69 seconds, 4 MB, no sound).

The shop and admin of Krámek, a demo Czech coffee e-shop: React 19, TypeScript, Tailwind 4 and TanStack Query. To run the whole shop with one command, start from [kramek-backend](https://github.com/Papin7677/kramek-backend); this page is for working on the frontend.

```bash
npm install
npm run dev          # http://localhost:5173, expects the backend on port 8080
```

| Command | Does |
| --- | --- |
| `npm run api:types` | Regenerates `src/api/schema.d.ts` from the running backend. Run it after every API change; the compiler then shows what broke. |
| `npm test` | Unit and component tests |
| `npm run typecheck`, `npm run lint` | What CI checks as well |

- `src/features/*`: one folder per part of the shop. `admin` is loaded on demand, so customers never download it.
- `src/api/client.ts`: the typed client. It adds the CSRF token to every request that changes data.
- The shop speaks Czech, the admin English. Amounts are whole haléře everywhere and are formatted only for display.
- Photos: Unsplash License, credits in [`public/img/CREDITS.md`](public/img/CREDITS.md).

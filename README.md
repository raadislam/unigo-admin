# UniGo Admin

Private administration dashboard for the UniGo website and visa-requirement directory.

## Stack
- Next.js App Router and TypeScript
- Tailwind CSS 4
- shadcn/ui-compatible Radix primitives
- Axios and SWR
- Server-side HMAC signing for private UniGo backend admin endpoints

## Local setup
1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Set `UNIGO_API_URL` and `UNIGO_ADMIN_API_SECRET`.
4. Run `npm run dev`.

The HMAC secret is server-only. Do not prefix it with `NEXT_PUBLIC_`.

Visa data is not fabricated. Dashboard cards show live data only when the backend returns records.

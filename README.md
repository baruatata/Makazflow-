# MakaziFlow (MVP)

Next.js 14 (App Router) · TypeScript · Tailwind · Supabase (Auth, Postgres+RLS, Storage) · Vercel

## Anza
1. Tengeneza Supabase project ya **Preview/Dev** (usitumie Production bila ruhusa ya mmiliki).
2. Endesha migrations kwa mpangilio: `supabase/migrations/0001_makaziflow_schema.sql`, kisha `0002_makaziflow_functions.sql`.
3. `cp .env.example .env.local` na ujaze `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`.
4. Supabase → Auth → URL Configuration: weka Site URL na Redirect URL `<SITE_URL>/auth/callback`.
5. `npm install && npm run dev`

## Admin
Hakuna usajili wa Admin kwenye UI. Baada ya kujisajili, kwenye SQL editor: `update profiles set role='admin', org_id=null where id='<user-uuid>';`

## Taarifa za kila siku
Panga `select generate_notifications();` na `select generate_rent_charges();` kupitia pg_cron au Edge Function (service role, server-side pekee).

## Majaribio ya usalama (RLS) — fanya kabla ya matumizi rasmi
1. Jisajili akaunti mbili za owner (A na B) → kila mmoja aone majengo yake tu.
2. Owner A asajili mpangaji na barua pepe → mpangaji ajisajili na barua pepe hiyo (athibitishe) → aone mkataba/kodi/risiti zake tu.
3. Mpangaji asijaribu kusoma `/leases/<id ya mpangaji mwingine>` → lazima 404.
4. Meneja asiweze kufuta jengo; malipo yaliyothibitishwa yasibadilike; angalia `audit_logs`.
5. Hakikisha `SUPABASE_SERVICE_ROLE_KEY` haijawekwa kwenye `NEXT_PUBLIC_*`.

## Mipaka ya MVP
- Malipo yanarekodiwa na kuthibitishwa na mwenye nyumba/meneja; mfumo hauhifadhi fedha.
- Ripoti ya "Excel" ni CSV inayofunguka Excel. Taarifa ni ndani ya mfumo (SMS/WhatsApp baadaye).
- Mikataba na njia ya kusaini vikaguliwe kisheria kabla ya matumizi rasmi.

## Kupeleka Vercel (Preview kwanza)
1. Weka folder hili kwenye GitHub repo (private): `git init && git add . && git commit -m "MakaziFlow MVP" && git branch -M main && git remote add origin <repo> && git push -u origin main`
2. Vercel → Add New Project → import repo (Framework: Next.js, hakuna mabadiliko mengine).
3. Environment Variables (target: **Preview**; Production baada ya ruhusa ya mmiliki): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (kutoka Supabase Preview project), `NEXT_PUBLIC_SITE_URL` (URL ya preview).
4. Supabase → Auth → URL Configuration: ongeza URL ya Vercel + `/auth/callback` kwenye Redirect URLs.
5. Au kwa CLI: `npm i -g vercel && vercel` (preview) — `vercel --prod` baada ya ruhusa ya mmiliki.

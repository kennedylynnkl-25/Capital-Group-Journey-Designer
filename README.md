# MAP Journey Designer

Interactive workshop app for the Capital Group Marketing Activation Program. Tables (Advisor, Institutional, SRG) set up a journey, challenge who decides each step, answer the overlap questions, write the brief and log decisions. The facilitator view compares every table's answers.

The built app is in `dist/`: `dist/index.html` plus `dist/hub/`, the illustrative Marketing Hub shown on the Run and tune tab. Deploy it on Netlify (below), or open `dist/index.html` in a browser.

## Deploy on Netlify

1. In Netlify, choose **Add new site > Import an existing project > GitHub**, and pick this repository.
2. Netlify reads `netlify.toml`, so leave the build settings as they are (build command `python3 build.py`, publish directory `dist`). Click **Deploy**.
3. To turn on shared answers, set up Supabase (below), then in Netlify open **Site configuration > Environment variables** and add:
   - `SUPABASE_URL`: your Supabase Project URL
   - `SUPABASE_ANON_KEY`: your Supabase anon public key
   - `MAPJD_ROOM` (optional): a default workshop code, such as `map-day1`
4. Open **Deploys > Trigger deploy > Deploy site** so the new settings are built into the page.

Every push to `main` redeploys the site.

## Shared database: see each other's answers

Without a database each laptop keeps its own answers in the browser. With a free Supabase project, every laptop that joins the same **workshop code** sees the other tables' answers within a few seconds: RACI challenges, forum rulings, overlap answers, briefs, AI agent levels, your own journeys, the decision log and the parking lot. Each table's answers stay under its own audience, so nothing overwrites another table's work.

### One-time setup (about 5 minutes)

1. Create a project at [supabase.com](https://supabase.com).
2. In the project, open **SQL editor**, paste `supabase/schema.sql`, and run it.
3. In **Project Settings > API**, copy the **Project URL** and the **anon public** key.
4. Either:
   - **On Netlify:** add them as environment variables (see *Deploy on Netlify*).
   - **Bake them into the page:** copy `src/config.example.js` to `src/config.js`, fill in `supabaseUrl`, `supabaseAnonKey` and optionally a default `room`, then run `python3 build.py`. (`src/config.js` is git-ignored; the anon key is public by design, so it is fine in the built page.)
   - **Or paste them in the app:** click **Share** in the header, enter the URL, key and a workshop code, and click **Join**.

### On the day

- The first laptop to join a code shares its answers as the starting point. Later laptops load the shared answers (their local answers are replaced).
- Click the status pill in the header (**Live**) and **Copy invite link** to send the others a link that joins the same code directly (`?room=...`).
- Each laptop picks its table's audience from the audience menu. Changes are sent half a second after they are made and other laptops check for changes every 2.5 seconds.
- If the network drops, the pill shows **Offline** and changes are sent when it comes back.
- The app starts with no answers. **Clear all answers** on *What we decided* empties the session for every table, ready for the next workshop.
- To start a code over, use a new code, or delete its rows in Supabase: `delete from public.mapjd_events where room = 'your-code';`

### How it works

`src/sync.js` stores every change as a row in `mapjd_events` (workshop code, which answer, its new value, which table). Each laptop replays the rows in order, so the latest change to an answer wins. Row-level security lets the anon key read and add rows only; nobody can edit or delete history from the app.

## Develop

```
src/
  data.js        content: teams, journeys, RACI rows, overlaps, sample answers
  core.js        state, RACI logic, routing, header, modals, challenge drawer
  pages1-3.js    screens
  sync.js        shared database
  hub/           Marketing Hub prototype (Run and tune tab), copied to dist/hub
  hub-embed.js   added to each hub page so the designer's browser frame can follow it
  styles.css, fragments/, images.json
build.py         bundles everything into dist/index.html
supabase/schema.sql
```

Edit files in `src/`, then run `python3 build.py`.

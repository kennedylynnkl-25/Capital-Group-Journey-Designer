/* Shared database settings. Copy this file to src/config.js, fill it in, then run python3 build.py.
   The anon key is the public key from Supabase (Project Settings > API). It is safe to ship in the page:
   the database rules in supabase/schema.sql only let it read and add answer events.
   Leave supabaseUrl empty to run the app in single-laptop mode. People can also paste these values
   into the "Shared session" window in the app header. */
const MAPJD_CONFIG = {
  supabaseUrl: '',      // e.g. 'https://abcdefgh.supabase.co'
  supabaseAnonKey: '',  // the anon / publishable key
  room: ''              // default workshop code, e.g. 'map-day1'. A ?room=... link overrides it.
};

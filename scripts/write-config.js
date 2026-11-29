// Netlify build step: if MYKAA_SUPABASE_URL and MYKAA_SUPABASE_KEY are set, write them into config.js.
// Without them, the committed config.js (pointing at the mykaa-shopping-demo project) is used as is.
const fs = require('fs');
const url = process.env.MYKAA_SUPABASE_URL, key = process.env.MYKAA_SUPABASE_KEY;
if (url && key) {
  fs.writeFileSync(__dirname + '/../config.js', `window.MYKAA_CONFIG = ${JSON.stringify({ supabaseUrl: url, supabaseKey: key })};\n`);
  console.log('config.js written from environment');
} else console.log('Using committed config.js');

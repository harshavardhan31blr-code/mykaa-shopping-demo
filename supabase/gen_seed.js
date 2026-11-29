// Writes supabase/seed.sql (one bootstrap_catalog call) from data.js, for loading the database by hand.
global.window = global;
require('../data.js'); require('../seedpayload.js');
const json = JSON.stringify(window.MYKAA_SEED()).replace(/'/g, "''");
require('fs').writeFileSync(__dirname + '/seed.sql', `-- Serenity demo seed (fictional data). Run after schema.sql.\nselect public.bootstrap_catalog('${json}'::jsonb);\n`);
console.log('seed.sql written', json.length, 'chars');

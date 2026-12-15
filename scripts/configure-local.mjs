import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
const raw=execFileSync('npx',['supabase','status','-o','json'],{encoding:'utf8'});
const config=JSON.parse(raw.slice(raw.indexOf('{')));
const url=config.API_URL;
if(!url || !['127.0.0.1','localhost'].includes(new URL(url).hostname)) throw Error('Este script solo configura Supabase local');
writeFileSync('.env.local',`NEXT_PUBLIC_SUPABASE_URL=${url}\nNEXT_PUBLIC_SUPABASE_ANON_KEY=${config.ANON_KEY}\nSUPABASE_SERVICE_ROLE_KEY=${config.SERVICE_ROLE_KEY}\n`,{mode:0o600});
writeFileSync('.env.test.local',`SUPABASE_URL=${url}\nSUPABASE_ANON_KEY=${config.ANON_KEY}\nSUPABASE_SERVICE_ROLE_KEY=${config.SERVICE_ROLE_KEY}\n`,{mode:0o600});
console.log('Configuración local creada. Ninguna clave privada es NEXT_PUBLIC.');

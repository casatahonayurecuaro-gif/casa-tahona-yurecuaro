import {readFileSync,readdirSync,existsSync} from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(row=>row.isDirectory()?walk(path.join(dir,row.name)):[path.join(dir,row.name)]);
const files=[...walk('services'),...walk('components'),...walk('src')].filter(file=>/\.tsx?$/.test(file));
const sql=walk('supabase/migrations').map(file=>readFileSync(file,'utf8')).join('\n');
const tables=new Set(),rpcs=new Set();
for(const file of files){const text=readFileSync(file,'utf8');
 assert.ok(!text.includes('import.meta.env'),`Vite env residual: ${file}`);
 for(const [,name] of text.matchAll(/\.from\('([^']+)'/g)) if(name!=='tahona-documents') tables.add(name);
 for(const [,name] of text.matchAll(/\.rpc\('([^']+)'/g)) rpcs.add(name);
 for(const [,name] of text.matchAll(/from ['"]([^'"]+)['"]/g)) if(name.startsWith('.')){
  const base=path.resolve(path.dirname(file),name);assert.ok(['','.ts','.tsx','.css'].some(ext=>existsSync(base+ext)),`Import local faltante: ${file} ${name}`);
 }
}
for(const table of tables) assert.ok(new RegExp(`create\\s+table\\s+(?:if\\s+not\\s+exists\\s+)?(?:public\\.)?${table}\\s*\\(`,'i').test(sql),`Falta tabla: ${table}`);
for(const rpc of rpcs) assert.ok(new RegExp(`create\\s+(?:or\\s+replace\\s+)?function\\s+(?:public\\.)?${rpc}\\s*\\(`,'i').test(sql),`Falta RPC: ${rpc}`);
const trace=JSON.parse(readFileSync('docs/sdd/traceability.json','utf8'));
assert.equal(new Set(trace.map(row=>row.id)).size,trace.length);
for(const row of trace) for(const key of ['screen','service','spec']) assert.ok(existsSync(path.normalize(row[key])),`Falta ${row[key]}`);
assert.ok(!existsSync('.env'),'No copiar el .env original');
console.log(`${tables.size} tablas, ${rpcs.size} RPC y ${trace.length} requisitos con referencias existentes.`);

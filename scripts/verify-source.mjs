import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import path from 'node:path';
const source=process.argv[2];if(!source) throw Error('Indica la ruta del repositorio original (solo lectura).');
const rows=JSON.parse(readFileSync('docs/sdd/source-manifest.json','utf8'));
for(const row of rows){const hash=createHash('sha256').update(readFileSync(path.join(source,row.path))).digest('hex');if(hash!==row.sha256) throw Error(`Origen modificado: ${row.path}`);}
console.log(`${rows.length} archivos del origen conservan su SHA-256 inicial.`);

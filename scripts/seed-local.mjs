import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
for(const line of readFileSync('.env.test.local','utf8').split('\n')) {const i=line.indexOf('=');if(i>0) process.env[line.slice(0,i)]=line.slice(i+1);}
if(!['127.0.0.1','localhost'].includes(new URL(process.env.SUPABASE_URL).hostname)) throw Error('Seed de demostración permitido únicamente en localhost');
const db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const ok=({data,error})=>{if(error) throw error;return data;};
const filename='.local-access.json';
const access=existsSync(filename)?JSON.parse(readFileSync(filename,'utf8')):{email:'admin@casa-tahona.local',password:randomBytes(18).toString('base64url')+'aA1!'};
const users=ok(await db.auth.admin.listUsers());let user=users.users.find(row=>row.email===access.email);
if(!user) user=ok(await db.auth.admin.createUser({email:access.email,password:access.password,email_confirm:true,user_metadata:{full_name:'Administrador Casa Tahona'}})).user;
const headers={'x-branch-id':'1'};
const scoped=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false},global:{headers}});
ok(await db.from('branch_memberships').upsert({user_id:user.id,branch_id:1,role:'admin',permissions:['*']}));
ok(await db.from('app_user_profiles').upsert({user_id:user.id,full_name:'Administrador Casa Tahona',username:access.email,email:access.email,role_key:'admin'}));
ok(await db.from('app_user_business_unit_access').upsert({user_id:user.id,business_unit:'vinos'}));
// Service-role seeds use explicit scope because current_tenant_id requires a real user.
const scope={tenant_id:'11111111-1111-4111-8111-111111111111',scope_branch_id:1};
const ids={uom:'22222222-2222-4222-8222-222222222221',category:'22222222-2222-4222-8222-222222222222',product:'22222222-2222-4222-8222-222222222223',presentation:'22222222-2222-4222-8222-222222222224',customer:'22222222-2222-4222-8222-222222222225',supplier:'22222222-2222-4222-8222-222222222226'};
ok(await scoped.from('uoms').upsert({...scope,id:ids.uom,name:'Pieza',symbol:'PZA'}));
ok(await scoped.from('categories').upsert({...scope,id:ids.category,name:'Demostración'}));
ok(await scoped.from('suppliers').upsert({...scope,id:ids.supplier,name:'Proveedor de prueba'}));
ok(await scoped.from('products').upsert({...scope,id:ids.product,sku:'DEMO-001',barcode:'7500000000011',name:'Producto de demostración',category_id:ids.category,uom_id:ids.uom,price_retail:100,price_mid_wholesale:95,price_wholesale:90,purchase_cost:60}));
ok(await scoped.from('product_uoms').upsert({...scope,id:ids.presentation,product_id:ids.product,uom_id:ids.uom,factor_to_base:1,price_retail:100,price_mid_wholesale:95,price_wholesale:90}));
const stock=ok(await scoped.from('product_stocks').select('id').eq('product_id',ids.product).eq('branch_id',1));
if(!stock.length) ok(await scoped.from('product_stocks').insert({...scope,product_id:ids.product,branch_id:1,qty:100}));
ok(await scoped.from('customers').upsert({...scope,id:ids.customer,branch_id:1,name:'Cliente de demostración',credit_limit:10000,wallet_enabled:true,wallet_balance:500}));
writeFileSync(filename,JSON.stringify({...access,userId:user.id},null,2),{mode:0o600});
console.log('Usuario y datos ficticios listos. Acceso guardado en .local-access.json (excluido de Git).');

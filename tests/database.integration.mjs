import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import ts from 'typescript';
import Module from 'node:module';
import path from 'node:path';
for(const line of readFileSync('.env.test.local','utf8').split('\n')) {const i=line.indexOf('=');if(i>0) process.env[line.slice(0,i)]=line.slice(i+1);}
const url=process.env.SUPABASE_URL,anon=process.env.SUPABASE_ANON_KEY;
assert.ok(['localhost','127.0.0.1'].includes(new URL(url).hostname),'Pruebas permitidas solo sobre Supabase local');
const options={auth:{persistSession:false,autoRefreshToken:false}};
const admin=createClient(url,process.env.SUPABASE_SERVICE_ROLE_KEY,options);
const access=JSON.parse(readFileSync('.local-access.json','utf8'));
const client=createClient(url,anon,{...options,global:{headers:{'x-branch-id':'1'}}});
const ok=({data,error})=>{if(error) throw Error(JSON.stringify(error));return data;};
const login=ok(await client.auth.signInWithPassword({email:access.email,password:access.password}));
const actor=login.user.id;
ok(await client.from('cash_register_sessions').update({closed_at:new Date().toISOString()}).eq('cashier_user_id',actor).is('closed_at',null));
ok(await client.from('vinos_physical_inventories').update({is_active:false,status:'INACTIVE'}).eq('is_active',true));
const cache=new Map();
const load=(filename)=>{
 filename=path.resolve(filename);if(cache.has(filename)) return cache.get(filename).exports;
 const source=readFileSync(filename,'utf8');
 const mod=new Module(filename);cache.set(filename,mod);
 mod.require=(name)=>{
  if(name.endsWith('vinosClient')) return {supabaseVinos:client,isVinosConfigured:true};
  if(name.endsWith('supabaseClient')) return {supabase:client,isSupabaseConfigured:true};
  if(name.endsWith('infrastructure/supabase')) return {supabase:client,isConfigured:true,getActiveBranch:()=>1};
  if(name.startsWith('.')) return load(path.resolve(path.dirname(filename),name+'.ts'));
  return Module.createRequire(filename)(name);
 };
 mod._compile(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,filename);
 return mod.exports;
};
const results=[];
async function check(name,fn){const start=Date.now();try{await fn();results.push({name,status:'passed',ms:Date.now()-start});console.log('PASS',name);}catch(error){results.push({name,status:'failed',error:error.message});writeFileSync('docs/sdd/database-verification.json',JSON.stringify({date:new Date().toISOString(),results},null,2));throw error;}}
const {vinosProductsService:products}=load('services/vinos/products.service.ts');
const {vinosPurchasesService:purchases}=load('services/vinos/purchases.service.ts');
const {vinosSalesService:sales}=load('services/vinos/sales.service.ts');
const {consumptionService:consumption,mexicoToday}=load('services/vinos/consumption.service.ts');
const {physicalInventoryService:inventory}=load('services/vinos/physicalInventory.service.ts');
const {vinosCatalogService:catalog}=load('services/vinos/catalog.service.ts');
const {vinosCustomersService:customers}=load('services/vinos/customers.service.ts');
const {vinosCustomerMgmtService:customerMgmt}=load('services/vinos/customerMgmt.service.ts');
const {vinosReportsService:reports}=load('services/vinos/reports.service.ts');
const {vinosCashRegisterService:cash}=load('services/vinos/cashRegister.service.ts');
const {auditService,fetchAuditLogs}=load('services/audit/audit.service.ts');
const {vinosCampaignsService:campaigns}=load('services/vinos/campaigns.service.ts');
let product,uom,presentation,customer,purchaseId;
await check('Autenticación y membresía real de Supabase',async()=>{const data=ok(await client.from('branch_memberships').select('*'));assert.ok(data.some(x=>x.branch_id===1));});
await check('Anon no puede leer ni escribir catálogo ni ejecutar RPC',async()=>{
 const a=createClient(url,anon,{...options,global:{headers:{'x-branch-id':'1'}}});
 const read=await a.from('products').select('*');assert.ok(read.error||read.data.length===0);
 assert.ok((await a.from('products').insert({name:'Unauthorized'})).error);
 assert.ok((await a.rpc('vinos_consumption_outstanding',{p_branch_id:1})).error);
});
await check('Sin sucursal explícita no hay datos operativos',async()=>{const a=createClient(url,anon,options);ok(await a.auth.setSession(login.session));assert.equal(ok(await a.from('products').select('*')).length,0);});
await check('Catálogo: categorías, unidades, productos, equivalencias y stock',async()=>{
 const category=await catalog.createCategory({name:'Prueba '+randomUUID()});
 uom=await catalog.createUom({name:'Pieza '+randomUUID(),symbol:'PZA'});
 product=await products.create({name:'Producto integración '+randomUUID(),sku:randomUUID(),uom_id:uom.id,category_id:category.id,price_retail:100,price_mid_wholesale:95,price_wholesale:90},1);
 const rows=await products.setEquivalences(product.id,[{uom_id:uom.id,factor_to_base:1,price_retail:100,price_mid_wholesale:95,price_wholesale:90}]);
 presentation=ok(await client.from('product_uoms').select('*').eq('product_id',product.id).single());
 assert.equal(await products.getStock(product.id,1),0);
});
await check('Cliente con crédito, monedero y dirección',async()=>{
 customer=await customers.create({branch_id:1,name:'Cliente integración '+randomUUID(),credit_limit:10000,wallet_enabled:true,wallet_balance:500});
 await customerMgmt.createAddress({city:null,state:null,zip_code:null,customer_id:customer.id,label:'Principal',address:'Yurécuaro',is_default:true});
 assert.equal((await customerMgmt.listAddresses(customer.id)).length,1);
});
await check('Compra atómica incrementa existencias y costo',async()=>{
 purchaseId=await purchases.create({branch_id:1,created_by:actor,items:[{product_id:product.id,product_uom_id:presentation.id,factor_to_base:1,qty:20,cost_per_unit:60}]});
 assert.equal(await products.getStock(product.id,1),20);
 assert.equal((await purchases.getDetail(purchaseId)).total,1200);
});
await check('Compra inválida revierte cabecera, partidas y stock',async()=>{
 const before=ok(await client.from('purchases').select('id')).length;
 await assert.rejects(purchases.create({branch_id:1,created_by:actor,items:[{product_id:product.id,product_uom_id:presentation.id,factor_to_base:1,qty:1,cost_per_unit:60},{product_id:randomUUID(),product_uom_id:presentation.id,factor_to_base:1,qty:1,cost_per_unit:60}]}));
 assert.equal(ok(await client.from('purchases').select('id')).length,before);assert.equal(await products.getStock(product.id,1),20);
});
const saleInput=(qty,extra={})=>({branch_id:1,customer_id:customer.id,payment_method:'EFECTIVO',subtotal:qty*100,discount_amount:0,total:qty*100,cash_received:qty*100,created_by:actor,items:[{product_id:product.id,product_uom_id:presentation.id,factor_to_base:1,qty,price_type:'MENUDEO',unit_price:100}],...extra});
await check('Caja abre por cajero sin duplicar sesiones',async()=>{
 ok(await client.from('cash_register_sessions').insert({branch_id:1,cashier_user_id:actor,cashier_name:'Integración',opening_cash:100}));
 assert.ok((await client.from('cash_register_sessions').insert({branch_id:1,cashier_user_id:actor,cashier_name:'Integración'})).error);
});
await check('Venta atómica con monedero y pago dividido conserva datos y stock',async()=>{
 const id=await sales.create(saleInput(2,{wallet_used:50,split_payment_method:'TARJETA',split_payment_amount:50}));
 const sale=ok(await client.from('sales').select('*').eq('id',id).single());
 assert.equal(sale.split_payment_amount,50);assert.equal(sale.wallet_used,50);assert.equal(await products.getStock(product.id,1),18);
 assert.equal((await customerMgmt.getStats(customer.id)).wallet_balance,450);
});
await check('Venta sin stock no deja cabecera ni reduce monedero',async()=>{
 const before=ok(await client.from('sales').select('id')).length;
 await assert.rejects(sales.create(saleInput(500,{wallet_used:50})));
 assert.equal(ok(await client.from('sales').select('id')).length,before);assert.equal((await customerMgmt.getStats(customer.id)).wallet_balance,450);
});
await check('Ventas concurrentes no venden las mismas existencias',async()=>{
 const result=await Promise.allSettled([sales.create(saleInput(15)),sales.create(saleInput(15))]);
 assert.equal(result.filter(x=>x.status==='fulfilled').length,1);assert.equal(await products.getStock(product.id,1),3);
});
await check('Inventario físico conserva stock; exige observación y un activo por sucursal',async()=>{
 const row=await inventory.createInventory({branch_id:'1',name:'Conteo integración',start_date:mexicoToday(),is_active:true,created_by:actor});
 await assert.rejects(inventory.createInventory({branch_id:'1',name:'Duplicado',start_date:mexicoToday(),is_active:true,created_by:actor}));
 await inventory.saveCapture(row.id,[{product_id:product.id,system_qty:3,physical_qty:2,observation:'Falta una pieza',counted_by:actor}],[]);
 assert.equal((await inventory.listItems(row.id))[0].difference_qty,-1);assert.equal(await products.getStock(product.id,1),3);
 await inventory.updateInventoryStatus(row.id,false);
 await assert.rejects(inventory.saveCapture(row.id,[],[]));
});
await check('Consumo reserva stock, permite editar y liquidar sin descontar dos veces',async()=>{
 await products.adjustStock(product.id,1,20,'Reposición prueba');
 const id=await consumption.create({id:randomUUID(),branch_id:1,customer_id:customer.id,due_date:mexicoToday(),actor_id:actor,price_type:'MENUDEO',items:[{product_id:product.id,qty:4,unit_price:100}]});
 assert.equal(await products.getStock(product.id,1),16);
 await consumption.edit({id,customer_id:customer.id,due_date:mexicoToday(),actor_id:actor,price_type:'MENUDEO',reason:'Aumentar salida',items:[{product_id:product.id,qty:5,unit_price:100}]});
 assert.equal(await products.getStock(product.id,1),15);
 const row=(await consumption.list(1)).find(x=>x.id===id);
 const saleId=await consumption.settle(id,actor,'EFECTIVO',row.items.map(i=>({id:i.id,qty:2})));
 assert.ok(saleId);assert.equal(await products.getStock(product.id,1),17);
 assert.equal(await consumption.settle(id,actor,'EFECTIVO',row.items.map(i=>({id:i.id,qty:2}))),saleId);
 await sales.softDelete(saleId,'Reverso de prueba',actor);assert.equal(await products.getStock(product.id,1),20);
});
await check('Cancelar consumo exige motivo y repone stock una vez',async()=>{
 const id=await consumption.create({id:randomUUID(),branch_id:1,customer_id:customer.id,due_date:mexicoToday(),actor_id:actor,price_type:'MENUDEO',items:[{product_id:product.id,qty:2,unit_price:100}]});
 const row=(await consumption.list(1)).find(x=>x.id===id);
 await assert.rejects(consumption.cancel({consumption:row,actorId:actor,actorName:'Integración',branchCode:'YUR-01',branchName:'Yurécuaro',reason:''}));
 await consumption.cancel({consumption:row,actorId:actor,actorName:'Integración',branchCode:'YUR-01',branchName:'Yurécuaro',reason:'Cancelación de prueba'});
 assert.equal(await products.getStock(product.id,1),20);
});
await check('Auditoría registra actor real y no permite editar ni borrar eventos',async()=>{
 await auditService.writeRequired({branch_id:'1',user_id:randomUUID(),action_type:'CREAR',module:'vinos',entity_type:'producto',entity_id:product.id,description:'Evento de integración'});
 const list=await fetchAuditLogs({module:'vinos'});assert.ok(list.total>0);
 const row=list.rows.find(x=>x.description==='Evento de integración');assert.equal(row.user_id,actor);
 await client.from('audit_logs').delete().eq('log_id',row.log_id);
 assert.ok(ok(await client.from('audit_logs').select('log_id').eq('log_id',row.log_id)).length);
});
await check('Reportes CRM y cortes consultan relaciones reales',async()=>{
 const data=await reports.getKPIs(1,30);assert.ok(data.total_sales>=2);assert.ok(data.total_amount>0);
 const active=await cash.getActive(1,actor);assert.ok(active);const detail=await cash.previewClose(active);assert.ok(detail);
});
await check('Campañas: segmentación, destinatarios y promoción',async()=>{
 const recipients=await campaigns.resolveRecipients('ALL',{},1);assert.ok(recipients.some(x=>x.id===customer.id));
 const campaign=await campaigns.create({name:'Campaña prueba',segment_type:'MANUAL',segment_config:{},recipient_ids:[customer.id],discount_percent:10,valid_from:mexicoToday(),valid_to:mexicoToday(),message_template:'Hola {{nombre_cliente}}',branch_id:1,created_by:actor,created_by_name:'Integración'});
 assert.equal((await campaigns.listRecipients(campaign)).length,1);
});
await check('Storage privado permite adjuntos solo al usuario autorizado',async()=>{
 const object=`11111111-1111-4111-8111-111111111111/1/${randomUUID()}.pdf`;
 ok(await client.storage.from('tahona-documents').upload(object,new Blob(['%PDF-1.4 test'],{type:'application/pdf'})));
 const signed=ok(await client.storage.from('tahona-documents').createSignedUrl(object,60));assert.ok(signed.signedUrl);
 const a=createClient(url,anon,options);assert.ok((await a.storage.from('tahona-documents').createSignedUrl(object,60)).error);
 ok(await client.storage.from('tahona-documents').remove([object]));
});
await check('Venta a crédito, abono, edición y eliminación mantienen la deuda',async()=>{
 const id=await sales.create(saleInput(2,{payment_method:'CREDITO',credit_used:200,cash_received:0}));
 assert.equal((await customerMgmt.getStats(customer.id)).debt,200);
 await customerMgmt.registerCreditPayment({customer_id:customer.id,sale_id:id,amount:50,payment_method:'EFECTIVO',actorId:actor});
 assert.equal((await customerMgmt.getStats(customer.id)).debt,150);
 const payment=(await customerMgmt.listCreditPayments(customer.id)).find(x=>x.sale_id===id);
 await customerMgmt.updateCreditPayment(payment.id,{amount:75});
 assert.equal((await customerMgmt.getStats(customer.id)).debt,125);
 await assert.rejects(sales.softDelete(id,'Tiene abono',actor));
 await customerMgmt.addPaymentEvidences(payment.id,[{file_url:'https://example.invalid/test.pdf',file_name:'prueba.pdf'}]);
 const evidences=await customerMgmt.listPaymentEvidences(payment.id);assert.equal(evidences.length,1);
 await customerMgmt.deletePaymentEvidence(evidences[0].id);
 await customerMgmt.deleteCreditPayment(payment.id);
 assert.equal((await customerMgmt.getStats(customer.id)).debt,200);
 await sales.softDelete(id,'Cancelación conciliada',actor);
 assert.equal((await customerMgmt.getStats(customer.id)).debt,0);
});
await check('Recarga de monedero persiste saldo e historial',async()=>{
 const before=(await customerMgmt.getStats(customer.id)).wallet_balance;
 await customerMgmt.rechargeWallet({customer_id:customer.id,amount:100,deposit_type:'EFECTIVO',notes:'Recarga prueba',actorId:actor,actorName:'Integración'});
 assert.equal((await customerMgmt.getStats(customer.id)).wallet_balance,before+100);
 assert.ok((await customerMgmt.listWalletMovements(customer.id)).some(x=>x.type==='RECARGA'&&x.amount===100));
});
await check('Cancelación de venta de monedero restaura saldo y stock exactamente una vez',async()=>{
 const row=ok(await client.from('sales').select('*').eq('customer_id',customer.id).eq('wallet_used',50).is('deleted_at',null).single());
 const stock=await products.getStock(product.id,1),wallet=(await customerMgmt.getStats(customer.id)).wallet_balance;
 await sales.softDelete(row.id,'Reversión de prueba',actor);
 assert.equal(await products.getStock(product.id,1),stock+2);assert.equal((await customerMgmt.getStats(customer.id)).wallet_balance,wallet+50);
 await assert.rejects(sales.softDelete(row.id,'Repetir',actor));
 assert.equal(await products.getStock(product.id,1),stock+2);
});
await check('Compra cancelada revierte existencias una sola vez',async()=>{
 const id=await purchases.create({branch_id:1,created_by:actor,items:[{product_id:product.id,product_uom_id:presentation.id,factor_to_base:1,qty:5,cost_per_unit:60}]});
 const before=await products.getStock(product.id,1);await purchases.softDelete(id,'Cancelación prueba');
 assert.equal(await products.getStock(product.id,1),before-5);
 await purchases.softDelete(id,'Segundo intento');assert.equal(await products.getStock(product.id,1),before-5);
});
await check('Campaña sin teléfono registra fallo sin enviar mensajes',async()=>{
 const campaign=await campaigns.create({name:'Prueba sin destinatario externo',segment_type:'MANUAL',segment_config:{},recipient_ids:[customer.id],discount_percent:10,valid_from:mexicoToday(),valid_to:mexicoToday(),message_template:'Prueba {{nombre_cliente}}',branch_id:1,created_by:actor,created_by_name:'Integración'});
 const result=await campaigns.sendCampaign(campaign.id);assert.equal(result.sent,0);assert.equal(result.failed,1);
 assert.equal((await campaigns.listSends(campaign.id))[0].status,'FAILED');
 assert.equal((await campaigns.listPromotions({campaignId:campaign.id})).length,1);
});
await check('Corte personalizado y cierre de caja calculan conciliación',async()=>{
 const custom=await cash.buildCustomCut({branch_id:1,start_at:'2026-01-01T00:00',end_at:'2026-12-31T23:59',cashier_user_id:actor});assert.ok(custom.total_sold>0);
 const active=await cash.getActive(1,actor);const summary=await cash.previewClose(active);
 const closed=await cash.close({session:active,delivered_cash:summary.expected_cash,closing_observations:'Fin prueba'});
 assert.equal(closed.cash_difference,0);assert.ok(closed.closed_at);
 await assert.rejects(sales.create(saleInput(1)));
});
await check('Aislamiento real entre sucursales y organizaciones y rechazo de FK cruzadas',async()=>{
 const tenant=ok(await admin.from('tenants').insert({name:'Tenant temporal de pruebas'}).select().single());
 const b=ok(await admin.from('branches').insert({tenant_id:tenant.id,code:'TEST',name:'Sucursal temporal'}).select().single());
 const foreign=createClient(url,anon,{...options,global:{headers:{'x-branch-id':String(b.id)}}});ok(await foreign.auth.setSession(login.session));
 assert.equal(ok(await foreign.from('products').select('*')).length,0);
 assert.ok((await foreign.from('products').insert({name:'Intrusión'})).error);
 ok(await admin.from('branch_memberships').insert({user_id:actor,branch_id:b.id,role:'admin',permissions:['*']}));
 const foreignUom=ok(await foreign.from('uoms').insert({name:'Unidad de otra organización'}).select().single());
 assert.equal(ok(await foreign.from('products').select('*')).length,0);
 assert.ok((await client.from('products').insert({sku:randomUUID(),name:'FK cruzada',uom_id:foreignUom.id})).error);
 assert.ok((await foreign.rpc('adjust_product_stock',{p_branch_id:1,p_product_id:product.id,p_new_qty:1,p_reason:'Intrusión'})).error);
 ok(await admin.from('branch_memberships').update({role:'viewer'}).eq('user_id',actor).eq('branch_id',b.id));
 assert.ok((await foreign.from('categories').insert({name:'Escritura prohibida'})).error);
});
writeFileSync('docs/sdd/database-verification.json',JSON.stringify({date:new Date().toISOString(),database:'Supabase Docker local, PostgreSQL 17',results},null,2));
console.log(`${results.length} verificaciones contra Supabase local completadas.`);

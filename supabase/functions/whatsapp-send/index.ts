import {createClient} from 'npm:@supabase/supabase-js@2';
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type,x-branch-id','Access-Control-Allow-Methods':'POST,OPTIONS'};
Deno.serve(async req=>{
 if(req.method==='OPTIONS') return new Response('ok',{headers:cors});
 const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,'Content-Type':'application/json'}});
 if(req.method!=='POST') return reply({error:'Método no permitido'},405);
 const authorization=req.headers.get('Authorization')??'';
 const client=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{global:{headers:{Authorization:authorization,'x-branch-id':req.headers.get('x-branch-id')??''}}});
 const {data:{user},error}=await client.auth.getUser();if(error||!user) return reply({error:'Inicia sesión'},401);
 const {data:allowed,error:permissionError}=await client.rpc('branch_has_permissions',{p_keys:['campanas.send']});
 if(permissionError||!allowed) return reply({error:'No tienes permiso para enviar campañas en esta sucursal'},403);
 let payload;try{payload=await req.json();}catch{return reply({error:'Solicitud inválida'},400);}
 if(!Array.isArray(payload.messages)||payload.messages.length>500) return reply({error:'Lista inválida'},400);
 const token=Deno.env.get('ULTRAMSG_TOKEN'),instance=Deno.env.get('ULTRAMSG_INSTANCE_ID');
 const results=[];
 for(const msg of payload.messages){
  const {data:send}=await client.from('campaign_sends').select('id,whatsapp_number,message_sent,status').eq('id',msg.id).maybeSingle();
  if(!send || send.status!=='PENDING'){results.push({id:msg.id,ok:false,error:'Envío no disponible'});continue;}
  if(!token||!instance){results.push({id:msg.id,ok:false,error:'Proveedor WhatsApp no configurado. No se envió ningún mensaje.'});continue;}
  try{
   const res=await fetch(`https://api.ultramsg.com/${encodeURIComponent(instance)}/messages/chat`,{method:'POST',body:new URLSearchParams({token,to:send.whatsapp_number,body:send.message_sent}),signal:AbortSignal.timeout(15000)});
   const json=await res.json();results.push({id:msg.id,ok:res.ok&&Boolean(json.sent),provider_message_id:String(json.id??''),error:json.error??null});
  }catch{results.push({id:msg.id,ok:false,error:'No se pudo conectar con WhatsApp'});}
 }
 return reply({results});
});

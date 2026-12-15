import {supabase,isConfigured,getActiveBranch} from '../../src/infrastructure/supabase';
export interface UploadedDocument {file_url:string;secure_url:string;public_id:string|null;resource_type:string;format:string|null;original_filename:string|null;bytes:number|null;}
export function validateDocumentFile(file:File) {
 const ext=file.name.split('.').pop()?.toLowerCase();
 if(!ext || !['jpg','jpeg','png','webp','pdf'].includes(ext)) throw new Error('Solo JPG, PNG, WEBP o PDF.');
 if(file.size>10*1024*1024) throw new Error('Archivo supera 10 MB.');
}
export async function refreshDocumentUrl(path:string|null, fallback:string):Promise<string> {
 if(!path) return fallback;
 const {data,error}=await supabase.storage.from('tahona-documents').createSignedUrl(path,3600);
 if(error) throw error;
 return data.signedUrl;
}
export const vinosDocumentUploadService = {
 isConfigured:()=>isConfigured,
 async upload(file:File,_payload:{branch_id?:string|null;customer_id?:string|null}):Promise<UploadedDocument> {
  validateDocumentFile(file);
  const branch=getActiveBranch();
  const {data:row,error:branchError}=await supabase.from('branches').select('tenant_id').eq('id',branch).single();
  if(branchError) throw branchError;
  const ext=file.name.split('.').pop()!.toLowerCase();
  const path=`${row.tenant_id}/${branch}/${crypto.randomUUID()}.${ext}`;
  const {error}=await supabase.storage.from('tahona-documents').upload(path,file,{contentType:file.type|| (ext==='pdf'?'application/pdf':`image/${ext==='jpg'?'jpeg':ext}`)});
  if(error) throw error;
  const url=await refreshDocumentUrl(path,'');
  return {file_url:url,secure_url:url,public_id:path,resource_type:'storage',format:ext,original_filename:file.name,bytes:file.size};
 },
 async delete(path:string,_resource_type='storage') {const {error}=await supabase.storage.from('tahona-documents').remove([path]);if(error) throw error;},
};

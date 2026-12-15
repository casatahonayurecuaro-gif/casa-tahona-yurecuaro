import { supabase, isConfigured, getActiveBranch } from '../../src/infrastructure/supabase';
export type AuditActionType = 'CREAR' | 'ACTUALIZAR' | 'ELIMINAR' | 'VENTA' | 'COMPRA';
export type AuditModule = 'materiales' | 'concretera' | 'transporteria' | 'vinos';
export type AuditEntityType = 'producto' | 'cliente' | 'proveedor' | 'venta' | 'compra' | 'nota_credito' | 'abono_credito' | 'campania' | 'produccion' | 'inventario';

export interface AuditLogInput {
  log_id?: string;
  branch_id: string;
  branch_name?: string | null;
  user_id: string;
  user_name?: string | null;
  action_type: AuditActionType;
  module: AuditModule;
  entity_type: AuditEntityType;
  entity_id: string;
  description: string;
  justification?: string | null;
  previous_data?: Record<string, unknown> | null;
  new_data?: Record<string, unknown> | null;
  timestamp?: string;
  ip_address?: string | null;
  user_agent?: string | null;
}

export interface AuditLogDocument extends AuditLogInput {
  log_id: string;
  timestamp: string;
  user_agent: string | null;
}

const createLogId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `audit-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

const buildAuditDocument = (input: AuditLogInput): AuditLogDocument => ({
  ...input,
  log_id: input.log_id ?? createLogId(),
  timestamp: input.timestamp ?? new Date().toISOString(),
  justification: input.justification?.trim() || null,
  previous_data: input.previous_data ?? null,
  new_data: input.new_data ?? null,
  ip_address: input.ip_address ?? null,
  user_agent: input.user_agent ?? (typeof navigator !== 'undefined' ? navigator.userAgent : null),
});

const postAuditDocument = async (document: AuditLogDocument) => {
  const {error} = await supabase.from('audit_logs').insert({...document, branch_id:String(getActiveBranch())});
  if(error) throw error;
  return true;
};

export const requiresAuditJustification = (actionType: AuditActionType) => {
  return actionType === 'ELIMINAR' || actionType === 'ACTUALIZAR';
};

export const requestAuditJustification = (message: string) => {
  if (typeof window === 'undefined') return null;
  const value = window.prompt(message);
  const normalized = value?.trim() ?? '';
  return normalized || null;
};

export const auditService = {
  isConfigured() {
    return isConfigured;
  },

  build(input: AuditLogInput) {
    return buildAuditDocument(input);
  },

  async writeRequired(input: AuditLogInput) {
    try {
      return await postAuditDocument(buildAuditDocument(input));
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error('No se pudo conectar con auditoria. Revisa la conexion y la disponibilidad de audit-log.');
      }
      throw error;
    }
  },

  async write(input: AuditLogInput) {
    try {
      const document = buildAuditDocument(input);
      return await postAuditDocument(document);
    } catch (error) {
      console.warn('Audit logging failed:', error);
      return false;
    }
  },

  enqueue(input: AuditLogInput) {
    const run = () => {
      void auditService.write(input);
    };

    if (typeof queueMicrotask === 'function') {
      queueMicrotask(run);
      return;
    }

    window.setTimeout(run, 0);
  },
};

export const logMaterialsAudit = (
  input: Omit<AuditLogInput, 'module'>
) => {
  auditService.enqueue({
    ...input,
    module: 'materiales',
  });
};

export const logConcreteraAudit = (
  input: Omit<AuditLogInput, 'module'>
) => {
  auditService.enqueue({
    ...input,
    module: 'concretera',
  });
};

export const logTransportAudit = (
  input: Omit<AuditLogInput, 'module'>
) => {
  auditService.enqueue({
    ...input,
    module: 'transporteria',
  });
};

export const logVinosAudit = (
  input: Omit<AuditLogInput, 'module'>
) => {
  auditService.enqueue({
    ...input,
    module: 'vinos',
  });
};

export interface AuditQueryParams {
  module?: AuditModule;
  branch_id?: string;
  action_type?: AuditActionType;
  entity_type?: AuditEntityType;
  user_id?: string;
  search?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  page_size?: number;
}

export interface AuditQueryRow {
  log_id: string;
  branch_id: string;
  branch_name: string | null;
  user_id: string;
  user_name: string | null;
  action_type: AuditActionType;
  module: AuditModule;
  entity_type: AuditEntityType;
  entity_id: string;
  description: string;
  justification: string | null;
  observation: string | null;
  previous_data?: Record<string, unknown> | null;
  new_data?: Record<string, unknown> | null;
  timestamp: string;
}

export const fetchAuditLogs = async (params: AuditQueryParams): Promise<{rows: AuditQueryRow[]; total:number; page:number; page_size:number}> => {
  const page=params.page??1, page_size=params.page_size??15;
  let query=supabase.from('audit_logs').select('*',{count:'exact'}).order('timestamp',{ascending:false});
  for(const key of ['module','branch_id','action_type','entity_type','user_id'] as const) if(params[key]) query=query.eq(key,params[key]!);
  if(params.date_from) query=query.gte('timestamp',params.date_from);
  if(params.date_to) query=query.lte('timestamp',params.date_to+'T23:59:59.999-06:00');
  if(params.search?.trim()) query=query.ilike('description',`%${params.search.trim().replace(/[\\%_]/g,'\\$&')}%`);
  const {data,error,count}=await query.range((page-1)*page_size,page*page_size-1);
  if(error) throw error;
  return {rows:(data??[]) as AuditQueryRow[],total:count??0,page,page_size};
};

export const logAuditForModule = (
  module: AuditModule,
  input: Omit<AuditLogInput, 'module'>
) => {
  auditService.enqueue({ ...input, module });
};

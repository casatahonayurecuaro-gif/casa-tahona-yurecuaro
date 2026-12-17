'use client';

import { useCallback, useEffect, useId, useState, type FormEvent, type ReactNode } from 'react';
import { Building2, ClipboardList, Eye, EyeOff, KeyRound, LoaderCircle, Pencil, Plus, Trash2, UsersRound, X } from 'lucide-react';
import type { User } from '../../types';
import LoadingState from '../common/LoadingState';
import ModalFrame from '../common/ModalFrame';
import Toast from '../common/Toast';
import {
  deleteRole, getConfiguration, saveBranch, saveEmployee, saveRole,
  type ConfigurationBranch, type ConfigurationEmployee, type ConfigurationRole, type ConfigurationSnapshot,
} from '../../services/configuration';
import { permissionGroups } from '../../services/configurationPermissions';

type Tab = 'branches' | 'roles' | 'employees' | 'activity';
type Editor =
  | { kind: 'branch'; branch?: ConfigurationBranch }
  | { kind: 'role'; role?: ConfigurationRole }
  | { kind: 'employee'; employee?: ConfigurationEmployee }
  | { kind: 'confirm'; title: string; text: string; label: string; save: () => Promise<unknown> };

const tabs = [
  ['branches', 'Sucursales', Building2], ['roles', 'Roles y permisos', KeyRound],
  ['employees', 'Empleados', UsersRound], ['activity', 'Actividad', ClipboardList],
] as const;

const actionStyle = 'ui-action inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-slate-700 hover:bg-brand-50';
const fieldStyle = 'ui-field w-full border border-slate-200 bg-white px-3 py-2';
const empty = { branches: [], roles: [], employees: [], activity: [] } satisfies ConfigurationSnapshot;

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="ui-field-label block space-y-1.5"><span className="block">{label}</span>{children}</label>;
}

function State({ active, off }: { active: boolean; off: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${active ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
      {active ? 'Activa' : off}
    </span>
  );
}

function SettingsTable({ headers, children }: { headers: string[]; children: ReactNode }) {
  return (
    <div className="ui-table-scroll">
      <table className="w-full min-w-[640px] text-left">
        <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
          <tr>{headers.map(label => <th key={label} scope="col" className="px-4 py-3">{label}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100 [&_td]:px-4 [&_td]:py-3">{children}</tbody>
      </table>
    </div>
  );
}

function SettingsDialog({ title, action, busy, error, wide, close, submit, children }: {
  title: string; action: string; busy: boolean; error: string; wide?: boolean;
  close: () => void; submit: (event: FormEvent<HTMLFormElement>) => void; children: ReactNode;
}) {
  const titleId = useId();
  return (
    <ModalFrame className="fixed inset-0 z-50 flex items-center">
      <form onSubmit={submit} aria-labelledby={titleId} className={`ui-panel flex w-full flex-col bg-white ${wide ? 'max-w-3xl' : 'max-w-lg'}`}>
        <header className="flex shrink-0 items-center justify-between gap-4 border-b px-5 py-4">
          <h2 id={titleId} className="text-lg">{title}</h2>
          <button type="button" className="ui-dismiss" aria-label="Cerrar" onClick={close} disabled={busy}><X size={18} /></button>
        </header>
        <div className="min-h-0 space-y-4 overflow-y-auto p-5">
          {error && <p className="ui-notice ui-notice-error" role="alert">{error}</p>}
          {children}
        </div>
        <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-4">
          <button type="button" className={actionStyle} onClick={close} disabled={busy}>Cancelar</button>
          <button type="submit" className="ui-primary" disabled={busy}>
            {busy && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}
            {busy ? 'Guardando…' : action}
          </button>
        </footer>
      </form>
    </ModalFrame>
  );
}

function ConfigurationEditor({ editor, data, close, complete }: {
  editor: Editor; data: ConfigurationSnapshot; close: () => void; complete: () => void;
}) {
  const role = editor.kind === 'role' ? editor.role : undefined;
  const employee = editor.kind === 'employee' ? editor.employee : undefined;
  const branch = editor.kind === 'branch' ? editor.branch : undefined;
  const [permissions, setPermissions] = useState<string[]>(role?.permissions ?? []);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const toggle = (module: string, action: string, checked: boolean) => {
    const key = `${module}.${action}`;
    setPermissions(previous => {
      if (!checked && action === 'view') return previous.filter(permission => !permission.startsWith(`${module}.`));
      if (!checked) return previous.filter(permission => permission !== key);
      return [...new Set([...previous, key, `${module}.view`])];
    });
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const value = (key: string) => String(form.get(key) ?? '').trim();
    setError('');
    setBusy(true);
    try {
      switch (editor.kind) {
        case 'branch':
          await saveBranch({ id: branch?.id, name: value('name'), code: value('code'), address: value('address'), is_active: branch?.is_active ?? true });
          break;
        case 'role':
          if (!permissions.length) throw new Error('Selecciona al menos un permiso para este rol.');
          await saveRole({ id: role?.id, name: value('name'), description: value('description'), permissions });
          break;
        case 'employee': {
          const branchIds = form.getAll('branch').map(Number);
          if (!branchIds.length) throw new Error('Asigna al menos una sucursal al empleado.');
          await saveEmployee({
            id: employee?.user_id, full_name: value('name'), username: value('username'),
            password: String(form.get('password') ?? ''), phone: value('phone'), position: value('position'),
            role_id: value('role'), branch_ids: branchIds, active: employee?.active ?? true,
          });
          break;
        }
        case 'confirm': await editor.save();
      }
      complete();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'No se pudo completar la operación.');
    } finally {
      setBusy(false);
    }
  }

  const title = editor.kind === 'confirm' ? editor.title
    : editor.kind === 'branch' ? branch ? 'Editar sucursal' : 'Nueva sucursal'
      : editor.kind === 'role' ? role ? 'Editar rol' : 'Nuevo rol'
        : employee ? 'Editar empleado' : 'Nuevo empleado';

  return (
    <SettingsDialog title={title} action={editor.kind === 'confirm' ? editor.label : 'Guardar'}
      busy={busy} error={error} wide={editor.kind === 'role'} close={close} submit={submit}>
      {editor.kind === 'confirm' && <p className="text-sm leading-relaxed text-slate-700">{editor.text}</p>}
      {editor.kind === 'branch' && <>
        <Field label="Nombre"><input name="name" className={fieldStyle} required maxLength={100} defaultValue={branch?.name} /></Field>
        <Field label="Código de sucursal"><input name="code" className={fieldStyle} required minLength={2} maxLength={20} pattern="[A-Za-z0-9][A-Za-z0-9\-]{1,19}" defaultValue={branch?.code} placeholder="Ej. YUR-02" /></Field>
        <Field label="Dirección"><textarea name="address" className={fieldStyle} maxLength={250} rows={2} defaultValue={branch?.address} /></Field>
      </>}
      {editor.kind === 'role' && <>
        <Field label="Nombre del rol"><input name="name" className={fieldStyle} required maxLength={80} defaultValue={role?.name} /></Field>
        <Field label="Descripción"><input name="description" className={fieldStyle} maxLength={250} defaultValue={role?.description} /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          {permissionGroups.map(group => (
            <fieldset key={group.module} className="rounded-xl border border-slate-200 px-3 pb-2">
              <legend className="px-1 text-sm font-semibold">{group.label}</legend>
              {group.actions.map(([action, label]) => (
                <label key={action} className="flex min-h-9 cursor-pointer items-center gap-2 py-1 text-sm text-slate-700">
                  <input type="checkbox" className="h-4 w-4 accent-brand-700" checked={permissions.includes(`${group.module}.${action}`)}
                    onChange={event => toggle(group.module, action, event.target.checked)} />
                  {label}
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      </>}
      {editor.kind === 'employee' && <>
        <Field label="Nombre completo"><input name="name" autoComplete="name" className={fieldStyle} required maxLength={120} defaultValue={employee?.full_name} /></Field>
        <Field label="Usuario"><input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} className={fieldStyle} required minLength={3} maxLength={employee?.username?.includes('@') ? 254 : 50} defaultValue={employee?.username} /></Field>
        {!employee && <Field label="Contraseña inicial"><input name="password" type="password" className={fieldStyle} required minLength={10} maxLength={72} autoComplete="new-password" /></Field>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Teléfono"><input name="phone" type="tel" className={fieldStyle} maxLength={40} defaultValue={employee?.phone} /></Field>
          <Field label="Puesto"><input name="position" className={fieldStyle} maxLength={100} defaultValue={employee?.position} /></Field>
        </div>
        <Field label="Rol"><select name="role" className={fieldStyle} required defaultValue={employee?.role_id ?? ''}>
          <option value="" disabled>Selecciona un rol</option>
          {data.roles.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
        </select></Field>
        <fieldset className="rounded-xl border border-slate-200 px-3 pb-2">
          <legend className="px-1 text-sm font-semibold">Sucursales asignadas</legend>
          {data.branches.map(option => <label key={option.id} className="flex min-h-9 items-center gap-2 py-1 text-sm">
            <input type="checkbox" name="branch" value={option.id} defaultChecked={employee?.branch_ids.includes(option.id)}
              className="h-4 w-4 accent-brand-700" />
            {option.name}{!option.is_active && ' · Oculta'}
          </label>)}
        </fieldset>
      </>}
    </SettingsDialog>
  );
}

export default function ConfigurationScreen({ selectedBranchId, currentUser }: {
  selectedBranchId: string; currentUser: User;
}) {
  const [tab, setTab] = useState<Tab>('branches');
  const [data, setData] = useState<ConfigurationSnapshot>(empty);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try { setData(await getConfiguration()); }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'No se pudo cargar la configuración.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load, selectedBranchId]);

  function complete() {
    setEditor(null);
    setSaved(true);
    window.dispatchEvent(new Event('tahona:refresh-access'));
    void load();
  }

  return (
    <div className="ui-screen-stack gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Secciones de configuración" className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1.5">
          {tabs.map(([key, text, Icon]) => (
            <button type="button" key={key} onClick={() => setTab(key)} aria-pressed={tab === key}
              className={`ui-action inline-flex items-center gap-2 px-3 py-2 ${tab === key ? 'bg-brand-100 text-brand-800' : 'text-slate-600 hover:bg-slate-50'}`}>
              <Icon size={16} aria-hidden="true" />{text}
            </button>
          ))}
        </nav>
        {tab !== 'activity' && (
          <button type="button" className="ui-primary" disabled={loading || Boolean(error) || (tab === 'employees' && !data.roles.length)}
            onClick={() => setEditor({ kind: tab === 'branches' ? 'branch' : tab === 'roles' ? 'role' : 'employee' })}>
            <Plus size={18} aria-hidden="true" />{tab === 'branches' ? 'Nueva sucursal' : tab === 'roles' ? 'Nuevo rol' : 'Nuevo empleado'}
          </button>
        )}
      </div>

      {saved && <Toast type="success" message="Cambios guardados." onClose={() => setSaved(false)} />}
      {error && <p className="ui-notice ui-notice-error" role="alert">{error}</p>}
      <section className="ui-panel ui-fill overflow-hidden border bg-white">
        {loading ? <LoadingState label="Cargando configuración…" compact /> : !error && <>
          {tab === 'branches' && <SettingsTable headers={['Sucursal', 'Código', 'Dirección', 'Estado', 'Acciones']}>
            {data.branches.map(branch => <tr key={branch.id}>
              <td><strong>{branch.name}</strong>{branch.id === Number(selectedBranchId) && <span className="ml-2 text-xs text-slate-600">Actual</span>}</td>
              <td>{branch.code}</td><td>{branch.address || '—'}</td>
              <td><State active={branch.is_active} off="Oculta" /></td>
              <td><div className="flex flex-wrap gap-2">
                <button type="button" className={actionStyle} onClick={() => setEditor({ kind: 'branch', branch })}><Pencil size={14} /> Editar</button>
                <button type="button" className={actionStyle} disabled={branch.id === Number(selectedBranchId)}
                  title={branch.id === Number(selectedBranchId) ? 'Cambia de sucursal para ocultar la actual' : undefined}
                  onClick={() => setEditor({
                    kind: 'confirm', title: branch.is_active ? 'Ocultar sucursal' : 'Reactivar sucursal',
                    text: branch.is_active ? `${branch.name} dejará de estar disponible en el selector y conservará su historial.` : `${branch.name} volverá a estar disponible para el personal asignado.`,
                    label: branch.is_active ? 'Ocultar' : 'Reactivar', save: () => saveBranch({ ...branch, is_active: !branch.is_active }),
                  })}>
                  {branch.is_active ? <EyeOff size={14} /> : <Eye size={14} />}{branch.is_active ? 'Ocultar' : 'Reactivar'}
                </button>
              </div></td>
            </tr>)}
          </SettingsTable>}

          {tab === 'roles' && <SettingsTable headers={['Rol', 'Descripción', 'Permisos', 'Acciones']}>
            <tr><td><strong>Administrador</strong></td><td>Control de toda la organización.</td><td>Acceso completo</td><td><span className="text-slate-500">Rol del sistema</span></td></tr>
            {data.roles.map(role => <tr key={role.id}>
              <td><strong>{role.name}</strong></td><td>{role.description || '—'}</td><td>{role.permissions.length}</td>
              <td><div className="flex flex-wrap gap-2">
                <button type="button" className={actionStyle} onClick={() => setEditor({ kind: 'role', role })}><Pencil size={14} /> Editar</button>
                <button type="button" className={actionStyle} onClick={() => setEditor({
                  kind: 'confirm', title: 'Eliminar rol', text: `Se eliminará el rol «${role.name}». Los roles asignados deben reasignarse primero.`,
                  label: 'Eliminar', save: () => deleteRole(role.id),
                })}><Trash2 size={14} /> Eliminar</button>
              </div></td>
            </tr>)}
          </SettingsTable>}

          {tab === 'employees' && <>
            {!data.roles.length && <p className="m-3 rounded-lg bg-brand-50 px-4 py-3 text-sm text-brand-800">Crea un rol personalizado para poder añadir empleados.</p>}
            <SettingsTable headers={['Empleado', 'Usuario', 'Rol', 'Sucursales', 'Estado', 'Acciones']}>
              <tr><td><strong>{currentUser.name}</strong><p className="text-xs text-slate-600">Tu cuenta</p></td><td>{currentUser.username}</td><td>Administrador</td><td>Organización</td><td><State active off="Baja" /></td><td>Cuenta del sistema</td></tr>
              {data.employees.map(employee => <tr key={employee.user_id}>
                <td><strong>{employee.full_name}</strong><p className="text-xs text-slate-600">{employee.position || '—'}</p></td>
                <td>{employee.username || '—'}</td>
                <td>{data.roles.find(role => role.id === employee.role_id)?.name ?? '—'}</td>
                <td>{data.branches.filter(branch => employee.branch_ids.includes(branch.id)).map(branch => branch.name).join(', ')}</td>
                <td><State active={employee.active} off="Baja" /></td>
                <td><div className="flex flex-wrap gap-2">
                  <button type="button" className={actionStyle} onClick={() => setEditor({ kind: 'employee', employee })}><Pencil size={14} /> Editar</button>
                  <button type="button" className={actionStyle} onClick={() => setEditor({
                    kind: 'confirm', title: employee.active ? 'Dar de baja' : 'Reactivar empleado',
                    text: employee.active ? `${employee.full_name} perderá acceso a sus sucursales. Su historial se conserva.` : `${employee.full_name} recuperará los accesos asignados.`,
                    label: employee.active ? 'Dar de baja' : 'Reactivar',
                    save: () => saveEmployee({ ...employee, id: employee.user_id, active: !employee.active }),
                  })}>{employee.active ? 'Dar de baja' : 'Reactivar'}</button>
                </div></td>
              </tr>)}
            </SettingsTable>
          </>}

          {tab === 'activity' && (data.activity.length ? <SettingsTable headers={['Fecha', 'Administrador', 'Elemento', 'Acción']}>
            {data.activity.map(item => {
              const name = item.entity === 'Sucursal' ? data.branches.find(branch => String(branch.id) === item.target_id)?.name
                : item.entity === 'Rol' ? data.roles.find(role => role.id === item.target_id)?.name
                  : data.employees.find(employee => employee.user_id === item.target_id)?.full_name;
              return <tr key={item.id}>
                <td>{new Date(item.created_at).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}</td>
                <td>{item.actor_name}</td>
                <td><strong>{name || item.target_id}</strong><p className="text-xs text-slate-600">{item.entity}</p></td>
                <td>{item.action}</td>
              </tr>;
            })}
          </SettingsTable> : <div className="ui-list-empty text-sm text-slate-500">Aún no hay cambios de configuración.</div>)}
        </>}
      </section>
      {editor && <ConfigurationEditor editor={editor} data={data} close={() => setEditor(null)} complete={complete} />}
    </div>
  );
}

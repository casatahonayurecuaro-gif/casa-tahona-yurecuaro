'use client';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, ChevronRight, LogOut, MapPin, Menu, X } from 'lucide-react';
import WorkspaceSkeleton from './WorkspaceSkeleton';
import { useOverlayFocus } from '../../components/common/useOverlayFocus';
import LoginScreen from '../../components/Auth/LoginScreen';
import VinosConsumptionAlerts from '../../components/Vinos/VinosConsumptionAlerts';
import { supabase, isConfigured, setActiveBranch } from '../infrastructure/supabase';
import { authService } from '../../services/auth/auth.service';
import { Branch, Role, User } from '../../types';
import { modules } from './modules';
import { permissionGroups } from '../../services/configurationPermissions';
import { ModuleContext } from './ModuleContent';

type Membership = { branch_id: number; role: string; permissions: string[]; configuration_role_id: string | null; fullName?: string; username?: string; branch: {id: number; code: string; name: string; address: string; is_active: boolean} };
export default function TahonaApp({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [branchId, setBranchId] = useState<number | null>(null);
  const [loading, setLoading] = useState(isConfigured);
  const [error, setError] = useState('');
  const [menu, setMenu] = useState(false);
  const [login, setLogin] = useState('');
  const sidebar = useRef<HTMLElement>(null);
  const closeMenu = useCallback(() => setMenu(false), []);
  useOverlayFocus(sidebar, menu, closeMenu);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onResize = () => { if (desktop.matches) closeMenu(); };
    desktop.addEventListener('change', onResize);
    return () => desktop.removeEventListener('change', onResize);
  }, [closeMenu]);
  useEffect(() => {
    if (!isConfigured) return;
    let alive = true;
    let generation = 0;
    const load = async () => {
      const version = ++generation;
      try {
        const {data: {session}} = await supabase.auth.getSession();
        if (!session) { if (alive && generation === version) {setUser(null); setActiveBranch(null); setBranchId(null); setMemberships([]);} return; }
        const [membersResult, permissionsResult] = await Promise.all([
          supabase.from('branch_memberships')
            .select('branch_id,role,configuration_role_id,permissions,branch:branches(id,code,name,address,is_active)')
            .eq('user_id', session.user.id).eq('active', true),
          supabase.rpc('configuration_effective_permissions'),
        ]);
        if (membersResult.error) throw membersResult.error;
        if (permissionsResult.error) throw permissionsResult.error;
        const assignments = new Map<number, { permissions: string[]; full_name: string | null; username: string | null }>(
          (permissionsResult.data ?? []).map(row => [row.branch_id, row]),
        );
        const rows = ((membersResult.data ?? []) as unknown as Membership[])
          .filter(row => row.branch?.is_active && assignments.has(row.branch_id))
          .map(row => {
            const assignment = assignments.get(row.branch_id)!;
            return { ...row, permissions: assignment.permissions, fullName: assignment.full_name ?? undefined, username: assignment.username ?? undefined };
          });
        if (!rows.length) throw new Error('Tu usuario no tiene sucursales autorizadas. Solicita acceso al administrador.');
        if (!alive || version !== generation) return;
        const saved = Number(sessionStorage.getItem('casa-tahona-branch'));
        const selected = rows.find(row => row.branch_id === saved) ?? rows[0];
        setMemberships(rows); setBranchId(selected.branch_id); setActiveBranch(selected.branch_id); setLogin(selected.username || session.user.email || '');
        setUser({id:session.user.id,authUserId:session.user.id,email:session.user.email,name:selected.fullName || session.user.user_metadata.full_name || session.user.email || 'Usuario',username:selected.username || session.user.email || '',role:selected.role === 'admin' ? Role.ADMIN : Role.CAJERO,active:true,businessUnits:['vinos'],allowedBranchDbIds:rows.map(row=>row.branch_id),permissions:selected.permissions,configurationRole:Boolean(selected.configuration_role_id)});
        setError('');
      } catch (e) { if (alive && generation === version) {setError(e instanceof Error ? e.message : 'No se pudo cargar la sesión.');setUser(null);} }
      finally { if (alive && generation === version) setLoading(false); }
    };
    void load();
    const {data:{subscription}} = supabase.auth.onAuthStateChange(() => { setTimeout(() => {if (alive) void load();}, 0); });
    const refresh = () => { void load(); };
    window.addEventListener('tahona:refresh-access', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      alive = false;
      subscription.unsubscribe();
      window.removeEventListener('tahona:refresh-access', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  const selected = memberships.find(row => row.branch_id === branchId);
  const available = selected ? modules.filter(module => {
    const administrator = selected.role === 'admin' && !selected.configuration_role_id;
    if (module.path === '/configuracion') return administrator;
    if (administrator) return true;
    if (selected.configuration_role_id) {
      const group = permissionGroups.find(item => item.path === module.path);
      return group && selected.permissions.includes(`${group.module}.view`);
    }
    return selected.permissions.includes('*') || selected.permissions.includes(module.path);
  }) : [];
  const initialModule = available[0]?.path;
  useEffect(() => {
    if (pathname === '/vinos/ventas' && initialModule && initialModule !== pathname) router.replace(initialModule);
  }, [pathname, initialModule, router]);

  if (loading) return <WorkspaceSkeleton />;
  if (!user || !selected) {
    return <LoginScreen isSupabaseConfigured={isConfigured} error={error} onLogin={async (identifier, password) => {
      await authService.signIn(identifier, password);
    }} />;
  }
  const branches: Branch[] = memberships.map(({branch}) => ({id:String(branch.id), dbId:branch.id,code:branch.code,name:branch.name,address:branch.address,isActive:branch.is_active,businessUnit:'VINOS'}));
  const active = available.find(module => module.path === pathname);
  const changeBranch = (id: number) => {
    const membership = memberships.find(row => row.branch_id === id);
    if (!membership) return;
    setActiveBranch(id); setBranchId(id); sessionStorage.setItem('casa-tahona-branch',String(id));
    setLogin(membership.username || user.email || '');
    setUser({...user,username:membership.username || user.email || '',role:membership.role==='admin'?Role.ADMIN:Role.CAJERO,permissions:membership.permissions,configurationRole:Boolean(membership.configuration_role_id)});
  };
  const groups = [
    { label: 'Operación', items: modules.slice(0, 6) },
    { label: 'Gestión', items: modules.slice(6, 10) },
    { label: 'Sistema', items: modules.slice(10) },
  ];
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('');

  return (
    <div className="ui-shell">
      <a className="ui-skip" href="#main-content">Saltar al contenido</a>
      {menu && <div className="ui-nav-scrim" aria-hidden="true" onClick={closeMenu} />}
      <aside
        id="tahona-sidebar"
        ref={sidebar}
        className={menu ? 'ui-sidebar is-open' : 'ui-sidebar'}
        data-ui-layer={menu ? '' : undefined}
        role={menu ? 'dialog' : undefined}
        aria-modal={menu || undefined}
        aria-label={menu ? 'Menú principal' : undefined}
        tabIndex={-1}
      >
        <div className="ui-sidebar-brand">
          <div className="ui-brand-mark"><img src="/brand/casa-tahona-icon.png" alt="" width={36} height={36} /></div>
          <div><p>Casa Tahona</p><span>{selected.branch.name}</span></div>
          <button type="button" className="ui-sidebar-close" aria-label="Cerrar menú" onClick={closeMenu}><X size={20} /></button>
        </div>
        <nav className="ui-nav" aria-label="Módulos de Casa Tahona">
          {groups.map(({ label, items }) => {
            const visible = items.filter(module => available.some(item => item.path === module.path));
            if (!visible.length) return null;
            return (
              <div className="ui-nav-group" key={label}>
                <p>{label}</p>
                {visible.map(({ path, label, icon: Icon }) => (
                  <Link key={path} href={path} onNavigate={closeMenu} aria-current={active?.path === path ? 'page' : undefined}>
                    <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
                    <span>{label}</span>
                    {active?.path === path && <ChevronRight className="ui-nav-chevron" size={14} aria-hidden="true" />}
                  </Link>
                ))}
              </div>
            );
          })}
        </nav>
        <div className="ui-sidebar-footer">
          <div className="ui-avatar" aria-hidden="true">{initials}</div>
          <div className="ui-sidebar-account"><strong>{user.name}</strong><span>{login}</span></div>
          <button type="button" aria-label="Cerrar sesión" title="Cerrar sesión" onClick={() => void authService.signOut().catch(e => setError(e.message))}>
            <LogOut size={18} aria-hidden="true" />
          </button>
        </div>
      </aside>
      <div className="ui-workspace">
        <header className="ui-topbar">
          <div className="ui-topbar-title">
            <button type="button" className="ui-menu-button" aria-label="Abrir menú" aria-expanded={menu} aria-controls="tahona-sidebar" onClick={() => setMenu(true)}><Menu size={22} /></button>
            <div><span>{groups.find(group => group.items.some(item => item.path === active?.path))?.label ?? 'Casa Tahona'}</span>
              <h1>{active?.label ?? 'Casa Tahona'}</h1>
            </div>
          </div>
          <label className="ui-branch">
            <MapPin size={16} aria-hidden="true" />
            <span>Sucursal</span>
            <select aria-label="Sucursal" value={branchId ?? ''} onChange={event => changeBranch(Number(event.target.value))}>
              {branches.map(branch => <option key={branch.id} value={branch.dbId}>{branch.name}</option>)}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>
        </header>
        <main id="main-content" className="ui-main" tabIndex={-1}>
          {error && <p role="alert" className="ui-notice ui-notice-error">{error}</p>}
          {active?.path !== '/vinos/consumo' && available.some(module => module.path === '/vinos/consumo') && (
            <VinosConsumptionAlerts key={branchId} branchCode={selected.branch.code} onOpen={() => router.push('/vinos/consumo')} />
          )}
          <ModuleContext.Provider value={{ user, branches, selectedBranchId: String(selected.branch_id), available }}>
            {children}
          </ModuleContext.Provider>
        </main>
      </div>
    </div>
  );
}

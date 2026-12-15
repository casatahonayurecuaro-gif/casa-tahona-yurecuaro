'use client';

import { createContext, useContext } from 'react';
import type { Branch, User } from '../../types';
import type { modules } from './modules';

export const ModuleContext = createContext<{
  user: User;
  branches: Branch[];
  selectedBranchId: string;
  available: readonly (typeof modules)[number][];
} | null>(null);

export default function ModuleContent({ path }: { path: string }) {
  const context = useContext(ModuleContext);
  if (!context) return null;

  const { user, branches, selectedBranchId, available } = context;
  const Screen = available.find(module => module.path === path)?.component;
  if (!Screen) {
    return (
      <div className="rounded-2xl border bg-white p-8">
        <h2 className="font-bold">Módulo no disponible</h2>
        <p className="mt-2 text-sm text-slate-500">Selecciona un módulo autorizado en el menú.</p>
      </div>
    );
  }

  return (
    <div className="ui-module">
      <Screen key={selectedBranchId} selectedBranchId={selectedBranchId} branches={branches} currentUser={user} />
    </div>
  );
}

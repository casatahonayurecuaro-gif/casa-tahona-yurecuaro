'use client';

import { usePathname } from 'next/navigation';
import LoadingState from '../../components/common/LoadingState';

export default function ModuleSkeleton({ label = 'Cargando módulo…' }: { label?: string }) {
  const pathname = usePathname();
  const layout = pathname === '/vinos/ventas' ? 'checkout'
    : pathname === '/vinos/reportes' ? 'dashboard'
      : pathname === '/vinos/corte-personalizado' ? 'form' : 'table';

  return <LoadingState label={label} layout={layout} />;
}

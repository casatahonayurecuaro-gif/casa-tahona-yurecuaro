'use client';
import WorkspaceSkeleton from './WorkspaceSkeleton';
import dynamic from 'next/dynamic';
import type { ReactNode } from 'react';

const TahonaApp = dynamic(() => import('./TahonaApp'), {
  ssr: false,
  loading: WorkspaceSkeleton,
});

export default function ClientApp({ children }: { children: ReactNode }) {
  return <TahonaApp>{children}</TahonaApp>;
}

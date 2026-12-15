import type { Metadata } from 'next';
import './globals.css';
import './interface.css';
import ClientApp from '@/src/application/ClientApp';
export const metadata: Metadata = { title: 'Casa Tahona · Yurécuaro', description: 'Administración de Casa Tahona por sucursal' };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="es-MX"><body><ClientApp>{children}</ClientApp></body></html>; }

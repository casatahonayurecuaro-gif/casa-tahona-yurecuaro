import type { Metadata } from 'next';
import './globals.css';
import './interface.css';
import ClientApp from '@/src/application/ClientApp';
export const metadata: Metadata = { title: 'Casa Tahona · Yurécuaro', description: 'Administración de Casa Tahona por sucursal', icons: { icon: [{ url: '/brand/favicon.png', type: 'image/png', sizes: '48x48' }], apple: '/brand/apple-touch-icon.png' } };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="es-MX"><body><ClientApp>{children}</ClientApp></body></html>; }

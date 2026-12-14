import type { ReactNode } from 'react';
import '../src/index.css';
import { appPath } from '../src/lib/basePath';
import { ClientRoot } from './ClientRoot';

// Head tags as index.html has them.
export const metadata = { title: 'Vodafone Qatar DXP', description: 'Vodafone Qatar Digital Experience Platform - customer, sales, support and order workspaces for retail and back-office agents.', icons: { icon: '/favicon.svg' } };
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#e60000' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Figtree is self-hosted in public/fonts (no Google Fonts request), so the app looks the same offline, including the Android app. */}
        <link href={appPath('/fonts/figtree.css')} rel="stylesheet" />
      </head>
      <body>
        <div id="root">
          <ClientRoot>{children}</ClientRoot>
        </div>
      </body>
    </html>
  );
}

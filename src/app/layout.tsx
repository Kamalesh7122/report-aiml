import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'AIML Progress Report',
  description: 'Daily progress tracking for the AIML Department',
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#0d1530',
              color: '#e2e8f0',
              border: '1px solid rgba(0,212,255,0.2)',
              borderRadius: '12px',
              fontSize: '14px',
            },
            success: {
              iconTheme: { primary: '#10b981', secondary: '#0d1530' },
            },
            error: {
              iconTheme: { primary: '#f43f8e', secondary: '#0d1530' },
            },
          }}
        />
      </body>
    </html>
  );
}

import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import Script from 'next/script';
import { MAP_API_KEY } from '@/lib/config';

export const metadata: Metadata = {
  title: 'RoutePro',
  description: 'Intelligent Route Optimization powered by AI',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href={`https://apis.mapmyindia.com/advancedmaps/v1/${MAP_API_KEY}/map_style.css?v=1.5`} />
      </head>
      <body className="font-body antialiased">
        {children}
        <Toaster />
        <Script src={`https://apis.mapmyindia.com/advancedmaps/v1/${MAP_API_KEY}/map_load?v=1.5`} strategy="beforeInteractive" />
      </body>
    </html>
  );
}

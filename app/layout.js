import '@fontsource/caveat/400.css';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/special-elite/400.css';
import './globals.css';
import Splash from '@/components/Splash';

export const metadata = { title: 'Love Letter', description: 'Write a love letter and share it as a link.' };
export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body><Splash />{children}</body>
    </html>
  );
}

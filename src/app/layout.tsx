import '@/styles/globals.css';
import { CalendarProvider } from '@/store/CalendarContext';

export const viewport = {
  themeColor: '#F5F4F0',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      </head>
      <body>
        <CalendarProvider>{children}</CalendarProvider>
      </body>
    </html>
  );
}

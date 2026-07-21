import { ScrollViewStyleReset } from "expo-router/html";
import { type PropsWithChildren } from "react";

/**
 * Root HTML for every web page during static rendering (web only — this file has
 * no effect on native). We use it to add PWA metadata: the manifest, theme color,
 * Apple home-screen tags, the icon, and a script that registers the service worker
 * so the app is installable on phones and desktops.
 */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"
        />

        <title>Qur'an Chat</title>
        <meta
          name="description"
          content="Ask questions and explore the Qur'an with grounded answers, a beautiful reader with audio, prayer times, and a community of learners."
        />

        {/* PWA */}
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#0B1F1A" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />

        {/* iOS home-screen app */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Qur'an Chat" />
        <link rel="apple-touch-icon" href="/icon.svg" />
        <meta name="mobile-web-app-capable" content="yes" />

        {/* Keep the native-like dark background while the SPA boots */}
        <style dangerouslySetInnerHTML={{ __html: BOOT_CSS }} />

        {/* Register the service worker (installability + offline shell) */}
        <script dangerouslySetInnerHTML={{ __html: SW_REGISTER }} />

        <ScrollViewStyleReset />
      </head>
      <body>{children}</body>
    </html>
  );
}

const BOOT_CSS = `
html, body { background-color: #0B1F1A; }
body { overscroll-behavior-y: none; }
`;

const SW_REGISTER = `
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js').catch(function () {});
  });
}
`;

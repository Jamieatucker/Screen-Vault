import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { PwaHeadLinks } from "@/components/organisms/PwaHeadLinks";
import { ServiceWorkerRegister } from "@/components/organisms/ServiceWorkerRegister";
import { APP_NAME } from "@/lib/constants";
import "./globals.css";
import "./theme-overrides.css";

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} · Media Tracker`,
    template: `%s · ${APP_NAME}`,
  },
  description: "Track anime, TV shows, and movies across watching, completed, on hold, dropped, and plan to watch shelves.",
  applicationName: APP_NAME,
  manifest: "./manifest.json",
  icons: {
    icon: "./icon-192.png",
    apple: "./icon-192.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0076B6",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="./manifest.json" />
        <link rel="icon" href="./icon-192.png" />
        <link rel="apple-touch-icon" href="./icon-192.png" />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('screenvault.theme.v1');if(t){document.documentElement.dataset.theme=t;}}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-dvh bg-lions-navy text-lions-white">
        <PwaHeadLinks />
        <ServiceWorkerRegister />
        {children}
        <footer className="mx-auto max-w-5xl px-4 pb-8 text-xs text-lions-silver">
          Catalog data from Jikan or Tenrai, TV Maze, and Free Movie DB. Movie details may come from Wikipedia and Wikidata when Free Movie DB is down. TV Maze data is CC BY-SA.
        </footer>
      </body>
    </html>
  );
}

import type {
  Metadata,
  Viewport
} from "next";

import type {
  ReactNode
} from "react";

import {
  PwaRegister
} from "@/components/PwaRegister";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default:
      "GOALX — Défie. Joue. Domine.",
    template:
      "%s | GOALX"
  },

  description:
    "La plateforme de matchmaking compétitif pour les joueurs eFootball.",

  applicationName: "GOALX",

  manifest:
    "/manifest.webmanifest",

  appleWebApp: {
    capable: true,
    title: "GOALX",
    statusBarStyle:
      "black-translucent"
  },

  keywords: [
    "GOALX",
    "eFootball",
    "matchmaking",
    "football",
    "esport",
    "compétition"
  ],

  authors: [
    {
      name: "GOALX"
    }
  ],

  creator: "GOALX",
  publisher: "GOALX",

  formatDetection: {
    email: false,
    address: false,
    telephone: false
  },

  icons: {
    icon: [
      {
        url: "/favicon-32.png",
        sizes: "32x32",
        type: "image/png"
      },
      {
        url: "/goalx-icon-64.png",
        type: "image/png"
      },
      {
        url:
          "/goalx-icon-192.png",
        sizes: "192x192",
        type: "image/png"
      },
      {
        url:
          "/goalx-icon-512.png",
        sizes: "512x512",
        type: "image/png"
      }
    ],

    apple:
      "/apple-touch-icon.png"
  },

  other: {
    "mobile-web-app-capable":
      "yes"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#34d8ff",
  colorScheme: "dark"
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function RootLayout({
  children
}: RootLayoutProps) {
  return (
    <html lang="fr" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,700;1,800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}

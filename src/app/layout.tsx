import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mayer-portfolio.vercel.app"),
  title: "Mayer Frieg - Software Engineer – Full Stack",
  description: "Professional full-stack developer specializing in modern web technologies. Creating exceptional digital experiences with React, Next.js, Node.js, and more.",
  keywords: "full stack developer, web developer, react, nextjs, typescript, nodejs, portfolio, mayer frieg",
  authors: [{ name: "Mayer Frieg" }],
  creator: "Mayer Frieg",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://mayer-portfolio.vercel.app",
    title: "Mayer Frieg - Software Engineer – Full Stack",
    description: "Professional full-stack developer specializing in modern web technologies.",
    siteName: "Mayer Frieg Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mayer Frieg - Software Engineer – Full Stack",
    description: "Professional full-stack developer specializing in modern web technologies.",
    creator: "@mayerfrieg",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var q=new URLSearchParams(location.search).get("theme"),t=q==="black"?q:localStorage.getItem("theme-choice")||"dark";document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`,
          }}
        />
      </head>
      <body
        className="antialiased"
      >
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-3 focus:py-2 focus:rounded-lg focus:bg-[var(--text-primary)] focus:text-[var(--bg-primary)]">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}

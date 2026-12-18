import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Sans, JetBrains_Mono, Rajdhani, Poppins } from "next/font/google";
import { DEVELOPER_INFO, SITE_CONFIG } from "@/data/portfolioData";
import ArsadAILoader from "@/components/ArsadAILoader";
import "./globals.css";

const bricolageGrotesque = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const dmSans = DM_Sans({
  variable: "--font-dm",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

const rajdhani = Rajdhani({
  variable: "--font-rajdhani",
  subsets: ["devanagari", "latin"],
  display: "swap",
  weight: ["500", "600", "700"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["devanagari", "latin"],
  display: "swap",
  weight: ["600", "700", "800", "900"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: SITE_CONFIG.title,
  description: SITE_CONFIG.description,
  alternates: {
    canonical: "/",
  },
  keywords: [
    "MD ARSAD",
    "Full-Stack Engineer",
    "Freelance Full-Stack Developer",
    "SaaS Developer",
    "Web Application Engineer",
    "React Engineer",
    "Next.js Developer",
    "TypeScript",
    "Python Django Developer",
    "Software Engineer India",
    "Software Engineer Nashik",
    "Web Developer Nashik Maharashtra",
    "Decoupled Web Architecture",
  ],
  authors: [{ name: "MD ARSAD" }],
  creator: "MD ARSAD",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_CONFIG.siteUrl,
    title: "MD ARSAD — Full-Stack Engineer",
    description:
      "Crafting modern, scalable and high-performance digital systems with React, Next.js, TypeScript, and Django.",
    siteName: "MD ARSAD — Full-Stack Engineer",
    images: [
      {
        url: "/projects/al-umaima-ecommerce.png",
        width: 1200,
        height: 630,
        alt: "MD ARSAD — Full-Stack Engineer Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MD ARSAD — Full-Stack Engineer",
    description:
      "Full-stack engineer building modern, scalable web applications with Next.js, TypeScript, and Django.",
    ...(DEVELOPER_INFO.twitter ? { creator: DEVELOPER_INFO.twitter } : {}),
    images: ["/projects/al-umaima-ecommerce.png"],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico" },
      { url: "/logo1.png" },
    ],
    apple: [{ url: "/logo1.png" }],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#00081C",
  width: "device-width",
  initialScale: 1,
};

import { PortfolioProvider } from "@/context/PortfolioContext";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolageGrotesque.variable} ${dmSans.variable} ${jetbrainsMono.variable} ${rajdhani.variable} ${poppins.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var savedTheme = localStorage.getItem('portfolio_theme');
                  if (savedTheme === 'light') {
                    document.documentElement.classList.add('light');
                    document.documentElement.classList.remove('dark');
                  } else {
                    document.documentElement.classList.add('dark');
                    document.documentElement.classList.remove('light');
                  }
                  var savedLang = localStorage.getItem('portfolio_language');
                  if (savedLang === 'hi') {
                    document.documentElement.lang = 'hi';
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Person",
                  name: DEVELOPER_INFO.name,
                  jobTitle: DEVELOPER_INFO.title,
                  url: SITE_CONFIG.siteUrl,
                  sameAs: [DEVELOPER_INFO.github, DEVELOPER_INFO.linkedin],
                  address: {
                    "@type": "PostalAddress",
                    addressLocality: DEVELOPER_INFO.city,
                    addressRegion: DEVELOPER_INFO.state,
                    addressCountry: DEVELOPER_INFO.country,
                  },
                },
                {
                  "@type": "WebSite",
                  name: DEVELOPER_INFO.technicalIdentity,
                  url: SITE_CONFIG.siteUrl,
                  description: SITE_CONFIG.description,
                },
              ],
            }),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#00081C] text-white selection:bg-[#2563EB] selection:text-white relative">
        <PortfolioProvider>
          {/* Full-Site Neon Cyan & Electric Blue Backlight Atmosphere (From Navbar to Footer) */}
          <div className="backlight-ambient-container" aria-hidden="true">
            <div className="backlight-ambient-top" />
            <div className="backlight-ambient-mid-1" />
            <div className="backlight-ambient-mid-2" />
            <div className="backlight-ambient-bottom" />
          </div>

          {/* Page Content Layers */}
          <div className="relative z-10 flex flex-col min-h-full">
            {children}
          </div>
          <ArsadAILoader />
        </PortfolioProvider>
      </body>
    </html>
  );
}


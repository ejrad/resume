import "./layers.css";
import "./globals.css";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Theme } from "@astryxdesign/core/theme";
import { themes, defaultThemeSlug } from "@/astryx-themes";
import { getProfile } from "@/lib/data";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

const profile = getProfile();

export const metadata: Metadata = {
  metadataBase: new URL("https://ejrad.github.io"),
  title: `${profile.name} · Resume`,
  description: profile.summary,
  openGraph: {
    type: "website",
    url: "https://ejrad.github.io/resume/",
    title: `${profile.name} · Resume`,
    description: profile.summary,
    images: [
      {
        url: "/resume/images/profile.jpg",
        alt: profile.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} · Resume`,
    description: profile.summary,
    images: ["/resume/images/profile.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full`}
    >
      <body className="min-h-full">
        <Theme theme={themes[defaultThemeSlug]} mode="dark">
          {children}
        </Theme>
      </body>
    </html>
  );
}

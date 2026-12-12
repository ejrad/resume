import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { assetPath } from "@/lib/assets";
import { getBasePath } from "@/lib/base-path";
import { getProfile } from "@/lib/data";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const profile = getProfile();
const basePath = getBasePath();

export const metadata: Metadata = {
  title: `${profile.name} · Resume`,
  description: profile.summary,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const wallpaper = assetPath("/kali-cubes.jpg", basePath);
  const cssVars = {
    ["--kali-wallpaper" as string]: `url("${wallpaper}")`,
  };

  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <head>
        <link rel="preload" as="image" href={wallpaper} />
      </head>
      <body className="min-h-full" style={cssVars}>
        {children}
      </body>
    </html>
  );
}

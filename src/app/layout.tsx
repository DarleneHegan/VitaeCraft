import type { Metadata } from "next";
import { Outfit, DM_Sans } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ATS CV Generator | Pembuat CV 1 Kolom Standar ATS (PDF & DOCX)",
  description:
    "Susun CV ATS-friendly 1 kolom secara terstruktur di browser dan unduh langsung dalam format PDF maupun Microsoft Word (DOCX) tanpa login.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${outfit.variable} ${dmSans.variable}`}>
      <body className="font-sans antialiased min-h-screen lg:h-screen lg:overflow-hidden flex flex-col">
        {children}
      </body>
    </html>
  );
}

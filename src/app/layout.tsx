import type { Metadata } from "next";
import "@/styles/globals.css";
import { Navbar } from "@/components/Navbar";
import { MobileNav } from "@/components/MobileNav";
import { ShinyDexProvider } from "@/context/ShinyDexContext";

export const metadata: Metadata = {
  title: "ShinyDex Web - Personal Shiny Pokémon Tracker",
  description: "A sleek, responsive personal shiny tracker with PC Boxes, National Pokédex, and Stats.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-50 text-slate-900 dark:bg-[#090d16] dark:text-slate-100 min-h-screen antialiased flex flex-col">
        <ShinyDexProvider>
          <Navbar />
          <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-20 md:pb-8">
            {children}
          </main>
          <MobileNav />
        </ShinyDexProvider>
      </body>
    </html>
  );
}

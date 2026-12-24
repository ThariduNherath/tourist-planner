import type { Metadata } from "next";
import { Fraunces, Manrope, JetBrains_Mono, Noto_Sans_Sinhala } from "next/font/google";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { PlanProvider } from "@/components/PlanContext";
import { PlacesProvider } from "@/components/DataContext";
import { ToastProvider } from "@/components/Toast";
import { LanguageProvider } from "@/components/LanguageContext";
import NavBar from "@/components/NavBar";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display", weight: ["500", "600"] });
const body = Manrope({ subsets: ["latin"], variable: "--font-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", weight: ["400", "500"] });
const si = Noto_Sans_Sinhala({ subsets: ["sinhala"], variable: "--font-si", weight: ["400", "600"] });

export const metadata: Metadata = {
  title: "Kandy Day Visit Planner",
  description: "Plan a one day visit to places of interest near Nugawela, Kandy",
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23F59E0B'><path d='M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z'/></svg>",
  },
};

const themeScript =
  "try{if(localStorage.getItem('theme')==='light')document.documentElement.classList.add('light')}catch(e){}";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${mono.variable} ${si.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="text-ink min-h-screen">
        <LanguageProvider>
          <ToastProvider>
            <PlacesProvider>
              <PlanProvider>
                <NavBar />
                <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">{children}</main>
                <footer className="text-center text-xs text-muted py-10 border-t border-border mt-10">
                  Local Tourist Day Visit Planner
                </footer>
              </PlanProvider>
            </PlacesProvider>
          </ToastProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
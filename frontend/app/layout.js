import { Bricolage_Grotesque, Geist_Mono, Public_Sans } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/features/auth/AuthContext";
import { QueryProvider } from "@/lib/query";
import { Toaster } from "sonner";
import ConnectionStatus from "@/components/afd/ConnectionStatus";
import "./globals.css";

// DESIGN.md §4: Public Sans for body and UI, Bricolage Grotesque for display and numbers.
// next/font self-hosts both at build time, subset to Latin, with font-display: swap.
const publicSans = Public_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-public-sans",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bricolage",
});

// Portal labels and figures (after the dashboard reference): a monospace for uppercase labels and numbers.
const geistMono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-mono",
});

export const metadata = {
  title: "Action For Disaster | AFD",
  description: "Verified disaster information and practical alerts for communities worldwide. See risk. Take action.",
  icons: { icon: "/brand/afd-mark.svg" },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f9fa" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1a22" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${publicSans.variable} ${bricolage.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body className="overflow-x-clip font-sans antialiased">
        <QueryProvider>
        <AuthProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <ConnectionStatus />
            {children}
            <Toaster />
          </ThemeProvider>
        </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}

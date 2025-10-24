// app/layout.tsx
import "./globals.css";
import { ThemeProvider } from "@/app/context/ThemeProvider";
import Providers from "@/components/Providers";
import AppLayout from "@/components/AppLayout";

export const metadata = {
  title: "DS Shop",
  description: "ระบบร้านค้า Next.js + Prisma",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" suppressHydrationWarning>
      <body className="bg-gray-50 dark:bg-gray-900">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
        >
          <Providers>
            <AppLayout>{children}</AppLayout>
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}

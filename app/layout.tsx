import type { Metadata } from 'next'
import { Inter, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { WeeklyExceptionsProvider } from '@/lib/weekly-exceptions-store'
import { DemandMatrixProvider } from '@/lib/demand-matrix-store'
import { DemandHistoryProvider } from '@/lib/demand-intelligence-store'
import { ExecutiveTasksProvider } from '@/lib/executive-tasks-store'
import { BrandAssetProvider } from '@/lib/brand-asset-store'
import { MarketingPlannerProvider } from '@/lib/marketing-planner-store'
import { SalesReportProvider } from '@/lib/sales-report-store'
import { CommandCenterProvider } from '@/lib/command-center-store'
import { Toaster } from '@/components/ui/toaster'
import './globals.css'

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: 'Brew & Assist - Coffee Shop Management',
  description: 'Premium coffee shop management dashboard with executive assistant features',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${geistMono.variable}`}>
      <body className="font-sans antialiased bg-background">
        <ExecutiveTasksProvider>
          <BrandAssetProvider>
            <MarketingPlannerProvider>
              <SalesReportProvider>
                <DemandMatrixProvider>
                  <DemandHistoryProvider>
                    <WeeklyExceptionsProvider>
                      <CommandCenterProvider>{children}</CommandCenterProvider>
                    </WeeklyExceptionsProvider>
                  </DemandHistoryProvider>
                </DemandMatrixProvider>
              </SalesReportProvider>
            </MarketingPlannerProvider>
          </BrandAssetProvider>
        </ExecutiveTasksProvider>
        <Toaster />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}

import './globals.css'
import '@fontsource-variable/inter'
export const metadata={title:'Luma • Uçuşlar',description:'Uçuşunu seç, yerini ayır. Demo rezervasiya sistemi.'}
export default function RootLayout({children}:{children:React.ReactNode}) {
return <html lang="az" suppressHydrationWarning><head><link rel="preload" href="/media/hero.webp" as="image" /><link rel="stylesheet" href="/style.css"/><link rel="icon" href="/wing.svg"/></head><body className="min-h-screen antialiased">{children}</body></html>
}

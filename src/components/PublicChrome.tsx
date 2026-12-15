import Link from 'next/link';
import { Compass, Home, Key, MessageCircle, Search, Waves } from 'lucide-react';

/** Slim site header for public pages beyond the homepage (matches the homepage nav). */
export function PublicHeader() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#FBFBFD]/80 backdrop-blur-md border-b border-[#000000]/5">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2 font-semibold text-lg tracking-tight">
          <Waves className="w-5 h-5 text-pacific-blue-600" aria-hidden="true" />
          Coastal.
        </Link>
        <nav className="hidden md:flex items-center space-x-8 text-sm text-[#515154]">
          <Link href="/" className="hover:text-[#1D1D1F] transition-colors">Inicio</Link>
          <Link href="/properties" className="hover:text-[#1D1D1F] transition-colors">Propiedades</Link>
          <Link href="/#areas" className="hover:text-[#1D1D1F] transition-colors">Zonas</Link>
          <Link href="/#vision" className="hover:text-[#1D1D1F] transition-colors">Nosotros</Link>
          <Link href="/#contact" className="hover:text-[#1D1D1F] transition-colors">Contacto</Link>
        </nav>
        <Link
          href="/#contact"
          className="bg-pacific-blue-800 text-white text-xs font-medium px-4 py-2 rounded-full hover:bg-pacific-blue-700 transition-all"
        >
          Visita privada
        </Link>
      </div>
    </header>
  );
}

/** Floating glass bottom nav for phones, shared by every public page (with the spacer that keeps the footer visible). */
export function PublicBottomNav() {
  return (
    <>
      {/* Spacer so the floating bottom nav never covers the footer */}
      <div className="h-24 md:hidden bg-pacific-blue-800" aria-hidden="true" />

      {/* --- MOBILE FLOATING BOTTOM NAV --- */}
      <nav
        aria-label="Navegación principal"
        className="md:hidden fixed left-4 right-4 bottom-[calc(max(1rem,env(safe-area-inset-bottom))-10px)] z-50 rounded-full bg-white/20 backdrop-blur-xl backdrop-saturate-150 shadow-[0_8px_32px_rgba(16,15,21,0.25),inset_0_1px_0_rgba(255,255,255,0.45)] border border-white/40"
      >
        <ul className="grid grid-cols-5 h-16 px-2">
          {[
            { href: '/', label: 'Inicio', Icon: Home },
            { href: '/properties', label: 'Propiedades', Icon: Key },
            { href: '/properties?advanced', label: 'Buscar', Icon: Search },
            { href: '/#areas', label: 'Zonas', Icon: Compass },
            { href: '/#contact', label: 'Contacto', Icon: MessageCircle },
          ].map(({ href, label, Icon }) => (
            <li key={label} className="flex items-center justify-center">
              <a
                href={href}
                aria-label={label}
                className="w-12 h-12 rounded-full flex items-center justify-center text-lavender-grey-950/70 hover:text-lavender-grey-950 active:bg-white/40 active:text-lavender-grey-950 transition-colors"
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </nav>    </>
  );
}

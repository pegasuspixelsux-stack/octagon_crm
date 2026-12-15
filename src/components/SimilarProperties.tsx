import { Bath, Bed, Maximize } from 'lucide-react';
import PropertyImage from './PropertyImage';
import type { Property } from '../types/firestore';
import { formatMoney } from '../utils/format';

/** "Otras opciones que te pueden interesar": 3 to 4 related listings in a responsive grid. */
export default function SimilarProperties({ properties }: { properties: Property[] }) {
  const items = properties.slice(0, 4);
  if (!items.length) return null;

  return (
    <section aria-label="Otras opciones que te pueden interesar" className="max-w-7xl mx-auto px-6 pb-28 md:pb-40">
      <div className="border-t border-lavender-grey-950/10 pt-16 md:pt-20">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight mb-3">Otras opciones que te pueden interesar</h2>
        <p className="text-lavender-grey-600 font-light mb-10 max-w-xl">
          ¿Seguís explorando? Descubrí otras residencias seleccionadas en la costa.
        </p>

        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
          {items.map((p) => (
            <li key={p.id}>
              {/* Plain anchor on purpose: a full page load works on every browser, including iPhones. */}
              <a href={`/properties/${p.id}`} aria-label={`Ver ${p.title}`} className="group block">
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-lavender-grey-100">
                  <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105">
                    <PropertyImage
                      src={p.photos[0]?.url ?? ''}
                      alt={`${p.title}, ${p.location.city}`}
                      variant="card"
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    />
                  </div>
                  <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-md text-black text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
                    {formatMoney(p.price, p.currency)}
                    {p.operation === 'rent' ? ' / mes' : ''}
                  </span>
                </div>
                <div className="pt-4">
                  <p className="text-[11px] text-lavender-grey-600 font-medium tracking-wide uppercase mb-1">
                    {[p.location.neighborhood, p.location.city].filter(Boolean).join(', ')}
                  </p>
                  <h3 className="text-lg font-semibold tracking-tight leading-snug">{p.title}</h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 pt-3 border-t border-lavender-grey-950/5 text-xs text-lavender-grey-600 font-medium">
                    {p.specs.bedrooms > 0 && (
                      <div className="flex items-center gap-1.5"><Bed className="w-3.5 h-3.5" /><span>{p.specs.bedrooms} Dorm.</span></div>
                    )}
                    {p.specs.bathrooms > 0 && (
                      <div className="flex items-center gap-1.5"><Bath className="w-3.5 h-3.5" /><span>{p.specs.bathrooms} Baños</span></div>
                    )}
                    <div className="flex items-center gap-1.5"><Maximize className="w-3.5 h-3.5" /><span>{p.specs.areaM2.toLocaleString('es-UY')} m²</span></div>
                  </div>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

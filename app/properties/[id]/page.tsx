import { cache } from 'react';
import type { Metadata } from 'next';
import { Bath, Bed, Car, Check, MapPin, Maximize } from 'lucide-react';
import { notFound } from 'next/navigation';
import { getProperty, getSimilarProperties } from '@/src/services/dbService';
import type { Property } from '@/src/types/firestore';
import { formatPriceWithCode, operationLabels, typeLabels } from '@/src/utils/format';
import { IK, ikUrl } from '@/src/utils/imagekit';
import { sampleProperties } from '@/src/data/sampleProperties';
import PropertyCarousel from '@/src/components/PropertyCarousel';
import PropertyContactCard from '@/src/components/PropertyContactCard';
import { PublicBottomNav, PublicHeader } from '@/src/components/PublicChrome';
import SimilarProperties from '@/src/components/SimilarProperties';
import SiteFooter from '@/src/components/SiteFooter';

type Props = { params: Promise<{ id: string }> };

// Shared by generateMetadata and the page so the property is only fetched once per request.
// Only `active` properties are publicly readable: Firestore rejects reads of anything else,
// which we treat the same as "not found".
/** Demo listings (`sample-1`…) shown on the homepage when the database has no active properties. */
function sampleProperty(id: string): Property | null {
  const match = /^sample-(\d+)$/.exec(id);
  const data = match ? sampleProperties[Number(match[1]) - 1] : undefined;
  return data ? { ...data, id, agentId: '', createdAt: 0, updatedAt: 0 } : null;
}

const loadProperty = cache(async (id: string): Promise<Property | null> => {
  const sample = sampleProperty(id);
  if (sample) return sample;
  try {
    const property = await getProperty(id);
    return property && property.status === 'active' ? property : null;
  } catch {
    return null;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const property = await loadProperty(id);
  if (!property) {
    return { title: 'Propiedad no encontrada | Coastal', robots: { index: false, follow: false } };
  }

  const place = [property.location.neighborhood, property.location.city].filter(Boolean).join(', ');
  const price = formatPriceWithCode(property.price, property.currency);
  const title = `${property.title} | ${price}`;
  const description =
    `${operationLabels[property.operation]} · ${typeLabels[property.type]} en ${place}. ` +
    `${property.specs.bedrooms} dormitorios, ${property.specs.bathrooms} baños, ${property.specs.areaM2} m².`;
  const image = property.photos[0] ? ikUrl(property.photos[0].url, IK.og) : undefined;

  return {
    title,
    description,
    openGraph: {
      type: 'website',
      title,
      description,
      siteName: 'Coastal Web',
      images: image ? [{ url: image, width: 1200, height: 630, alt: property.title }] : undefined,
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function PropertyPage({ params }: Props) {
  const { id } = await params;
  const property = await loadProperty(id);
  if (!property) notFound();

  // A failure here must never break the page, so fall back to no suggestions.
  const similar = property.id.startsWith('sample-')
    ? sampleProperties
        .map((_, i) => sampleProperty(`sample-${i + 1}`)!)
        .filter((sp) => sp.id !== property.id)
        .slice(0, 4)
    : await getSimilarProperties(property).catch(() => []);

  const p = property;
  const place = [p.location.neighborhood, p.location.city].filter(Boolean).join(', ') || p.location.country;
  const specs = [
    p.specs.bedrooms > 0 && { icon: Bed, value: `${p.specs.bedrooms} Dorm.`, label: 'Dormitorios' },
    p.specs.bathrooms > 0 && { icon: Bath, value: `${p.specs.bathrooms} Baños`, label: 'Baños' },
    p.specs.areaM2 > 0 && { icon: Maximize, value: `${p.specs.areaM2.toLocaleString('es-UY')} m²`, label: 'Superficie' },
    !!p.specs.parkingSpaces && {
      icon: Car,
      value: `${p.specs.parkingSpaces} ${p.specs.parkingSpaces === 1 ? 'Cochera' : 'Cocheras'}`,
      label: 'Cochera',
    },
  ].filter(Boolean) as { icon: typeof Bed; value: string; label: string }[];

  return (
    <div className="min-h-screen bg-lavender-grey-50 text-lavender-grey-950 selection:bg-lavender-grey-950 selection:text-white font-sans antialiased">
      <PublicHeader />

      <main className="max-w-7xl mx-auto px-6 pt-24 md:pt-28 pb-16 md:pb-24">
        {/* Mobile order: gallery, title, specs, price + WhatsApp, then description and features. */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] gap-x-12 gap-y-10 items-start">
          <div className="space-y-8 min-w-0 lg:col-start-1">
            <PropertyCarousel photos={p.photos} title={p.title} />

            <header>
              <p className="flex items-center gap-2 text-xs text-lavender-grey-600 font-medium tracking-widest uppercase mb-3">
                <MapPin className="w-4 h-4" />
                <span>{place}</span>
                {p.location.state && <span className="text-lavender-grey-400">· {p.location.state}</span>}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-tight">{p.title}</h1>
            </header>

            {specs.length > 0 && (
              <dl className="flex flex-wrap gap-x-10 gap-y-5 py-6 border-y border-lavender-grey-950/10">
                {specs.map(({ icon: Icon, value, label }) => (
                  <div key={label} className="flex items-center gap-3">
                    <Icon className="w-5 h-5 text-pacific-blue-600" aria-hidden="true" />
                    <div>
                      <dd className="font-semibold tracking-tight">{value}</dd>
                      <dt className="sr-only">{label}</dt>
                    </div>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div className="lg:col-start-2 lg:row-start-1 lg:row-span-2 min-w-0">
            <PropertyContactCard property={p} />
          </div>

          <div className="space-y-12 min-w-0 lg:col-start-1">
            {p.description && (
              <section aria-label="Sobre esta propiedad">
                <h2 className="text-xs uppercase tracking-widest text-lavender-grey-600 font-semibold mb-4">Sobre esta propiedad</h2>
                <p className="text-lavender-grey-700 font-light leading-loose whitespace-pre-line max-w-2xl">{p.description}</p>
              </section>
            )}

            {!!p.amenities?.length && (
              <section aria-label="Características y comodidades">
                <h2 className="text-xs uppercase tracking-widest text-lavender-grey-600 font-semibold mb-5">Características y comodidades</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3">
                  {p.amenities.map((a) => (
                    <li key={a} className="flex items-start gap-3 text-sm text-lavender-grey-700">
                      <Check className="w-4 h-4 mt-0.5 shrink-0 text-pacific-blue-600" aria-hidden="true" />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </main>

      <SimilarProperties properties={similar} />

      <SiteFooter />
      <PublicBottomNav />
    </div>
  );
}

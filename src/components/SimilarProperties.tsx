import RecommendedProperties from './RecommendedProperties';
import type { HomeProperty } from '../lib/homeData';
import type { Property } from '../types/firestore';
import { formatMoney } from '../utils/format';

/** "Otras opciones que te pueden interesar": related listings in a swipeable row under a divider. */
export default function SimilarProperties({ properties }: { properties: Property[] }) {
  if (!properties.length) return null;

  const items: HomeProperty[] = properties.slice(0, 5).map((p) => ({
    id: p.id,
    href: `/properties/${p.id}`,
    title: p.title,
    location: [p.location.neighborhood, p.location.city].filter(Boolean).join(', '),
    price: `${formatMoney(p.price, p.currency)}${p.operation === 'rent' ? ' / mes' : ''}`,
    beds: p.specs.bedrooms,
    baths: p.specs.bathrooms,
    area: `${p.specs.areaM2.toLocaleString('es-UY')} m²`,
    image: p.photos[0]?.url ?? '',
  }));

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mx-6 border-t border-lavender-grey-950/10" />
      <RecommendedProperties
        properties={items}
        eyebrow="¿Seguís explorando? Descubrí otras residencias seleccionadas en la costa."
        title="Otras opciones que te pueden interesar"
        className="pt-16 md:pt-20 pb-28 md:pb-40"
        cardWidth="w-[62%] sm:w-[calc(33.333%-16px)] lg:w-[calc(20%-19.2px)]"
      />
    </div>
  );
}

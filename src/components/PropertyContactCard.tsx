'use client';

import { useState } from 'react';
import { Mail, MessageCircle, Phone, Send } from 'lucide-react';
import { createLead } from '../services/dbService';
import { logLeadInteraction } from '../lib/leadTracking';
import type { Property } from '../types/firestore';
import { formatPriceWithCode } from '../utils/format';

const inputClass =
  'w-full bg-lavender-grey-50 border border-lavender-grey-950/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-periwinkle-600 transition-colors';
const labelClass = 'block text-xs uppercase tracking-wider font-semibold text-lavender-grey-600 mb-2';

const priceLabel = { sale: 'Valor de venta', rent: 'Alquiler mensual', seasonal: 'Tarifa de temporada' } as const;

/** The listing's agent phone, or a site-wide fallback number from the environment. */
function whatsappLink(property: Property): string | null {
  const phone = property.agentPhone || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '';
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.length < 8) return null;
  const text = `Hola, me interesa la propiedad "${property.title}" que vi en Coastal. ¿Podemos conversar?`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/** Sticky sidebar: price, assigned advisor with tracked WhatsApp button, and the inquiry form. */
export default function PropertyContactCard({ property }: { property: Property }) {
  const defaultMessage = `Hola, me gustaría recibir más información o coordinar una visita por ${property.title}.`;
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: defaultMessage });
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [formError, setFormError] = useState<string | null>(null);
  const wa = whatsappLink(property);
  const advisor = property.agentName || 'Asesoría Coastal';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return setFormError('Ingrese su nombre.');
    if (!form.email.trim() && !form.phone.trim()) {
      return setFormError('Agregue un correo o un teléfono para que podamos contactarlo.');
    }
    setFormError(null);
    setState('sending');
    try {
      await createLead({
        propertyId: property.id,
        clientName: form.name,
        phone: form.phone,
        email: form.email,
        message: form.message,
        channel: 'Portal',
      });
      setForm({ name: '', phone: '', email: '', message: defaultMessage });
      setState('sent');
    } catch {
      setState('error');
    }
  };

  return (
    <aside className="space-y-5 lg:sticky lg:top-24">
      {/* Price */}
      <div className="bg-white rounded-2xl border border-lavender-grey-950/5 shadow-sm p-6">
        <p className="text-xs uppercase tracking-widest text-lavender-grey-600 font-semibold mb-2">{priceLabel[property.operation]}</p>
        <p className="text-3xl font-semibold tracking-tight text-lavender-grey-950">{formatPriceWithCode(property.price, property.currency)}</p>
      </div>

      {/* Advisor */}
      <div className="bg-white rounded-2xl border border-lavender-grey-950/5 shadow-sm p-6">
        <div className="flex items-center gap-4 mb-5">
          {property.agentAvatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={property.agentAvatarUrl} alt={advisor} className="w-14 h-14 rounded-full object-cover" />
          ) : (
            <div className="w-14 h-14 rounded-full bg-periwinkle-600 text-white text-lg font-medium flex items-center justify-center">
              {advisor.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wider text-lavender-grey-600 font-semibold">Su asesor</p>
            <p className="font-medium truncate">{advisor}</p>
          </div>
        </div>

        {(property.agentEmail || property.agentPhone) && (
          <ul className="space-y-2 mb-5 text-sm text-lavender-grey-600">
            {property.agentPhone && (
              <li className="flex items-center gap-2"><Phone className="w-4 h-4 shrink-0" /><a href={`tel:${property.agentPhone.replace(/[^\d+]/g, '')}`} className="hover:text-lavender-grey-950">{property.agentPhone}</a></li>
            )}
            {property.agentEmail && (
              <li className="flex items-center gap-2 min-w-0"><Mail className="w-4 h-4 shrink-0" /><a href={`mailto:${property.agentEmail}`} className="truncate hover:text-lavender-grey-950">{property.agentEmail}</a></li>
            )}
          </ul>
        )}

        {wa ? (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              logLeadInteraction({ type: 'whatsapp_click', propertyId: property.id, propertyTitle: property.title, agentId: property.agentId })
            }
            className="w-full inline-flex items-center justify-center gap-2 bg-periwinkle-600 text-white py-3.5 rounded-xl text-sm font-medium hover:bg-periwinkle-700 transition-all shadow-sm"
          >
            <MessageCircle className="w-4 h-4" /> Conversar por WhatsApp
          </a>
        ) : (
          <p className="text-xs text-lavender-grey-600 bg-lavender-grey-50 rounded-xl px-4 py-3">
            WhatsApp no está disponible para esta propiedad. Envíenos un mensaje abajo y le responderemos a la brevedad.
          </p>
        )}
      </div>

      {/* Inquiry form */}
      <div className="bg-white rounded-2xl border border-lavender-grey-950/5 shadow-sm p-6">
        <h2 className="text-lg font-semibold tracking-tight mb-1">Consultá por esta propiedad</h2>
        <p className="text-sm text-lavender-grey-600 mb-5">¿Te gustaría conocerla? Dejanos tus datos y coordinamos una visita.</p>
        {state === 'sent' ? (
          <p role="status" className="text-sm text-green-700 bg-green-50 rounded-xl px-4 py-4">
            ¡Gracias! {advisor.split(' ')[0]} se pondrá en contacto con vos a la brevedad.
          </p>
        ) : (
          <form onSubmit={submit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="c-name" className={labelClass}>Nombre</label>
              <input id="c-name" autoComplete="name" className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label htmlFor="c-email" className={labelClass}>Correo electrónico</label>
              <input id="c-email" type="email" autoComplete="email" className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label htmlFor="c-phone" className={labelClass}>Teléfono</label>
              <input id="c-phone" type="tel" autoComplete="tel" className={inputClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label htmlFor="c-msg" className={labelClass}>Mensaje</label>
              <textarea id="c-msg" rows={4} className={`${inputClass} resize-none`} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </div>

            {(formError || state === 'error') && (
              <p role="alert" className="text-sm text-red-600">{formError ?? 'Algo salió mal. Inténtelo de nuevo o use WhatsApp.'}</p>
            )}

            <button
              type="submit"
              disabled={state === 'sending'}
              className="w-full bg-lavender-grey-950 text-white py-3.5 rounded-xl text-sm font-medium hover:bg-lavender-grey-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{state === 'sending' ? 'Enviando…' : 'Solicitar información'}</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </aside>
  );
}

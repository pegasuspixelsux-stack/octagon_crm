import { createLead } from '../services/dbService';

/**
 * Records a lead interaction (e.g. a WhatsApp click) so it shows up in the admin dashboard.
 * Fire-and-forget on purpose: tracking must never block or break the visitor's action.
 */
export function logLeadInteraction(input: {
  type: 'whatsapp_click';
  propertyId: string;
  propertyTitle: string;
  agentId: string;
}): void {
  createLead({
    propertyId: input.propertyId,
    clientName: 'Visitante web',
    phone: '',
    email: '',
    message: `Clic en WhatsApp (${input.propertyTitle}), agente ${input.agentId || 'sin asignar'}.`,
    channel: 'WhatsApp',
  }).catch(() => {
    /* ignore tracking failures */
  });
}

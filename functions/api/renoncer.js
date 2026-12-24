import { OFFRES, MARQUE } from '../_lib/offres.js';
import { json, stripe } from '../_lib/stripe.js';
/* POST {session_id, nom, email} : enregistre la renonciation (date et nom) sur le paiement Stripe. Le remboursement lui-même est fait par le vendeur dans Stripe. */
export async function onRequestPost({ request, env }) {
  if (!env.STRIPE_SECRET_KEY) return json({ ok: false, message: 'Le service de paiement n’est pas encore ouvert.' }, 503);
  let b; try { b = await request.json(); } catch { return json({ ok: false, message: 'Demande illisible.' }, 400); }
  const id = String(b.session_id || ''), nom = String(b.nom || '').trim().slice(0, 80), email = String(b.email || '').trim().toLowerCase().slice(0, 120);
  if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(id) || !nom || !/^\S+@\S+\.\S{2,}$/.test(email)) return json({ ok: false, message: 'Vérifiez votre nom, votre e-mail et votre référence de paiement.' }, 400);
  try {
    const s = await stripe(env, 'checkout/sessions/' + id, { 'expand[]': 'payment_intent.latest_charge' }, 'GET'), p = s.payment_intent;
    if (!OFFRES[s.metadata?.offre] || s.metadata.site !== MARQUE || s.payment_status !== 'paid' || !p?.id) return json({ ok: false, message: 'Ce paiement ne concerne pas ce site.' }, 404);
    if ((s.customer_details?.email || '').toLowerCase() !== email) return json({ ok: false, message: 'Cette adresse e-mail n’est pas celle du paiement.' }, 403);
    if (p.latest_charge?.refunded) return json({ ok: false, message: 'Ce paiement a déjà été remboursé.' }, 410);
    if (p.metadata?.renonciation) return json({ ok: true, date: p.metadata.renonciation });
    if (Date.now() > s.created * 1000 + 31 * 864e5) return json({ ok: false, message: 'Le délai de 30 jours est passé. Écrivez-nous si votre livret ne fonctionne pas : la garantie légale reste valable.' }, 410);
    const date = new Date().toISOString(); await stripe(env, 'payment_intents/' + p.id, { 'metadata[renonciation]': date, 'metadata[renonciation_nom]': nom });
    return json({ ok: true, date });
  } catch (e) { console.error(e.message); return json({ ok: false, message: e.status === 404 ? 'Paiement introuvable : vérifiez la référence.' : 'La demande n’a pas pu être enregistrée. Réessayez dans un instant.' }, e.status === 404 ? 404 : 502); }
}

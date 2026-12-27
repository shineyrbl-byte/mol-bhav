import { STALLS, ROUTE, WALLET, HOMECOMING } from './stalls.js';
import { deal, stallOn } from './daily.js';

export const newTrip = (only) => ({ route: Object.hasOwn(STALLS, only ?? '') ? [only] : ROUTE, wallet: WALLET, stops: [], solo: Object.hasOwn(STALLS, only ?? '') });
export const nextStall = (trip) => stallOn(trip.route[trip.stops.length], trip.day) ?? null;

export const dailyTrip = (day) => ({ ...newTrip(deal(day).stall), day });

export function addStop(trip, bill) {
  const id = trip.route[trip.stops.length];
  return { ...trip, wallet: trip.wallet - (bill.paid ?? 0), stops: [...trip.stops, { id, end: bill.end, paid: bill.paid, start: bill.start, floor: bill.floor, score: bill.score }] };
}

// Mummy's verdict on the whole trip
export function homecoming(trip) {
  const bought = trip.stops.filter((s) => s.end === 'deal');
  const spent = bought.reduce((n, s) => n + s.paid, 0);
  const saved = bought.reduce((n, s) => n + s.start - s.paid, 0);
  const score = Math.round(trip.stops.reduce((n, s) => n + s.score, 0) / trip.route.length);
  const noAuto = trip.stops.find((s) => s.id === 'auto')?.end !== 'deal';
  const missing = trip.route.filter((id) => id !== 'auto' && !bought.some((s) => s.id === id)).length;
  const verdict = !bought.length ? 'empty' : missing ? 'missing' : noAuto ? 'walked' : score >= 70 ? 'perfect' : 'good';
  const rank = verdict === 'empty' ? 'Window shopper' : score >= 85 ? 'Bargaining legend' : score >= 70 ? "Mummy's pride" : score >= 50 ? 'Decent haggler' : score >= 25 ? 'Easy customer' : "Shopkeeper's favourite";
  return {
    rank, score, spent, saved, wallet: trip.wallet, verdict, line: HOMECOMING[verdict],
    stops: trip.stops.map((s) => ({ ...s, item: STALLS[s.id].item.en, name: STALLS[s.id].name })),
  };
}

// Design (safe house room) and Dress (the guys), Aesthetic / Cover Club style.
// A look is three digits, one per slot, '0' = the starting clay / plain grey piece.
// Slots fill in order (wall → floor → sofa, top → trousers → jacket), because every image is an edit of the one before.
// Prices: the first design change is free; after that every new piece costs credits or soul.
// Fashion always costs. Anything bought is owned, so putting it back on is free.
import type { Guy, StudioOption, StudioSlot } from '../content/schema';
import type { Save } from '../state/save';

export const CLAY = '000';
export type Kind = 'design' | 'dress';

export const roomShot = (look: string) => `studio/RM.${look}`;
export const dressShot = (code: string, look: string) => `studio/DR.${code}.${look}`;
export const swatchShot = (prefix: string, slot: string, opt: string) => `studio/SW.${prefix}.${slot}.${opt}`;

/** A slot can be changed once every slot before it has been filled. */
export const slotOpen = (look: string, i: number) => look.slice(0, i).split('').every((d) => d !== '0');
export const withPiece = (look: string, i: number, opt: string) => look.slice(0, i) + opt + look.slice(i + 1);

/** Owned-piece key, e.g. "room.wall.2" or "brett.jacket.3". */
export const pieceKey = (owner: 'room' | Guy, slot: StudioSlot, opt: StudioOption) => `${owner}.${slot.id}.${opt.id}`;

export interface Price { credits: number; soul: number; free: boolean }

export function priceOf(save: Save, owner: 'room' | Guy, slot: StudioSlot, opt: StudioOption): Price {
  const owned = owner === 'room' ? save.safehouse.designOwned : save.safehouse.fashionOwned;
  if (owned.includes(pieceKey(owner, slot, opt))) return { credits: 0, soul: 0, free: true };
  if (owner === 'room' && !save.safehouse.freeDesignUsed) return { credits: 0, soul: 0, free: true };
  return { credits: opt.price.credits ?? 0, soul: opt.price.soul ?? 0, free: false };
}

export type PlaceResult = { ok: true; save: Save; price: Price } | { ok: false; short: 'credits' | 'soul' };

/** Put a piece in place, paying for it if needed. Pure. */
/** `free`: the story's move-in design, where every piece is on the house. */
export function place(save: Save, owner: 'room' | Guy, slots: StudioSlot[], i: number, optId: string, free = false): PlaceResult {
  const slot = slots[i];
  const opt = slot.options.find((o) => o.id === optId);
  if (!opt) throw new Error(`no option ${optId} in ${slot.id}`);
  const sh = save.safehouse;
  const look = owner === 'room' ? sh.design : (sh.dress[owner] ?? CLAY);
  if (!slotOpen(look, i)) throw new Error(`fill the slots before ${slot.id} first`);
  const price = free ? { credits: 0, soul: 0, free: true } : priceOf(save, owner, slot, opt);
  if (save.wallet.credits < price.credits) return { ok: false, short: 'credits' };
  if (save.wallet.soul < price.soul) return { ok: false, short: 'soul' };
  const key = pieceKey(owner, slot, opt);
  const next = withPiece(look, i, optId);
  const wallet = { credits: save.wallet.credits - price.credits, soul: save.wallet.soul - price.soul };
  const safehouse = owner === 'room'
    ? { ...sh, design: next, freeDesignUsed: true, designOwned: sh.designOwned.includes(key) ? sh.designOwned : [...sh.designOwned, key] }
    : { ...sh, dress: { ...sh.dress, [owner]: next }, fashionOwned: sh.fashionOwned.includes(key) ? sh.fashionOwned : [...sh.fashionOwned, key] };
  return { ok: true, save: { ...save, wallet, safehouse }, price };
}

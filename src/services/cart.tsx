import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from './auth'

export interface CartLine { product_id: string; variant_id: string | null; quantity: number }
interface CartApi { lines: CartLine[]; count: number; add: (l: CartLine) => void; setQty: (pid: string, vid: string | null, q: number) => void; remove: (pid: string, vid: string | null) => void; clear: () => void }
const Ctx = createContext<CartApi | null>(null)
const KEY = 'de_cart'
const same = (a: CartLine, pid: string, vid: string | null) => a.product_id === pid && a.variant_id === vid
const clampQty = (q: number) => Math.max(1, Math.min(100, Math.floor(q)))

function readLocal(): CartLine[] {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v.filter((x) => x?.product_id && x.quantity > 0) : [] } catch { return [] }
}
function writeLocal(l: CartLine[]) { try { localStorage.setItem(KEY, JSON.stringify(l)) } catch { /* ignore */ } }

// NOTE: cart contents hold only product ids and quantities. Prices are never stored client-side;
// every total shown or charged is recomputed by the server.
export function CartProvider({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const [lines, setLines] = useState<CartLine[]>(readLocal)
  const cartId = useRef<string | null>(null)
  const uid = user?.id
  const loadedFor = useRef<string | null>(null)
  const hadUser = useRef(false)

  // On login: load the DB cart, merge the guest cart into it, persist, then clear local.
  useEffect(() => {
    if (loading) return
    if (!uid) {
      cartId.current = null; loadedFor.current = null
      if (hadUser.current) { hadUser.current = false; setLines([]) } // logged out: never leave the previous user's cart on screen
      return
    }
    hadUser.current = true
    if (loadedFor.current === uid) return // already loaded for this user: don't re-merge (would bring back cleared items)
    let cancelled = false
    ;(async () => {
      let { data: cart } = await supabase.from('carts').select('id').eq('user_id', uid).maybeSingle()
      if (!cart) { const r = await supabase.from('carts').insert({ user_id: uid }).select('id').single(); cart = r.data }
      if (!cart || cancelled) return
      cartId.current = cart.id; loadedFor.current = uid
      const { data: dbItems } = await supabase.from('cart_items').select('product_id,variant_id,quantity').eq('cart_id', cart.id)
      const merged = new Map<string, CartLine>()
      for (const l of [...(dbItems ?? []), ...readLocal()]) {
        const k = `${l.product_id}|${l.variant_id ?? ''}`
        const e = merged.get(k)
        merged.set(k, { product_id: l.product_id, variant_id: l.variant_id ?? null, quantity: clampQty((e?.quantity ?? 0) + l.quantity) })
      }
      const result = [...merged.values()]
      for (const l of result) await persist(cart.id, l)
      writeLocal([])
      if (!cancelled) setLines(result)
    })()
    return () => { cancelled = true }
  }, [uid, loading])

  async function persist(cid: string, l: CartLine) {
    let q = supabase.from('cart_items').select('id').eq('cart_id', cid).eq('product_id', l.product_id)
    q = l.variant_id ? q.eq('variant_id', l.variant_id) : q.is('variant_id', null)
    const { data: ex } = await q.maybeSingle()
    if (ex) await supabase.from('cart_items').update({ quantity: l.quantity }).eq('id', ex.id)
    else await supabase.from('cart_items').insert({ cart_id: cid, product_id: l.product_id, variant_id: l.variant_id, quantity: l.quantity })
  }
  async function dbRemove(cid: string, pid: string, vid: string | null) {
    let q = supabase.from('cart_items').delete().eq('cart_id', cid).eq('product_id', pid)
    q = vid ? q.eq('variant_id', vid) : q.is('variant_id', null)
    await q
  }

  const commit = useCallback((next: CartLine[]) => { setLines(next); if (!uid) writeLocal(next) }, [uid])

  const api = useMemo<CartApi>(() => ({
    lines, count: lines.reduce((s, l) => s + l.quantity, 0),
    add: (l) => {
      const ex = lines.find((x) => same(x, l.product_id, l.variant_id))
      const line = { ...l, quantity: clampQty((ex?.quantity ?? 0) + l.quantity) }
      commit(ex ? lines.map((x) => (x === ex ? line : x)) : [...lines, line])
      if (cartId.current) void persist(cartId.current, line)
    },
    setQty: (pid, vid, q) => {
      const line = { product_id: pid, variant_id: vid, quantity: clampQty(q) }
      commit(lines.map((x) => (same(x, pid, vid) ? line : x)))
      if (cartId.current) void persist(cartId.current, line)
    },
    remove: (pid, vid) => { commit(lines.filter((x) => !same(x, pid, vid))); if (cartId.current) void dbRemove(cartId.current, pid, vid) },
    clear: () => {
      commit([]); writeLocal([])
      void (async () => {
        let cid = cartId.current
        if (!cid && uid) { const { data } = await supabase.from('carts').select('id').eq('user_id', uid).maybeSingle(); cid = data?.id ?? null }
        if (cid) await supabase.from('cart_items').delete().eq('cart_id', cid)
      })()
    },
  }), [lines, commit, uid])

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}
export function useCart() { const c = useContext(Ctx); if (!c) throw new Error('useCart outside CartProvider'); return c }

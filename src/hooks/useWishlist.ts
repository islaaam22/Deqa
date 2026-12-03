import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/services/auth'
import { getWishlist, toggleWishlist } from '@/services/account'

export function useWishlist() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const nav = useNavigate()
  const { data: ids = [] } = useQuery({ queryKey: ['wishlist', user?.id], queryFn: () => getWishlist(user!.id), enabled: !!user })
  const m = useMutation({
    mutationFn: ({ id, on }: { id: string; on: boolean }) => toggleWishlist(user!.id, id, on),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['wishlist'] }),
  })
  return {
    ids, has: (id: string) => ids.includes(id),
    toggle: (id: string) => (user ? m.mutate({ id, on: !ids.includes(id) }) : nav('/login')),
  }
}

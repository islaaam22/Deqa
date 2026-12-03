import { useQuery } from '@tanstack/react-query'
import * as api from '@/services/catalog'

const STALE = 60_000
export const useCategories = () => useQuery({ queryKey: ['categories'], queryFn: api.getCategories, staleTime: STALE })
export const useBanners = (p = 'hero') => useQuery({ queryKey: ['banners', p], queryFn: () => api.getBanners(p), staleTime: STALE })
export const useBranches = () => useQuery({ queryKey: ['branches'], queryFn: api.getBranches, staleTime: STALE })
export const useDelivery = () => useQuery({ queryKey: ['delivery'], queryFn: api.getDeliveryZones, staleTime: STALE })
export const useInstallation = () => useQuery({ queryKey: ['installation'], queryFn: api.getInstallation, staleTime: STALE })
export const useWarranty = () => useQuery({ queryKey: ['warranty'], queryFn: api.getWarranty, staleTime: STALE })
export const useSettings = () => useQuery({ queryKey: ['settings'], queryFn: api.getStoreSettings, staleTime: STALE })
export const useProducts = (q: api.ProductQuery) => useQuery({ queryKey: ['products', q], queryFn: () => api.getProducts(q), staleTime: 30_000, placeholderData: (prev) => prev })
export const useHomeSections = (prefix: string) => useQuery({ queryKey: ['home-sections', prefix], queryFn: () => api.getHomeSections(prefix), staleTime: STALE })
export const useRatingStats = () => useQuery({ queryKey: ['rating-stats'], queryFn: api.getRatingStats, staleTime: STALE })
export const useSiteRating = () => useQuery({ queryKey: ['site-rating'], queryFn: api.getSiteRating, staleTime: STALE })
export const useLatestReviews = () => useQuery({ queryKey: ['latest-reviews'], queryFn: api.getLatestReviews, staleTime: STALE })
export const useProductReviews = (id?: string) => useQuery({ queryKey: ['product-reviews', id], queryFn: () => api.getProductReviews(id!), enabled: !!id, staleTime: STALE })

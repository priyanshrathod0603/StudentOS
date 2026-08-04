import { useState, useEffect, useCallback } from 'react'
import { apiClient } from '@/services/api'
import { toast } from 'sonner'

export interface ApiItem {
  id: string
  title?: string
  [key: string]: unknown
}

interface UseApiResourceOptions {
  onError?: (msg: string) => void
}

export function useApiResource<T extends ApiItem>(endpoint: string, opts?: UseApiResourceOptions) {
  const [items, setItems] = useState<T[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAll = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await apiClient.get<T[]>(endpoint)
      setItems(Array.isArray(res.data) ? res.data : [])
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to load data'
      setError(msg)
      opts?.onError?.(msg)
    } finally {
      setIsLoading(false)
    }
  }, [endpoint])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  const create = useCallback(async (body: Partial<T>): Promise<T | null> => {
    try {
      const res = await apiClient.post<T>(endpoint, body)
      if (res.data) {
        setItems(prev => [res.data as T, ...prev])
        return res.data
      }
      return null
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to create'
      toast.error(msg)
      return null
    }
  }, [endpoint])

  const update = useCallback(async (id: string, body: Partial<T>): Promise<T | null> => {
    try {
      const res = await apiClient.put<T>(`${endpoint}/${id}`, body)
      if (res.data) {
        setItems(prev => prev.map(item => item.id === id ? res.data as T : item))
        return res.data
      }
      return null
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to update'
      toast.error(msg)
      return null
    }
  }, [endpoint])

  const remove = useCallback(async (id: string): Promise<boolean> => {
    try {
      await apiClient.delete(`${endpoint}/${id}`)
      setItems(prev => prev.filter(item => item.id !== id))
      return true
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to delete'
      toast.error(msg)
      return false
    }
  }, [endpoint])

  return { items, isLoading, error, fetchAll, create, update, remove }
}

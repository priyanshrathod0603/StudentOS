import type { User } from '@/types/auth'

export const STORAGE_KEY = 'studentos_auth'

export interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: import('@/types/auth').LoginCredentials) => Promise<void>
  register: (data: import('@/types/auth').RegisterData) => Promise<void>
  logout: () => void
  forgotPassword: (email: string) => Promise<void>
  resetPassword: (newPassword: string) => Promise<void>
}

export const DEFAULT_USER: User = {
  id: '1',
  name: 'Admin User',
  email: 'admin@studentos.com',
  createdAt: new Date(),
}

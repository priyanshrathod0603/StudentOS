import React, { useState, useEffect, ReactNode } from 'react'
import type { User, AuthState, LoginCredentials, RegisterData } from '@/types/auth'
import { STORAGE_KEY } from './authConstants'
import { AuthContext } from './authContextValue'
import { apiClient, cancelPendingRequests } from '@/services/api'
import { storage } from '@/services/storage'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  })

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (parsed && parsed.user && typeof parsed.user === 'object' && parsed.user.id && parsed.user.email && parsed.isAuthenticated === true) {
          setState({
            user: parsed.user,
            isAuthenticated: true,
            isLoading: false,
          })
          return
        }
      }
    } catch {
      // Clear corrupt stored session
    }

    clearAllAuthStorage()
    setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    })
  }, [])

  const clearAllAuthStorage = () => {
    try {
      localStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem('auth_token')
      localStorage.removeItem('user_cache')
      storage.clear()
      localStorage.clear()
      sessionStorage.clear()
    } catch (e) {
      console.error('Error clearing storage:', e)
    }
  }

  const updateStorage = (user: User | null, isAuthenticated: boolean) => {
    if (user && isAuthenticated) {
      const data = { user, isAuthenticated: true }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      setState({ user, isAuthenticated: true, isLoading: false })
    } else {
      clearAllAuthStorage()
      setState({ user: null, isAuthenticated: false, isLoading: false })
    }
  }

  const login = async (credentials: LoginCredentials): Promise<void> => {
    try {
      const response = await apiClient.post<{ profile?: { full_name?: string; email?: string; id?: string } }>('/auth/login', {
        email: credentials.email,
        password: credentials.password,
      })

      const profile = response.data?.profile
      if (!profile) {
        throw new Error('Invalid email or password')
      }

      const user: User = {
        id: profile.id ?? 'local-user',
        name: profile.full_name ?? profile.email ?? credentials.email,
        email: profile.email ?? credentials.email,
        createdAt: new Date(),
      }

      updateStorage(user, true)
    } catch (error) {
      setState({ user: null, isAuthenticated: false, isLoading: false })
      throw error
    }
  }

  const register = async (data: RegisterData): Promise<void> => {
    try {
      const response = await apiClient.post<{ profile?: { full_name?: string; email?: string; id?: string } }>('/auth/register', {
        email: data.email,
        password: data.password,
        fullName: data.fullName,
        firebaseUid: `local-${Date.now()}`,
        recoveryQuestion: data.recoveryQuestion,
        recoveryAnswer: data.recoveryAnswer,
      })

      const profile = response.data?.profile
      if (!profile) {
        throw new Error('Registration failed')
      }

      const user: User = {
        id: profile.id ?? 'local-user',
        name: profile.full_name ?? data.fullName,
        email: profile.email ?? data.email,
        createdAt: new Date(),
      }

      updateStorage(user, true)
    } catch (error) {
      setState({ user: null, isAuthenticated: false, isLoading: false })
      throw error
    }
  }

  const logout = () => {
    cancelPendingRequests()
    clearAllAuthStorage()
    setState({ user: null, isAuthenticated: false, isLoading: false })
  }

  const forgotPassword = async (email: string): Promise<void> => {
    await apiClient.post('/auth/forgot-password', { email })
  }

  const resetPassword = async (_newPassword: string): Promise<void> => {
    await Promise.resolve()
  }

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, forgotPassword, resetPassword }}>
      {children}
    </AuthContext.Provider>
  )
}

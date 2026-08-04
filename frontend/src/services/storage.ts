const STORAGE_PREFIX = 'studentos_'

export interface StorageService {
  get<T>(key: string): T | null
  set<T>(key: string, value: T): void
  remove(key: string): void
  clear(): void
}

const localStorageService: StorageService = {
  get<T>(key: string): T | null {
    if (typeof window === 'undefined') return null
    try {
      const item = localStorage.getItem(`${STORAGE_PREFIX}${key}`)
      return item ? JSON.parse(item) : null
    } catch {
      return null
    }
  },

  set<T>(key: string, value: T): void {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value))
    } catch (error) {
      console.error(`Error setting storage key "${key}":`, error)
    }
  },

  remove(key: string): void {
    if (typeof window === 'undefined') return
    localStorage.removeItem(`${STORAGE_PREFIX}${key}`)
  },

  clear(): void {
    if (typeof window === 'undefined') return
    Object.keys(localStorage)
      .filter((key) => key.startsWith(STORAGE_PREFIX))
      .forEach((key) => localStorage.removeItem(key))
  },
}

export const storage = localStorageService

export const storageKeys = {
  auth: 'auth',
  attendance: 'attendance',
  study: 'study',
  todos: 'todos',
  finance: 'finance',
  calendar: 'calendar',
  notes: 'notes',
  assignments: 'assignments',
  settings: 'settings',
} as const
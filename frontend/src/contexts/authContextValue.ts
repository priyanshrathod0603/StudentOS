import { createContext } from 'react'
import type { AuthContextType } from './authConstants'

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

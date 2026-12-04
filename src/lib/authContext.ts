import type { Session } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'

export interface AuthState {
  session: Session | null
  loading: boolean
  name: string
}

export const AuthContext = createContext<AuthState>({ session: null, loading: false, name: '' })

export const useAuth = () => useContext(AuthContext)

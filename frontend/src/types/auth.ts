export interface User {
  id: string
  name: string
  email: string
  createdAt: Date
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
}

export interface LoginCredentials {
  email: string
  password: string
  rememberMe: boolean
}

export interface RegisterData {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  recoveryQuestion: string
  recoveryAnswer: string
}

export interface RecoveryQuestion {
  value: string
  label: string
}

export const RECOVERY_QUESTIONS: RecoveryQuestion[] = [
  { value: 'pet_name', label: "Pet's Name" },
  { value: 'birth_city', label: 'Birth City' },
  { value: 'favourite_teacher', label: 'Favourite Teacher' },
  { value: 'first_school', label: 'First School' },
  { value: 'favourite_food', label: 'Favourite Food' },
  { value: 'custom', label: 'Custom Question' },
]

export interface ForgotPasswordStep1 {
  email: string
}

export interface ForgotPasswordStep2 {
  recoveryQuestion: string
  recoveryAnswer: string
}

export interface ForgotPasswordStep3 {
  newPassword: string
  confirmPassword: string
}
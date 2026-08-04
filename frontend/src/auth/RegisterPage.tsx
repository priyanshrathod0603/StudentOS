import * as React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { useAuth } from '@/contexts'
import { Button, Input, Select, Checkbox, Card, Separator } from '@/components/ui'
import { RECOVERY_QUESTIONS } from '@/types/auth'
import { User, Mail, Lock, Shield, Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'

const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  recoveryQuestion: z.string().min(1, 'Please select a recovery question'),
  recoveryAnswer: z.string().min(1, 'Recovery answer is required'),
  terms: z.boolean().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

type RegisterForm = z.infer<typeof registerSchema>

export function RegisterPage() {
  const navigate = useNavigate()
  const { register: registerUser } = useAuth()
  const [showPassword, setShowPassword] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true)
    try {
      await registerUser(data)
      toast.success('Account created successfully!')
      navigate('/dashboard', { replace: true })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Registration failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full"
    >
      <Card variant="hover" padding="lg" className="animate-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-light text-primary mb-4">
            <User className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-text">Create Account</h1>
          <p className="text-muted mt-2">Start your StudentOS journey today</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <Input
            label="Full Name"
            type="text"
            placeholder="John Doe"
            {...register('fullName')}
            error={errors.fullName?.message}
            disabled={isLoading}
            leftIcon={<User className="h-5 w-5 text-muted" aria-hidden="true" />}
          />

          <Input
            label="Email"
            type="email"
            placeholder="you@student.com"
            {...register('email')}
            error={errors.email?.message}
            disabled={isLoading}
            leftIcon={<Mail className="h-5 w-5 text-muted" aria-hidden="true" />}
          />

          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              {...register('password')}
              error={errors.password?.message}
              disabled={isLoading}
              leftIcon={<Lock className="h-5 w-5 text-muted" aria-hidden="true" />}
              helperText="At least 8 characters"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-[38px] text-muted hover:text-text transition-colors"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>

          <Input
            label="Confirm Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            {...register('confirmPassword')}
            error={errors.confirmPassword?.message}
            disabled={isLoading}
            leftIcon={<Lock className="h-5 w-5 text-muted" aria-hidden="true" />}
          />

          <div className="pt-2">
            <label className="label">Recovery Question</label>
            <Select
              {...register('recoveryQuestion')}
              error={errors.recoveryQuestion?.message}
              disabled={isLoading}
              placeholder="Select a question"
              options={RECOVERY_QUESTIONS}
            />
          </div>

          <Input
            label="Recovery Answer"
            type="text"
            placeholder="Your answer"
            {...register('recoveryAnswer')}
            error={errors.recoveryAnswer?.message}
            disabled={isLoading}
            leftIcon={<Shield className="h-5 w-5 text-muted" aria-hidden="true" />}
            helperText="Used for password recovery"
          />

          <Checkbox
            {...register('terms')}
            label="I agree to the Terms of Service and Privacy Policy"
            id="terms"
            required
          />

          <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
            Create Account
          </Button>
        </form>

        <div className="mt-6">
          <Separator className="my-6" />
          <p className="text-center text-muted text-sm">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-primary hover:text-primary-hover">
              Sign In
            </Link>
          </p>
        </div>
      </Card>
    </motion.div>
  )
}

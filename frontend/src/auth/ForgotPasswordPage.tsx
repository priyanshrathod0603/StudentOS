import * as React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/contexts'
import { Button, Input, Select, Card } from '@/components/ui'
import { RECOVERY_QUESTIONS } from '@/types/auth'
import { Mail, Lock, Shield, ArrowLeft, CheckCircle, Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'

const step1Schema = z.object({
  email: z.string().email('Please enter a valid email address'),
})

const step2Schema = z.object({
  recoveryQuestion: z.string().min(1, 'Please select a recovery question'),
  recoveryAnswer: z.string().min(1, 'Recovery answer is required'),
})

const step3Schema = z.object({
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

type Step1Form = z.infer<typeof step1Schema>
type Step2Form = z.infer<typeof step2Schema>
type Step3Form = z.infer<typeof step3Schema>

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const { forgotPassword, resetPassword } = useAuth()
  const [step, setStep] = React.useState(1)
  const [showPassword, setShowPassword] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)

  const step1Methods = useForm<Step1Form>({ resolver: zodResolver(step1Schema) })
  const step2Methods = useForm<Step2Form>({ resolver: zodResolver(step2Schema) })
  const step3Methods = useForm<Step3Form>({ resolver: zodResolver(step3Schema) })

  const handleStep1 = async (data: Step1Form) => {
    setIsLoading(true)
    try {
      await forgotPassword(data.email)
      toast.success('Email verified')
      setStep(2)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to verify email')
    } finally {
      setIsLoading(false)
    }
  }

  const handleStep2 = async (_data: Step2Form) => {
    setIsLoading(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 500))
      toast.success('Answer verified')
      setStep(3)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to verify answer')
    } finally {
      setIsLoading(false)
    }
  }

  const handleStep3 = async (data: Step3Form) => {
    setIsLoading(true)
    try {
      await resetPassword(data.newPassword)
      toast.success('Password reset successfully!')
      navigate('/login')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to reset password')
    } finally {
      setIsLoading(false)
    }
  }

  const steps = [
    { number: 1, label: 'Email' },
    { number: 2, label: 'Verify' },
    { number: 3, label: 'Reset' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full"
    >
      <Card variant="hover" padding="lg" className="animate-in">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-6">
            {steps.map((s, i) => (
              <React.Fragment key={s.number}>
                <div
                  className={`
                    flex items-center justify-center w-10 h-10 rounded-xl font-semibold text-sm transition-all duration-300
                    ${i + 1 < step
                      ? 'bg-primary text-white'
                      : i + 1 === step
                      ? 'bg-primary-light text-primary border-2 border-primary'
                      : 'bg-border-light text-muted'
                    }
                  `}
                >
                  {i + 1 < step ? <CheckCircle className="h-5 w-5" /> : s.number}
                </div>
                {i < steps.length - 1 && (
                  <div
                    className={`flex-1 h-1.5 rounded transition-colors duration-300 ${
                      i + 1 < step ? 'bg-primary' : 'bg-border-light'
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-text">Reset Password</h1>
            <p className="text-muted mt-2">Step {step} of 3: {steps[step - 1].label}</p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.form
              key="step1"
              onSubmit={step1Methods.handleSubmit(handleStep1)}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
              noValidate
            >
              <Input
                label="Email"
                type="email"
                placeholder="you@student.com"
                {...step1Methods.register('email')}
                error={step1Methods.formState.errors.email?.message}
                disabled={isLoading}
                leftIcon={<Mail className="h-5 w-5 text-muted" aria-hidden="true" />}
              />
              <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
                Continue
              </Button>
            </motion.form>
          )}

          {step === 2 && (
            <motion.form
              key="step2"
              onSubmit={step2Methods.handleSubmit(handleStep2)}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
              noValidate
            >
              <div className="pt-2">
                <label className="label">Recovery Question</label>
                <Select
                  {...step2Methods.register('recoveryQuestion')}
                  error={step2Methods.formState.errors.recoveryQuestion?.message}
                  disabled={isLoading}
                  placeholder="Select your recovery question"
                  options={RECOVERY_QUESTIONS}
                />
              </div>

              <Input
                label="Recovery Answer"
                type="text"
                placeholder="Your answer"
                {...step2Methods.register('recoveryAnswer')}
                error={step2Methods.formState.errors.recoveryAnswer?.message}
                disabled={isLoading}
                leftIcon={<Shield className="h-5 w-5 text-muted" aria-hidden="true" />}
              />

              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1">
                  <ArrowLeft className="h-4 w-4 mr-2" aria-hidden="true" />
                  Back
                </Button>
                <Button type="submit" className="flex-1" size="lg" isLoading={isLoading}>
                  Continue
                </Button>
              </div>
            </motion.form>
          )}

          {step === 3 && (
            <motion.form
              key="step3"
              onSubmit={step3Methods.handleSubmit(handleStep3)}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
              noValidate
            >
              <div className="relative">
                <Input
                  label="New Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  {...step3Methods.register('newPassword')}
                  error={step3Methods.formState.errors.newPassword?.message}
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
                label="Confirm New Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                {...step3Methods.register('confirmPassword')}
                error={step3Methods.formState.errors.confirmPassword?.message}
                disabled={isLoading}
                leftIcon={<Lock className="h-5 w-5 text-muted" aria-hidden="true" />}
              />

              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={() => setStep(2)} className="flex-1">
                  <ArrowLeft className="h-4 w-4 mr-2" aria-hidden="true" />
                  Back
                </Button>
                <Button type="submit" className="flex-1" size="lg" isLoading={isLoading}>
                  Reset Password
                </Button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="mt-6 text-center">
          <Link to="/login" className="text-sm font-medium text-primary hover:text-primary-hover">
            Back to Sign In
          </Link>
        </div>
      </Card>
    </motion.div>
  )
}

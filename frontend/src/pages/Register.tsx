import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Mail, Lock, User } from 'lucide-react'
import Desk from '@/components/Desk'
import Logo from '@/components/Logo'
import { useAuth } from '@/hooks/useAuth'
import { problemMessage } from '@/lib/api'
import { Spinner } from '@/components/ui/Spinner'

// NOTE: there is intentionally NO role field. Backend ignores it; new users
// are always created as CLIENT. Admins must be promoted via DB or an admin API.
const schema = z.object({
  fullName: z.string().min(2, 'Full name is too short').max(120),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
})

type FormValues = z.infer<typeof schema>

export default function Register() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [apiError, setApiError] = useState<string>('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const onSubmit = handleSubmit(async values => {
    setApiError('')
    try {
      await registerUser(values)
      navigate('/dashboard', { replace: true })
    } catch (e) {
      setApiError(problemMessage(e, 'Registration failed'))
    }
  })

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="hidden flex-col justify-center gap-10 bg-wine p-16 text-white lg:flex"><Desk /><p className="font-serif text-5xl font-semibold leading-tight tracking-tight">Start your account book</p></aside>
      <div className="grid place-items-center p-6"><div className="w-full max-w-md">
        <div className="mb-8">
          <Logo className="mb-10 text-wine" />
          <h1 className="title">Create Account</h1>
          <p className="text-sm text-muted mt-1">Your projects, clients and hours in one book.</p>
        </div>

        <form onSubmit={onSubmit} className="card space-y-4">
          {apiError && (
            <div role="alert" className="text-sm text-bad bg-bad/10 border border-bad/30 rounded-md p-3">
              {apiError}
            </div>
          )}

          <Field id="fullName" label="Full Name" icon={<User size={16} />}
                 error={errors.fullName?.message} register={register('fullName')}
                 autoComplete="name" placeholder="Jane Doe" />

          <Field id="email" label="Email" type="email" icon={<Mail size={16} />}
                 error={errors.email?.message} register={register('email')}
                 autoComplete="email" placeholder="you@example.com" />

          <Field id="password" label="Password" type="password" icon={<Lock size={16} />}
                 error={errors.password?.message} register={register('password')}
                 autoComplete="new-password" placeholder="At least 8 characters" />

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
            {isSubmitting ? <><Spinner /> Creating…</> : 'Create Account'}
          </button>

          <p className="text-center text-sm text-muted">
            Already have an account?{' '}
            <Link to="/login" className="text-wine hover:text-wine font-medium">
              Sign in
            </Link>
          </p>
        </form>
      </div></div>
    </div>
  )
}

function Field({
  id, label, type = 'text', icon, error, register, placeholder, autoComplete,
}: {
  id: string
  label: string
  type?: string
  icon: React.ReactNode
  error?: string
  register: ReturnType<ReturnType<typeof useForm>['register']>
  placeholder?: string
  autoComplete?: string
}) {
  return (
    <div>
      <label htmlFor={id} className="form-label">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">{icon}</span>
        <input
          id={id}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          className="input pl-9"
          {...register}
        />
      </div>
      {error && <p className="form-error">{error}</p>}
    </div>
  )
}

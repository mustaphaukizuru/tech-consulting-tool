import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Mail, Lock } from 'lucide-react'
import Desk from '@/components/Desk'
import Logo from '@/components/Logo'
import { useAuth } from '@/hooks/useAuth'
import { problemMessage } from '@/lib/api'
import { Spinner } from '@/components/ui/Spinner'

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

type FormValues = z.infer<typeof schema>

interface LocationState {
  from?: { pathname?: string }
}

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [apiError, setApiError] = useState<string>('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    // The public demo has no server, so any details work and these are filled in.
    defaultValues: import.meta.env.VITE_DEMO === 'true' ? { email: 'demo@demo.example', password: 'demo' } : undefined,
  })

  const onSubmit = handleSubmit(async values => {
    setApiError('')
    try {
      await login(values)
      const state = location.state as LocationState | null
      navigate(state?.from?.pathname ?? '/dashboard', { replace: true })
    } catch (e) {
      setApiError(problemMessage(e, 'Invalid credentials'))
    }
  })

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="hidden flex-col justify-center gap-10 bg-wine p-16 text-white lg:flex"><Desk /><p className="font-serif text-5xl font-semibold leading-tight tracking-tight">Every hour in its place</p></aside>
      <div className="grid place-items-center p-6"><div className="w-full max-w-md">
        <div className="mb-8">
          <Logo className="mb-10 text-wine" />
          <h1 className="title">Welcome back</h1>
          <p className="text-sm text-muted mt-1">Sign in to see your projects and hours.</p>
        </div>

        <form onSubmit={onSubmit} className="card space-y-4">
          {apiError && (
            <div role="alert" className="text-sm text-bad bg-bad/10 border border-bad/30 rounded-md p-3">
              {apiError}
            </div>
          )}

          <div>
            <label htmlFor="email" className="form-label">Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                id="email"
                type="email"
                autoComplete="email"
                className="input pl-9"
                placeholder="you@example.com"
                {...register('email')}
              />
            </div>
            {errors.email && <p className="form-error">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="password" className="form-label">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                className="input pl-9"
                placeholder="••••••••"
                {...register('password')}
              />
            </div>
            {errors.password && <p className="form-error">{errors.password.message}</p>}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
            {isSubmitting ? <><Spinner /> Signing in…</> : 'Sign In'}
          </button>

          <p className="text-center text-sm text-muted">
            Don't have an account?{' '}
            <Link to="/register" className="text-wine hover:text-wine font-medium">
              Register
            </Link>
          </p>
        </form>
      </div></div>
    </div>
  )
}

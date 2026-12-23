import { useState } from 'react'
import { useAuthStore } from '../store/authStore'

export default function AdminGate({ children }) {
  const {
    user,
    profile,
    loading: authLoading,
    signInWithPassword,
    signOut,
    isAdmin,
  } = useAuthStore()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [emailError, setEmailError] = useState('')

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (isAdmin()) return children

  if (user && !isAdmin()) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 py-20">
        <div className="glass-card p-8 md:p-10 w-full max-w-md text-center" style={{ borderRadius: 0, borderTop: '3px solid #840E20' }}>
          <div className="text-3xl mb-3">🔒</div>
          <h1
            className="text-2xl font-900 text-cream mb-2"
            style={{ fontFamily: "'League Spartan', sans-serif", fontWeight: 900 }}
          >
            Access Denied
          </h1>
          <p className="text-cream/70 font-times text-sm mb-6 leading-relaxed">
            Signed in as <strong className="text-gold">{user.email}</strong>, but your account does not have administrator privileges in <code className="text-cream/90 bg-maroon/60 px-1.5 py-0.5 border border-gold/20">public.users</code> (role: <span className="text-gold">{profile?.role || 'user'}</span>).
          </p>
          <div className="flex flex-col gap-3">
            <button onClick={signOut} className="btn-primary justify-center">
              Sign Out / Switch Account
            </button>
          </div>
        </div>
      </div>
    )
  }

  const handleEmailSubmit = async (e) => {
    e.preventDefault()
    setEmailError('')
    setLoading(true)
    try {
      await signInWithPassword(email, password)
    } catch (err) {
      setEmailError(err.message || 'Failed to sign in. Check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-20">
      <div className="glass-card p-8 md:p-10 w-full max-w-md" style={{ borderRadius: 0, borderTop: '3px solid #E6A122' }}>
        <div className="flex items-center justify-between mb-2">
          <h1
            className="text-2xl font-900 text-cream"
            style={{ fontFamily: "'League Spartan', sans-serif", fontWeight: 900 }}
          >
            Admin Portal
          </h1>
          <span className="text-gold text-xs font-spartan uppercase tracking-widest px-2 py-0.5 border border-gold/30">
            Protected
          </span>
        </div>
        <p className="text-cream/65 font-times text-sm mb-6">
          Sign in with your KERIS administrator account.
        </p>

        <form onSubmit={handleEmailSubmit} className="flex flex-col gap-4">
          <div>
            <label htmlFor="admin-email" className="block text-cream/75 text-xs font-spartan uppercase tracking-wider mb-1.5">
              Admin Email
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="username"
              spellCheck={false}
              enterKeyHint="next"
              value={email}
              onChange={e => { setEmail(e.target.value); setEmailError('') }}
              placeholder="admin@example.com"
              required
              autoFocus
              className="keris-input"
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="block text-cream/75 text-xs font-spartan uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              enterKeyHint="done"
              value={password}
              onChange={e => { setPassword(e.target.value); setEmailError('') }}
              placeholder="••••••••"
              required
              className="keris-input"
            />
          </div>
          {emailError && (
            <p className="text-red-400 text-xs font-times -mt-1">{emailError}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary justify-center mt-2 disabled:opacity-50"
          >
            {loading ? 'Verifying role…' : 'Sign In'}
          </button>
          <p className="text-cream/65 text-xs font-times text-center mt-2">
            Verifies <code className="text-gold/80">role = 'admin'</code> from the <code className="text-gold/80">public.users</code> table.
          </p>
        </form>
      </div>
    </div>
  )
}

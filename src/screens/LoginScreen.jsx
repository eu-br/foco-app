import { useState } from 'react'
import { Sparkles, Mail, ArrowRight, Loader2 } from 'lucide-react'
import { authAPI } from '@/api'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    if (!email.trim()) return
    setLoading(true)
    setError(null)
    try {
      await authAPI.signInWithEmail(email.trim())
      setSent(true)
    } catch (err) {
      setError(err.message || 'Erro ao enviar link')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-amber-50/30 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="font-display text-5xl font-semibold text-slate-900 mb-2">
            Foco<span className="text-amber-600">.</span>
          </div>
          <p className="text-sm text-slate-500">
            Estudo inteligente para o ENEM
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          {!sent ? (
            <>
              <div className="font-display text-xl font-semibold text-slate-900 mb-1">
                Entrar
              </div>
              <p className="text-sm text-slate-500 mb-5">
                Vamos enviar um link mágico pro seu email — sem senha.
              </p>

              <form onSubmit={submit} className="space-y-3">
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className="w-full pl-10 pr-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-slate-900"
                    disabled={loading}
                    required
                  />
                </div>

                {error && (
                  <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || !email.trim()}
                  className="w-full bg-slate-900 disabled:bg-slate-300 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Enviando...
                    </>
                  ) : (
                    <>
                      Receber link <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-4 animate-fadeUp">
              <div className="w-14 h-14 mx-auto bg-emerald-100 rounded-full flex items-center justify-center mb-3">
                <Sparkles size={26} className="text-emerald-600" />
              </div>
              <div className="font-display text-xl font-semibold text-slate-900 mb-1">
                Link enviado!
              </div>
              <p className="text-sm text-slate-600 mb-3">
                Confira <strong>{email}</strong> e clique no link para entrar.
              </p>
              <p className="text-xs text-slate-400">
                O link expira em 1 hora. Não esqueça de verificar a caixa de spam.
              </p>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          Ao continuar, você concorda em receber emails de produto.
        </p>
      </div>
    </div>
  )
}

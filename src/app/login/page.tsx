'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { ADMIN_EMAIL } from '@/lib/admin'

export default function LoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace('/items')
    })
  }, [router])

  const submit = async () => {
    setBusy(true)
    setMsg('')

    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) throw error

        setMsg('회원가입 완료! 이메일 확인이 꺼져있으면 바로 로그인하세요.')
        setMode('signin')
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error

        router.replace('/items')
      }
    } catch (e: any) {
      setMsg('오류: ' + (e?.message ?? '알 수 없는 오류'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0714d8] px-4 py-10 text-white">
      {/* background graphic */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[8%] top-[12%] h-3 w-3 bg-lime-400 shadow-[12px_0_0_#4ade80,0_12px_0_#4ade80,12px_12px_0_#4ade80]" />
        <div className="absolute right-[13%] top-[22%] h-2 w-2 bg-white/40" />
        <div className="absolute bottom-[18%] right-[18%] h-3 w-3 bg-lime-400 shadow-[12px_0_0_#4ade80,0_12px_0_#4ade80,12px_12px_0_#4ade80]" />
        <div className="absolute bottom-[10%] left-[9%] h-2 w-2 bg-white/25" />

        <div className="absolute left-1/2 top-0 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-lime-300/15 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-[30rem] w-[30rem] rounded-full bg-white/10 blur-3xl" />
      </div>

      {/* left typography */}
      <div className="pointer-events-none absolute left-8 top-8 hidden lg:block">
        <p className="font-serif text-[8rem] font-black leading-[0.78] tracking-[-0.08em] text-white/10">
          LOGIN
          <br />
          ON
          <br />
          CHAIN
        </p>
      </div>

      {/* login window */}
      <section className="relative z-10 w-full max-w-[520px] overflow-hidden rounded-[1.8rem] border border-white/25 bg-white/[0.08] shadow-[0_30px_100px_rgba(0,0,0,0.28)] backdrop-blur-xl">
        {/* XP-like title bar */}
        <div className="flex items-center justify-between border-b border-white/20 bg-[#050b96] px-5 py-3">
          <div className="flex items-center gap-3">
            <span className="h-3 w-3 rounded-full bg-lime-400" />
            <p className="text-sm font-black tracking-wide text-white">
              ChainFind Login
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push('/')}
            className="flex h-7 w-7 items-center justify-center border border-white/50 bg-white text-lg font-black leading-none !text-black transition hover:bg-lime-200"
            aria-label="처음으로"
          >
            ×
          </button>
        </div>

        <div className="p-7 sm:p-9">
          <button
            type="button"
            onClick={() => router.push('/')}
            className="mb-8 text-sm font-bold text-white/60 transition hover:text-lime-300"
          >
            ← 처음으로
          </button>

          <div className="mb-8">
            <p className="mb-3 text-xs font-black uppercase tracking-[0.35em] text-lime-300">
              {mode === 'signin' ? 'sign in' : 'sign up'}
            </p>

            <h1 className="font-serif text-5xl font-black leading-none tracking-[-0.06em] text-white sm:text-6xl">
              ChainFind<span className="text-lime-300">.</span>
            </h1>

            <p className="mt-4 text-base leading-7 text-blue-100">
              {mode === 'signin'
                ? '로그인하고 분실물 센터로 입장하세요.'
                : '시연용 계정을 생성하세요.'}
            </p>
          </div>

          <div className="space-y-4">
            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-[0.25em] text-white/50">
                email
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="이메일"
                className="w-full rounded-2xl border border-white/20 bg-white/10 px-5 py-4 text-sm font-semibold text-white outline-none placeholder:text-white/35 transition focus:border-lime-300 focus:bg-white/[0.14]"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-[0.25em] text-white/50">
                password
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="비밀번호 (6자 이상)"
                className="w-full rounded-2xl border border-white/20 bg-white/10 px-5 py-4 text-sm font-semibold text-white outline-none placeholder:text-white/35 transition focus:border-lime-300 focus:bg-white/[0.14]"
              />
            </label>

            <button
              type="button"
              onClick={submit}
              disabled={busy || !email || !password}
              className="inline-flex w-full items-center justify-center rounded-2xl bg-lime-300 px-6 py-4 text-sm font-black !text-[#0714d8] transition hover:-translate-y-1 hover:bg-white disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {busy ? '처리 중…' : mode === 'signin' ? '로그인' : '회원가입'}
            </button>
          </div>

          {msg && (
            <p className="mt-4 break-words rounded-2xl border border-lime-300/25 bg-lime-300/10 p-4 text-xs leading-6 text-lime-100">
              {msg}
            </p>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
              className="text-left text-sm font-bold text-lime-300 underline-offset-4 transition hover:underline"
            >
              {mode === 'signin'
                ? '계정이 없나요? 회원가입'
                : '이미 계정이 있나요? 로그인'}
            </button>

            <button
              type="button"
              onClick={() => router.push('/items')}
              className="text-left text-sm font-bold text-white/60 transition hover:text-white"
            >
              분실물 보러가기 →
            </button>
          </div>

          <div className="mt-8 rounded-2xl border border-white/15 bg-black/20 p-4">
            <p className="text-xs font-bold leading-6 text-white/55">
              관리자 계정은 <b className="text-lime-300">{ADMIN_EMAIL}</b> 으로
              로그인하세요.
              <br />
              일반 사용자는 다른 이메일이면 됩니다.
            </p>
          </div>
        </div>
      </section>

      {/* bottom label */}
      <div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-center text-xs font-bold uppercase tracking-[0.35em] text-white/35 sm:block">
        blockchain lost and found system
      </div>
    </main>
  )
}

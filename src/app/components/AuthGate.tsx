'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/useAuth'
import { supabase } from '@/lib/supabase'
import { isAdminEmail } from '@/lib/admin'
import WalletButton from './WalletButton'

export default function AuthGate({
  children,
  requireAdmin = false,
}: {
  children: React.ReactNode
  requireAdmin?: boolean
}) {
  const { session, email, loading } = useAuth()
  const router = useRouter()
  const admin = isAdminEmail(email)

  useEffect(() => {
    if (loading) return
    if (!session) router.replace('/login')
    else if (requireAdmin && !admin) router.replace('/items')
  }, [loading, session, admin, requireAdmin, router])

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0714d8] px-6 text-white">
        <div className="rounded-[2rem] border border-white/20 bg-white/10 px-8 py-6 text-center backdrop-blur">
          <p className="text-sm font-bold text-blue-100">불러오는 중…</p>
        </div>
      </main>
    )
  }

  if (!session || (requireAdmin && !admin)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0714d8] px-6 text-white">
        <div className="rounded-[2rem] border border-white/20 bg-white/10 px-8 py-6 text-center backdrop-blur">
          <p className="text-sm font-bold text-blue-100">접근 권한 확인 중…</p>
        </div>
      </main>
    )
  }

  return (
    <div className="min-h-screen bg-[#0714d8]">
      {/* 상단 바 */}
      <header className="sticky top-0 z-50 border-b border-white/15 bg-[#0714d8]/85 text-white backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-4 sm:px-10 lg:px-16">
          <div className="flex items-center gap-3">
            <Link
              href="/items"
              className="text-xl font-black tracking-tight text-white"
            >
              ChainFind<span className="text-lime-300">.</span>
            </Link>

            {admin && (
              <Link
                href="/admin"
                className="rounded-full border border-lime-300/40 bg-lime-300/15 px-3 py-1 text-xs font-black !text-lime-200 transition hover:bg-lime-300 hover:!text-[#0714d8]"
              >
                관리자 페이지
              </Link>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="hidden text-xs font-medium text-blue-100/80 sm:inline">
              {email}
            </span>

            <span
              className={`rounded-full px-3 py-1 text-[10px] font-black ${
                admin
                  ? 'bg-lime-300 !text-[#0714d8]'
                  : 'bg-white/15 !text-white'
              }`}
            >
              {admin ? '관리자' : '사용자'}
            </span>

            <div className="rounded-full border border-white/20 bg-white/10 px-3 py-1">
              <WalletButton />
            </div>

            <button
              type="button"
              onClick={async () => {
                await supabase.auth.signOut()
                window.location.href = '/login'
              }}
              className="text-xs font-bold text-blue-100/70 transition hover:text-lime-300"
            >
              로그아웃
            </button>
          </div>
        </div>
      </header>

      {/* children을 max-width로 가두지 않음 */}
      <main className="min-h-screen">{children}</main>
    </div>
  )
}

'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import AuthGate from '../components/AuthGate'
import { supabase } from '@/lib/supabase'
import { STATUS_LABEL, STATUS_STYLE } from '@/lib/admin'

type Row = {
  item_id: string
  name: string
  category: string | null
  found_location: string | null
  status: string
}

function ItemsInner() {
  const [items, setItems] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('items')
      .select('item_id,name,category,found_location,status')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setItems((data as Row[]) ?? [])
        setLoading(false)
      })
  }, [])

  return (
    <section className="relative min-h-[calc(100vh-80px)] overflow-hidden bg-[#0714d8] px-6 py-12 text-white sm:px-10 lg:px-16">
      {/* background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[8%] top-[12%] h-3 w-3 bg-lime-400 shadow-[12px_0_0_#4ade80,0_12px_0_#4ade80,12px_12px_0_#4ade80]" />
        <div className="absolute right-[14%] top-[22%] h-2 w-2 bg-white/40" />
        <div className="absolute bottom-[18%] right-[12%] h-3 w-3 bg-lime-400 shadow-[12px_0_0_#4ade80,0_12px_0_#4ade80,12px_12px_0_#4ade80]" />
        <div className="absolute -right-28 top-20 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-lime-300/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* page heading */}
        <div className="mb-12 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="mb-5 text-sm font-black uppercase tracking-[0.35em] text-lime-300">
              lost items
            </p>

            <h1 className="font-serif text-6xl font-black leading-[0.9] tracking-[-0.06em] text-white sm:text-7xl lg:text-8xl">
              Browse
              <br />
              ChainFind.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-blue-100 sm:text-lg">
              등록된 분실물을 확인하고, 본인의 물건으로 추정되는 항목에 소유권
              확인 요청을 남길 수 있습니다.
            </p>
          </div>

          <div className="rounded-[2rem] border border-white/30 bg-white p-6 text-[#0714d8] shadow-[0_24px_80px_rgba(0,0,0,0.18)]">
            <p className="text-sm font-black text-[#0714d8]/60">
              현재 등록된 분실물
            </p>
            <p className="mt-2 text-5xl font-black text-[#0714d8]">
              {loading ? '...' : items.length}
            </p>
            <p className="mt-2 text-sm font-bold text-[#0714d8]/60">
              items on ChainFind
            </p>
          </div>
        </div>

        {/* loading */}
        {loading && (
          <div className="rounded-[2rem] border border-white/30 bg-white px-6 py-16 text-center text-[#0714d8] shadow-[0_24px_80px_rgba(0,0,0,0.16)]">
            <p className="text-sm font-black">불러오는 중…</p>
          </div>
        )}

        {/* empty */}
        {!loading && items.length === 0 && (
          <div className="rounded-[2rem] border border-dashed border-white/40 bg-white px-6 py-20 text-center text-[#0714d8] shadow-[0_24px_80px_rgba(0,0,0,0.16)]">
            <p className="text-2xl font-black">
              아직 등록된 분실물이 없습니다.
            </p>
            <p className="mt-4 text-sm font-medium text-[#0714d8]/60">
              관리자가 분실물을 등록하면 이곳에 목록이 표시됩니다.
            </p>
          </div>
        )}

        {/* item cards */}
        {!loading && items.length > 0 && (
          <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {items.map((it) => (
              <li
                key={it.item_id}
                className="depth-card group relative overflow-hidden rounded-[2rem] border border-white/30 bg-white p-6 text-[#0714d8] shadow-[0_24px_80px_rgba(0,0,0,0.16)]"
              >
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-lime-300/30 blur-2xl transition group-hover:bg-lime-300/50" />

                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-black ${
                        STATUS_STYLE[it.status] ?? ''
                      }`}
                    >
                      {STATUS_LABEL[it.status] ?? it.status}
                    </span>

                    {it.category && (
                      <span className="rounded-full bg-[#0714d8]/10 px-3 py-1 text-xs font-black text-[#0714d8]">
                        {it.category}
                      </span>
                    )}
                  </div>

                  <div className="mt-8">
                    <p className="mb-3 text-xs font-black uppercase tracking-[0.3em] text-lime-500">
                      item
                    </p>
                    <h2 className="text-3xl font-black tracking-tight text-[#0714d8]">
                      {it.name}
                    </h2>
                  </div>

                  <p className="mt-5 text-sm font-medium leading-7 text-[#0714d8]/70">
                    <span className="text-lime-500">●</span>{' '}
                    {it.found_location ?? '발견 장소 미등록'}
                  </p>

                  <Link
                    href={`/items/${it.item_id}`}
                    className="mt-8 inline-flex items-center justify-center rounded-full bg-[#0714d8] px-5 py-3 text-sm font-black !text-white transition group-hover:-translate-y-1 group-hover:bg-blue-900"
                  >
                    상세보기 <span className="ml-2 transition">→</span>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default function ItemsPage() {
  return (
    <AuthGate>
      <ItemsInner />
    </AuthGate>
  )
}

'use client'

import { useEffect, useState } from 'react'
import { useAccount, useWriteContract } from 'wagmi'
import AuthGate from '../components/AuthGate'
import { supabase } from '@/lib/supabase'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/lib/contract'
import { buildMetadata, buildMetadataURI } from '@/lib/metadata'

function AdminInner() {
  const { address } = useAccount()
  const { writeContractAsync } = useWriteContract()

  const [form, setForm] = useState({
    name: '',
    description: '',
    imageUrl: '',
    category: '',
    foundLocation: '',
    storageLocation: '',
  })
  const [busy, setBusy] = useState(false)
  const [regDb, setRegDb] = useState('')
  const [regChain, setRegChain] = useState('')
  const [reqs, setReqs] = useState<any[]>([])

  const loadReqs = () => {
    supabase
      .from('ownership_requests')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => setReqs(data ?? []))
  }

  useEffect(loadReqs, [])

  const set = (k: keyof typeof form, v: string) => {
    setForm({ ...form, [k]: v })
  }

  const register = async () => {
    if (!form.name.trim()) return

    setBusy(true)
    setRegDb('')
    setRegChain('')

    const itemId = `item-${Date.now()}`
    const metadata = buildMetadata({
      itemId,
      name: form.name,
      description: form.description,
      imageUrl: form.imageUrl,
      category: form.category,
      foundLocation: form.foundLocation,
      storageLocation: form.storageLocation,
      status: 'REGISTERED',
    })
    const metadataURI = buildMetadataURI(itemId)

    try {
      const { error } = await supabase.from('items').insert({
        item_id: itemId,
        name: form.name,
        description: form.description,
        image_url: form.imageUrl,
        category: form.category,
        found_location: form.foundLocation,
        storage_location: form.storageLocation,
        status: 'REGISTERED',
        metadata,
        metadata_uri: metadataURI,
      })

      if (error) throw error
      setRegDb(' DB 저장 성공: ' + itemId)

      try {
        const tx = await writeContractAsync({
          address: CONTRACT_ADDRESS as `0x${string}`,
          abi: CONTRACT_ABI,
          functionName: 'registerItem',
          args: [itemId, metadataURI],
        })

        await supabase
          .from('items')
          .update({ register_tx: tx })
          .eq('item_id', itemId)

        setRegChain('⛓️ 블록체인 기록 성공! Tx: ' + tx)
      } catch (e: any) {
        setRegChain(
          ' 블록체인 기록 실패 (DB 정상). 사유: ' +
            (e?.shortMessage ?? e?.message ?? '지갑 미연결/거절'),
        )
      }

      setForm({
        name: '',
        description: '',
        imageUrl: '',
        category: '',
        foundLocation: '',
        storageLocation: '',
      })
    } catch (e: any) {
      setRegDb(' DB 저장 실패: ' + (e?.message ?? '오류'))
    } finally {
      setBusy(false)
    }
  }

  const approveReturn = async (req: any) => {
    setBusy(true)

    try {
      await supabase
        .from('items')
        .update({ status: 'RETURNED' })
        .eq('item_id', req.item_id)

      await supabase
        .from('ownership_requests')
        .update({ status: 'APPROVED' })
        .eq('id', req.id)

      loadReqs()

      const returnedTo = (req.requester_wallet ??
        address ??
        CONTRACT_ADDRESS) as `0x${string}`

      try {
        const tx = await writeContractAsync({
          address: CONTRACT_ADDRESS,
          abi: CONTRACT_ABI,
          functionName: 'returnItem',
          args: [req.item_id, returnedTo],
        })

        await supabase
          .from('items')
          .update({ return_tx: tx })
          .eq('item_id', req.item_id)

        alert('반환 처리 완료 \n블록체인 Tx: ' + tx)
      } catch (e: any) {
        alert(
          'DB 반환 처리 완료 \n블록체인 기록만 실패: ' +
            (e?.shortMessage ?? e?.message),
        )
      }
    } finally {
      setBusy(false)
    }
  }

  const input =
    'w-full rounded-2xl border border-[#0714d8]/15 bg-white px-5 py-4 text-sm font-semibold text-[#0714d8] outline-none placeholder:text-[#0714d8]/40 transition focus:border-lime-400 focus:ring-4 focus:ring-lime-300/30'

  return (
    <section className="relative min-h-[calc(100vh-80px)] overflow-hidden bg-[#0714d8] px-6 py-12 text-white sm:px-10 lg:px-16">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[8%] top-[12%] h-3 w-3 bg-lime-400 shadow-[12px_0_0_#4ade80,0_12px_0_#4ade80,12px_12px_0_#4ade80]" />
        <div className="absolute right-[14%] top-[22%] h-2 w-2 bg-white/40" />
        <div className="absolute bottom-[18%] right-[12%] h-3 w-3 bg-lime-400 shadow-[12px_0_0_#4ade80,0_12px_0_#4ade80,12px_12px_0_#4ade80]" />
        <div className="absolute -right-28 top-20 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-lime-300/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="mb-5 text-sm font-black uppercase tracking-[0.35em] text-lime-300">
              admin console
            </p>

            <h1 className="font-serif text-6xl font-black leading-[0.9] tracking-[-0.06em] text-white sm:text-7xl lg:text-8xl">
              Register
              <br />
              lost items.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-blue-100 sm:text-lg">
              관리자는 분실물을 등록하고, 소유권 요청을 확인한 뒤 반환 처리를
              진행할 수 있습니다. DB 저장과 블록체인 기록 결과를 분리해서
              표시합니다.
            </p>
          </div>

          <div className="rounded-[2rem] border border-white/25 bg-white p-6 text-[#0714d8] shadow-[0_24px_80px_rgba(0,0,0,0.18)]">
            <p className="text-sm font-black text-[#0714d8]/60">
              등록 요청 관리
            </p>
            <p className="mt-2 text-5xl font-black text-[#0714d8]">
              {reqs.length}
            </p>
            <p className="mt-2 text-sm font-bold text-[#0714d8]/60">
              ownership requests
            </p>
          </div>
        </div>

        {/* register form */}
        <section className="depth-card overflow-hidden rounded-[2rem] border border-white/30 bg-white p-6 text-[#0714d8] shadow-[0_30px_100px_rgba(0,0,0,0.2)] sm:p-8">
          <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-4 flex items-center gap-3">
                <span className="rounded-full bg-lime-300 px-3 py-1 text-xs font-black !text-[#0714d8]">
                  관리자
                </span>
                <p className="text-sm font-black uppercase tracking-[0.3em] text-[#0714d8]/60">
                  register item
                </p>
              </div>

              <h2 className="text-3xl font-black text-[#0714d8]">
                분실물 등록
              </h2>
            </div>

            <p className="max-w-md text-sm font-medium leading-7 text-[#0714d8]/60">
              이미지와 상세 설명은 metadata로 저장하고, 등록 이력은 스마트
              컨트랙트에 기록합니다.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <input
              className={input}
              placeholder="물품명 *"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
            />

            <input
              className={input}
              placeholder="카테고리 (예: 지갑)"
              value={form.category}
              onChange={(e) => set('category', e.target.value)}
            />

            <input
              className={input}
              placeholder="발견 장소 (예: 도서관 2층)"
              value={form.foundLocation}
              onChange={(e) => set('foundLocation', e.target.value)}
            />

            <input
              className={input}
              placeholder="보관 장소 (예: 학생지원센터)"
              value={form.storageLocation}
              onChange={(e) => set('storageLocation', e.target.value)}
            />

            <input
              className={`${input} sm:col-span-2`}
              placeholder="이미지 URL (선택)"
              value={form.imageUrl}
              onChange={(e) => set('imageUrl', e.target.value)}
            />

            <textarea
              className={`${input} min-h-28 resize-none sm:col-span-2`}
              rows={3}
              placeholder="상세 설명"
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
            />
          </div>

          <button
            type="button"
            onClick={register}
            disabled={busy || !form.name.trim()}
            className="mt-6 inline-flex items-center justify-center rounded-2xl bg-[#0714d8] px-7 py-4 text-sm font-black !text-white transition hover:-translate-y-1 hover:bg-blue-900 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? '처리 중…' : '등록 (DB + 블록체인)'}
          </button>

          {(regDb || regChain) && (
            <div className="mt-6 grid gap-3">
              {regDb && (
                <p className="rounded-2xl border border-[#0714d8]/15 bg-[#0714d8]/5 p-4 text-sm font-semibold leading-7 text-[#0714d8]">
                  {regDb}
                </p>
              )}
              {regChain && (
                <p className="break-all rounded-2xl border border-[#0714d8]/15 bg-[#0714d8]/5 p-4 text-xs leading-6 text-[#0714d8]/70">
                  {regChain}
                </p>
              )}
            </div>
          )}
        </section>

        {/* requests */}
        <section className="mt-12">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-4 text-sm font-black uppercase tracking-[0.35em] text-lime-300">
                ownership requests
              </p>
              <h2 className="text-4xl font-black text-white">
                소유권 확인 요청 목록
              </h2>
            </div>
          </div>

          {reqs.length === 0 && (
            <div className="rounded-[2rem] border border-dashed border-white/40 bg-white px-6 py-16 text-center text-[#0714d8] shadow-[0_24px_80px_rgba(0,0,0,0.16)]">
              <p className="text-xl font-black">아직 요청이 없습니다.</p>
              <p className="mt-3 text-sm font-medium text-[#0714d8]/60">
                사용자가 소유권 확인 요청을 남기면 이곳에 표시됩니다.
              </p>
            </div>
          )}

          {reqs.length > 0 && (
            <ul className="grid gap-5 lg:grid-cols-2">
              {reqs.map((r) => (
                <li
                  key={r.id}
                  className="depth-card rounded-[2rem] border border-white/30 bg-white p-6 text-[#0714d8] shadow-[0_24px_80px_rgba(0,0,0,0.16)]"
                >
                  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                    <div className="min-w-0 text-sm">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="break-all text-base font-black text-[#0714d8]">
                          {r.item_id}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-black ${
                            r.status === 'APPROVED'
                              ? 'bg-[#0714d8]/10 !text-[#0714d8]/60'
                              : 'bg-lime-300 !text-[#0714d8]'
                          }`}
                        >
                          {r.status === 'APPROVED' ? '승인됨' : '대기 중'}
                        </span>
                      </div>

                      <p className="mt-5 leading-7 text-[#0714d8]/75">
                        <span className="font-black text-[#0714d8]">
                          요청자
                        </span>{' '}
                        {r.requester_email ?? '-'}
                      </p>

                      <p className="leading-7 text-[#0714d8]/75">
                        <span className="font-black text-[#0714d8]">근거</span>{' '}
                        {r.message}
                      </p>

                      <p className="mt-2 break-all text-xs leading-6 text-[#0714d8]/50">
                        지갑: {r.requester_wallet ?? '-'}
                      </p>
                    </div>

                    {r.status !== 'APPROVED' && (
                      <button
                        type="button"
                        onClick={() => approveReturn(r)}
                        disabled={busy}
                        className="shrink-0 rounded-2xl bg-[#0714d8] px-5 py-3 text-sm font-black !text-white transition hover:-translate-y-1 hover:bg-blue-900 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        반환 처리
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </section>
  )
}

export default function AdminPage() {
  return (
    <AuthGate requireAdmin>
      <AdminInner />
    </AuthGate>
  )
}

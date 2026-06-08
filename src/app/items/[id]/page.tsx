'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { keccak256, stringToHex } from 'viem'
import { useAccount, useWriteContract } from 'wagmi'
import AuthGate from '../../components/AuthGate'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/useAuth'
import { STATUS_LABEL, STATUS_STYLE } from '@/lib/admin'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/lib/contract'
import { getAttr } from '@/lib/metadata'

function DetailInner() {
  const params = useParams()
  const itemId = String(params.id)
  const { email } = useAuth()
  const { address } = useAccount()
  const { writeContractAsync } = useWriteContract()

  const [item, setItem] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [dbResult, setDbResult] = useState('')
  const [chainResult, setChainResult] = useState('')

  const load = () => {
    setLoading(true)

    supabase
      .from('items')
      .select('*')
      .eq('item_id', itemId)
      .single()
      .then(({ data }) => {
        setItem(data)
        setLoading(false)
      })
  }

  useEffect(load, [itemId])

  const requestOwnership = async () => {
    if (!message.trim()) return

    setBusy(true)
    setDbResult('')
    setChainResult('')

    try {
      const requestHash = keccak256(
        stringToHex(`${itemId}:${email}:${message}`),
      )

      const { error: reqErr } = await supabase
        .from('ownership_requests')
        .insert({
          item_id: itemId,
          requester_email: email,
          requester_wallet: address ?? null,
          message: message.trim(),
          request_hash: requestHash,
          status: 'PENDING',
        })

      if (reqErr) throw reqErr

      await supabase
        .from('items')
        .update({ status: 'REQUESTED' })
        .eq('item_id', itemId)

      setDbResult(' DB 저장 성공: 소유권 확인 요청이 접수되었습니다.')
      load()

      try {
        const tx = await writeContractAsync({
          address: CONTRACT_ADDRESS as `0x${string}`,
          abi: CONTRACT_ABI,
          functionName: 'requestOwnership',
          args: [itemId, requestHash],
        })

        await supabase
          .from('ownership_requests')
          .update({ request_tx: tx })
          .eq('item_id', itemId)
          .eq('request_hash', requestHash)

        setChainResult('⛓️ 블록체인 기록 성공! Tx: ' + tx)
      } catch (chainErr: any) {
        setChainResult(
          '⚠️ 블록체인 기록 실패 (DB는 정상). 사유: ' +
            (chainErr?.shortMessage ?? chainErr?.message ?? '지갑 미연결/거절'),
        )
      }
    } catch (e: any) {
      setDbResult(' DB 저장 실패: ' + (e?.message ?? '오류'))
    } finally {
      setBusy(false)
      setMessage('')
    }
  }

  if (loading) {
    return (
      <section className="relative min-h-[calc(100vh-80px)] overflow-hidden bg-[#0714d8] px-6 py-16 text-white sm:px-10 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <div className="rounded-[2rem] border border-white/30 bg-white px-6 py-20 text-center text-[#0714d8] shadow-[0_24px_80px_rgba(0,0,0,0.16)]">
            <p className="text-sm font-black">불러오는 중…</p>
          </div>
        </div>
      </section>
    )
  }

  if (!item) {
    return (
      <section className="relative min-h-[calc(100vh-80px)] overflow-hidden bg-[#0714d8] px-6 py-16 text-white sm:px-10 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <div className="rounded-[2rem] border border-white/30 bg-white px-6 py-20 text-center text-[#0714d8] shadow-[0_24px_80px_rgba(0,0,0,0.16)]">
            <p className="text-2xl font-black">존재하지 않는 분실물입니다.</p>
            <Link
              href="/items"
              className="mt-8 inline-flex rounded-full bg-[#0714d8] px-6 py-3 text-sm font-black !text-white transition hover:bg-blue-900"
            >
              목록으로 돌아가기
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const md = item.metadata ?? {}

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
        <div className="mb-10">
          <Link
            href="/items"
            className="mb-8 inline-flex text-sm font-bold text-blue-100 transition hover:text-lime-300"
          >
            ← 분실물 목록으로
          </Link>

          <p className="mb-5 text-sm font-black uppercase tracking-[0.35em] text-lime-300">
            item detail
          </p>

          <h1 className="font-serif text-6xl font-black leading-[0.9] tracking-[-0.06em] text-white sm:text-7xl lg:text-8xl">
            Verify
            <br />
            this item.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-blue-100 sm:text-lg">
            분실물 상세정보를 확인하고, 본인 물건으로 추정되면 소유권 확인
            요청을 남길 수 있습니다.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          {/* item detail card */}
          <article className="depth-card overflow-hidden rounded-[2rem] border border-white/30 bg-white text-[#0714d8] shadow-[0_30px_100px_rgba(0,0,0,0.2)]">
            {item.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <div className="flex max-h-[520px] w-full items-center justify-center overflow-auto border-b border-[#0714d8]/10 bg-[#0714d8]/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="max-h-[520px] w-full object-contain"
                />
              </div>
            ) : (
              <div className="flex h-64 w-full items-center justify-center border-b border-[#0714d8]/10 bg-[#0714d8]/5 text-6xl">
                ?
              </div>
            )}

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-black ${
                    STATUS_STYLE[item.status] ?? ''
                  }`}
                >
                  {STATUS_LABEL[item.status] ?? item.status}
                </span>

                {item.category && (
                  <span className="rounded-full bg-[#0714d8]/10 px-3 py-1 text-xs font-black text-[#0714d8]">
                    {item.category}
                  </span>
                )}
              </div>

              <div className="mt-8">
                <p className="mb-3 text-xs font-black uppercase tracking-[0.3em] text-lime-500">
                  lost item
                </p>
                <h2 className="text-4xl font-black tracking-tight text-[#0714d8] sm:text-5xl">
                  {item.name}
                </h2>
              </div>

              <p className="mt-6 text-base font-medium leading-8 text-[#0714d8]/70">
                {item.description ?? '-'}
              </p>

              <dl className="mt-8 grid gap-4 border-t border-[#0714d8]/15 pt-6 text-sm">
                <div className="grid gap-1 sm:grid-cols-[140px_1fr]">
                  <dt className="font-black text-[#0714d8]/45">발견 장소</dt>
                  <dd className="font-medium text-[#0714d8]/75">
                    {item.found_location ?? getAttr(md, 'location') ?? '-'}
                  </dd>
                </div>

                <div className="grid gap-1 sm:grid-cols-[140px_1fr]">
                  <dt className="font-black text-[#0714d8]/45">보관 장소</dt>
                  <dd className="font-medium text-[#0714d8]/75">
                    {item.storage_location ??
                      getAttr(md, 'storageLocation') ??
                      '-'}
                  </dd>
                </div>

                <div className="grid gap-1 sm:grid-cols-[140px_1fr]">
                  <dt className="font-black text-[#0714d8]/45">metadataURI</dt>
                  <dd className="break-all text-xs font-medium leading-6 text-[#0714d8]/55">
                    {item.metadata_uri ?? '-'}
                  </dd>
                </div>

                <div className="grid gap-1 sm:grid-cols-[140px_1fr]">
                  <dt className="font-black text-[#0714d8]/45">등록 Tx</dt>
                  <dd className="break-all text-xs font-medium leading-6 text-[#0714d8]/55">
                    {item.register_tx ?? '미기록'}
                  </dd>
                </div>
              </dl>
            </div>
          </article>

          {/* request card */}
          <aside className="space-y-5">
            <div className="rounded-[2rem] border border-white/30 bg-white p-6 text-[#0714d8] shadow-[0_24px_80px_rgba(0,0,0,0.16)] sm:p-8">
              <p className="mb-4 text-sm font-black uppercase tracking-[0.3em] text-lime-500">
                ownership request
              </p>

              <h3 className="text-3xl font-black text-[#0714d8]">
                내 물건인가요?
              </h3>

              <p className="mt-4 text-sm font-medium leading-7 text-[#0714d8]/65">
                본인임을 확인할 수 있는 특징을 적어주세요. 요청 내용은 DB에
                저장되고, 가능하면 블록체인에도 요청 이력이 기록됩니다.
              </p>

              {item.status !== 'RETURNED' ? (
                <>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={5}
                    placeholder="ex) 지갑 안에 학생증과 파란색 교통카드가 들어있습니다."
                    className="mt-6 w-full resize-none rounded-2xl border border-[#0714d8]/15 bg-white px-5 py-4 text-sm font-semibold text-[#0714d8] outline-none placeholder:text-[#0714d8]/40 transition focus:border-lime-400 focus:ring-4 focus:ring-lime-300/30"
                  />

                  <button
                    type="button"
                    onClick={requestOwnership}
                    disabled={busy || !message.trim()}
                    className="mt-4 inline-flex w-full items-center justify-center rounded-2xl bg-[#0714d8] px-6 py-4 text-sm font-black !text-white transition hover:-translate-y-1 hover:bg-blue-900 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {busy ? '처리 중…' : '소유권 확인 요청'}
                  </button>
                </>
              ) : (
                <div className="mt-6 rounded-2xl border border-lime-300/50 bg-lime-100 p-5">
                  <p className="text-sm font-black leading-7 text-[#0714d8]">
                    이 분실물은 이미 반환 완료 상태입니다.
                  </p>
                </div>
              )}
            </div>

            {(dbResult || chainResult) && (
              <div className="rounded-[2rem] border border-white/30 bg-white p-6 text-[#0714d8] shadow-[0_24px_80px_rgba(0,0,0,0.16)]">
                <p className="mb-4 text-sm font-black uppercase tracking-[0.3em] text-lime-500">
                  result
                </p>

                {dbResult && (
                  <p className="rounded-2xl border border-[#0714d8]/15 bg-[#0714d8]/5 p-4 text-sm font-semibold leading-7 text-[#0714d8]">
                    {dbResult}
                  </p>
                )}

                {chainResult && (
                  <p className="mt-3 break-all rounded-2xl border border-[#0714d8]/15 bg-[#0714d8]/5 p-4 text-xs leading-6 text-[#0714d8]/65">
                    {chainResult}
                  </p>
                )}
              </div>
            )}

            <div className="rounded-[2rem] border border-white/30 bg-white p-6 text-[#0714d8] shadow-[0_24px_80px_rgba(0,0,0,0.16)]">
              <p className="text-sm font-black uppercase tracking-[0.3em] text-lime-500">
                connected wallet
              </p>
              <p className="mt-4 break-all text-sm font-semibold leading-7 text-[#0714d8]/70">
                {address ?? '지갑이 연결되지 않았습니다.'}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}

export default function DetailPage() {
  return (
    <AuthGate>
      <DetailInner />
    </AuthGate>
  )
}

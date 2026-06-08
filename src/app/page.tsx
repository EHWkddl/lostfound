'use client'

import Link from 'next/link'
import { CSSProperties, useEffect, useState } from 'react'

const flowSteps = [
  {
    no: '01',
    title: '관리자 등록',
    desc: '관리자가 분실물 정보를 등록하고 metadataURI를 생성합니다.',
  },
  {
    no: '02',
    title: '사용자 요청',
    desc: '사용자는 본인 물건으로 추정되는 항목에 소유권 확인 요청을 남깁니다.',
  },
  {
    no: '03',
    title: '반환 처리',
    desc: '관리자가 요청 내용을 확인한 뒤 반환 상태로 변경합니다.',
  },
  {
    no: '04',
    title: '블록체인 기록',
    desc: '등록, 요청, 반환의 핵심 이력은 온체인 이벤트로 기록됩니다.',
  },
]

function clamp(value: number, min = 0, max = 1) {
  return Math.min(Math.max(value, min), max)
}

export default function HomePage() {
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const viewportHeight =
    typeof window !== 'undefined' ? window.innerHeight : 900

  const introFill = clamp(
    (scrollY - viewportHeight * 0.28) / (viewportHeight * 0.28),
  )

  const cardReveal = clamp(
    (scrollY - viewportHeight * 1.25) / (viewportHeight * 0.55),
  )

  const fillTextStyle = {
    '--fill': `${introFill * 100}%`,
  } as CSSProperties

  const revealStyle = {
    opacity: 0.25 + cardReveal * 0.75,
    transform: `translateY(${(1 - cardReveal) * 45}px)`,
  }

  return (
    <main className="min-h-screen bg-[#0714d8] text-white">
      {/* HERO: XP Desktop */}
      <section
        className="relative min-h-screen overflow-hidden bg-cover bg-center"
        style={{
          backgroundImage: "url('/images/chainfind-xp-hero.png')",
        }}
      >
        <div className="absolute inset-0 bg-black/0 max-md:bg-black/20" />

        <a
          href="#intro"
          aria-label="OK, Let's find it"
          className="absolute left-1/2 top-[57%] z-20 h-12 w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-sm transition hover:bg-white/10 max-md:top-[56%] max-md:w-[220px]"
        />

        <div className="absolute bottom-20 left-1/2 z-20 hidden -translate-x-1/2 rounded-full border border-white/30 bg-black/30 px-5 py-2 text-sm font-bold text-white backdrop-blur md:block">
          OK 버튼을 눌러 ChainFind 소개로 이동
        </div>
      </section>

      {/* INTRO: Blue Typography */}
      <section
        id="intro"
        className="motion-section relative min-h-[125vh] overflow-hidden bg-[#0714d8] px-6 py-20 text-white sm:px-10 lg:px-16"
      >
        <div className="absolute left-[10%] top-[18%] h-3 w-3 bg-lime-400 shadow-[12px_0_0_#4ade80,0_12px_0_#4ade80,12px_12px_0_#4ade80]" />
        <div className="absolute right-[16%] top-[28%] h-2 w-2 bg-white/40" />
        <div className="absolute bottom-[20%] right-[9%] h-2 w-2 bg-lime-400 shadow-[10px_0_0_#4ade80,0_10px_0_#4ade80,10px_10px_0_#4ade80]" />
        <div className="absolute left-[36%] top-[44%] h-2 w-2 bg-white/30" />

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="pt-4 sm:pt-10">
            <p
              className="scroll-fill-text font-serif text-4xl font-black leading-tight tracking-tight sm:text-6xl lg:text-7xl"
              style={fillTextStyle}
            >
              Lost something on campus?
              <br />
              ChainFind records the journey.
            </p>
          </div>

          <div className="mt-28 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <p className="font-serif text-3xl font-black leading-tight sm:text-4xl">
                We make
                <br />
                lost items
                <br />
                verifiable
                <br />
                on-chain.
              </p>
            </div>

            <div className="max-w-xl">
              <h2 className="text-xl font-black text-lime-300 sm:text-2xl">
                [ChainFind] : 분실물 처리 과정을 기록으로 증명하다
              </h2>
              <p className="mt-6 leading-8 text-blue-100">
                분실물 등록부터 소유권 확인, 반환 처리까지 중요한 이력은
                블록체인에 기록됩니다. 상세정보는 metadata로 관리하고, 핵심
                이력은 온체인 이벤트로 검증합니다.
              </p>
            </div>
          </div>

          <div className="mt-24">
            <p className="font-serif text-[20vw] font-black leading-[0.78] tracking-[-0.08em] text-white sm:text-[17vw] lg:text-[13rem]">
              What is
            </p>
            <p className="-mt-4 font-serif text-[22vw] font-black leading-[0.78] tracking-[-0.08em] text-white sm:text-[18vw] lg:text-[14rem]">
              ChainFind?
            </p>
          </div>
        </div>
      </section>

      {/* EXPLANATION */}
      <section className="motion-section relative overflow-hidden bg-[#0714d8] px-6 py-24 text-white sm:px-10 lg:px-16">
        <div
          className="mx-auto max-w-7xl transition-all duration-500"
          style={revealStyle}
        >
          <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start">
            <div>
              <p className="mb-6 text-sm font-black uppercase tracking-[0.35em] text-lime-300">
                hybrid structure
              </p>
              <h2 className="text-5xl font-black leading-tight tracking-tight sm:text-7xl">
                상세정보는
                <br />
                Metadata
                <br />
                핵심 이력은
                <br />
                Blockchain
              </h2>
            </div>

            <div className="grid gap-5">
              <div className="depth-card rounded-[2rem] border border-white/20 bg-white/10 p-7 backdrop-blur">
                <h3 className="text-2xl font-black">Metadata</h3>
                <p className="mt-4 leading-8 text-blue-100">
                  이미지, 설명, 발견 장소, 보관 장소 같은 상세정보를 JSON 구조로
                  저장합니다. 추후 IPFS CID로 확장할 수 있습니다.
                </p>
              </div>

              <div className="depth-card rounded-[2rem] border border-white/20 bg-white/10 p-7 backdrop-blur">
                <h3 className="text-2xl font-black">Database</h3>
                <p className="mt-4 leading-8 text-blue-100">
                  로그인, 요청 내용, 화면 표시 데이터는 Supabase DB에서
                  관리합니다. 시연 안정성을 위해 DB 흐름과 블록체인 기록을
                  분리했습니다.
                </p>
              </div>

              <div className="depth-card rounded-[2rem] border border-white/20 bg-white/10 p-7 backdrop-blur">
                <h3 className="text-2xl font-black">Blockchain</h3>
                <p className="mt-4 leading-8 text-blue-100">
                  분실물 등록, 소유권 확인 요청, 반환 처리처럼 임의 수정되면 안
                  되는 핵심 이력을 스마트 컨트랙트 이벤트로 기록합니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FLOW */}
      <section className="relative overflow-hidden bg-lime-300 px-6 py-24 text-[#0714d8] sm:px-10 lg:px-16">
        <div className="absolute -right-24 top-10 h-72 w-72 rounded-full bg-white/25 blur-3xl" />
        <div className="absolute bottom-10 left-10 h-3 w-3 bg-[#0714d8] shadow-[12px_0_0_#0714d8,0_12px_0_#0714d8,12px_12px_0_#0714d8]" />

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="mb-14 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <p className="mb-5 text-sm font-black uppercase tracking-[0.35em] text-[#0714d8]/70">
                service flow
              </p>
              <h2 className="text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                등록부터 반환까지
                <br />한 번에 시연합니다.
              </h2>
            </div>

            <Link
              href="/login"
              className="inline-flex w-fit items-center justify-center rounded-full bg-[#0714d8] px-8 py-4 text-sm font-black !text-white transition hover:-translate-y-1 hover:bg-blue-900"
            >
              로그인하고 시작하기
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {flowSteps.map((step) => (
              <div
                key={step.no}
                className="depth-card rounded-[2rem] border-2 border-[#0714d8]/20 bg-white/70 p-7 shadow-sm"
              >
                <p className="text-sm font-black text-[#0714d8]/50">
                  {step.no}
                </p>
                <h3 className="mt-10 text-2xl font-black">{step.title}</h3>
                <p className="mt-5 leading-8 text-[#0714d8]/80">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-[#0714d8] px-6 py-28 text-white sm:px-10 lg:px-16">
        <div className="mx-auto max-w-6xl">
          <p className="mb-8 text-sm font-black uppercase tracking-[0.35em] text-lime-300">
            ChainFind
          </p>

          <h2 className="font-serif text-6xl font-black leading-[0.9] tracking-tight sm:text-8xl lg:text-9xl">
            Prove it
            <br />
            with records.
          </h2>

          <p className="mt-8 max-w-2xl text-lg leading-8 text-blue-100">
            분실물 관리, 이제 기록으로 증명하세요. 관리자는 등록하고, 사용자는
            요청하고, 반환 이력은 블록체인에 남깁니다.
          </p>

          <div className="mt-12 flex flex-col gap-4 sm:flex-row">
            <Link
              href="/login"
              className="inline-flex min-w-[220px] items-center justify-center rounded-full bg-white px-8 py-4 text-center text-sm font-black !text-[#0714d8] transition hover:bg-lime-200"
            >
              로그인하고 시작하기
            </Link>

            <Link
              href="/items"
              className="inline-flex min-w-[190px] items-center justify-center rounded-full border border-white/40 px-8 py-4 text-center text-sm font-black !text-white transition hover:bg-white/10"
            >
              분실물 보러가기
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-white px-6 py-8 text-black sm:px-10 lg:px-16">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1fr_auto_1fr] md:items-end">
          <div>
            <h2 className="text-4xl font-black tracking-[-0.08em] text-black">
              ChainFind
            </h2>
            <p className="mt-3 text-sm text-black/45">
              블록체인 기반 학내 분실물 등록 및 소유권 확인 시스템
            </p>
            <p className="mt-2 text-sm text-black">
              © 2026 ChainFind. All Rights Reserved.
            </p>
          </div>

          <a
            href="#intro"
            className="mx-auto flex flex-col items-center gap-2 text-sm font-medium text-black/80 transition hover:text-[#0714d8]"
          >
            <span className="flex h-12 w-8 items-center justify-center rounded border border-black/40 text-2xl leading-none">
              ↑
            </span>
            TOP
          </a>

          <div className="md:text-right">
            <p className="text-sm leading-6 text-black">
              Team Members
              <br />
              이예빈 · 정효민
            </p>

            <div className="mt-4 flex gap-2 md:justify-end">
              <Link
                href="/login"
                className="rounded-md bg-black px-4 py-2 text-sm font-bold !text-white transition hover:bg-[#0714d8]"
              >
                login
              </Link>
              <Link
                href="/items"
                className="rounded-md bg-black px-4 py-2 text-sm font-bold !text-white transition hover:bg-[#0714d8]"
              >
                items
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </main>
  )
}

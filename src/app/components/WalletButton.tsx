'use client'

import {
  useAccount,
  useConnect,
  useDisconnect,
  useSwitchChain,
} from 'wagmi'
import { sepolia } from 'wagmi/chains'

function shortAddr(a?: string) {
  return a ? `${a.slice(0, 6)}…${a.slice(-4)}` : ''
}

export default function WalletButton() {
  const { address, isConnected, chainId } = useAccount()
  const { connect, connectors, isPending } = useConnect()
  const { disconnect } = useDisconnect()
  const { switchChain } = useSwitchChain()

  if (isConnected) {
    const wrong = chainId !== sepolia.id
    return (
      <div className="flex items-center gap-2">
        {wrong && (
          <button
            onClick={() => switchChain({ chainId: sepolia.id })}
            className="rounded-full bg-red-600 px-2 py-1 text-xs text-white"
          >
            Sepolia로 전환
          </button>
        )}
        <button
          onClick={() => disconnect()}
          className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs text-stone-700 hover:bg-stone-50"
          title="연결 해제"
        >
          🟢 {shortAddr(address)}
        </button>
      </div>
    )
  }

  return (
    <button
      onClick={() => connect({ connector: connectors[0] })}
      disabled={isPending}
      className="rounded-full bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-700 disabled:opacity-50"
    >
      {isPending ? '연결 중…' : '🦊 지갑 연결'}
    </button>
  )
}

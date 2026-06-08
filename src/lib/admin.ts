export const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL ?? 'admin@example.com'

export function isAdminEmail(email?: string | null) {
  if (!email) return false
  return email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
}

export const STATUS_LABEL: Record<string, string> = {
  REGISTERED: '보관 중',
  REQUESTED: '확인 요청됨',
  RETURNED: '반환 완료',
}

export const STATUS_STYLE: Record<string, string> = {
  REGISTERED: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  REQUESTED: 'bg-amber-100 text-amber-800 border-amber-300',
  RETURNED: 'bg-stone-200 text-stone-500 border-stone-300',
}

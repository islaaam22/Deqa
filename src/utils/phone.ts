// Saudi mobile numbers: 05XXXXXXXX, 5XXXXXXXX, 9665XXXXXXXX, +9665XXXXXXXX
export const SA_PHONE_REGEX = /^(\+966|966|0)?5[0-9]{8}$/

export function normalizeSaPhone(input: string): string | null {
  const v = input.replace(/[\s-]/g, '')
  if (!SA_PHONE_REGEX.test(v)) return null
  return '966' + v.replace(/^(\+966|966|0)/, '')
}

export function whatsappLink(phone: string, message?: string): string {
  const n = normalizeSaPhone(phone) ?? phone.replace(/\D/g, '')
  const q = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/${n}${q}`
}

export function telLink(phone: string): string {
  const n = normalizeSaPhone(phone)
  return `tel:${n ? '+' + n : phone}`
}

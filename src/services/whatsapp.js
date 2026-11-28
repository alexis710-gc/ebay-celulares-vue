export function normalizeWhatsAppPhone (value) {
  let digits = String(value || '').replace(/\D/g, '')
  if (digits.startsWith('00')) digits = digits.slice(2)
  if (digits.length === 8) digits = `503${digits}`

  const salvadorNumber = digits.startsWith('503') && digits.length === 11
  const internationalNumber = digits.length >= 10 && digits.length <= 15
  return salvadorNumber || internationalNumber ? digits : ''
}

export function getStoreWhatsAppPhone () {
  return normalizeWhatsAppPhone(import.meta.env.VITE_WHATSAPP_PHONE)
}

export function openStoreWhatsApp (message) {
  const phone = getStoreWhatsAppPhone()
  if (!phone) return false

  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
  window.open(url, '_blank', 'noopener,noreferrer')
  return true
}

export function formatMoney (value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
}

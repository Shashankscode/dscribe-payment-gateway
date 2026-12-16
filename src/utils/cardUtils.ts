import type { CardBrand, Currency } from '../types/payment'

export function detectCardBrand(cardNumber: string): CardBrand {
  const digits = cardNumber.replace(/\D/g, '')

  if (digits.startsWith('4')) {
    return 'visa'
  }

  if (digits.startsWith('34') || digits.startsWith('37')) {
    return 'amex'
  }

  const twoDigitPrefix = Number(digits.slice(0, 2))
  const fourDigitPrefix = Number(digits.slice(0, 4))

  if (
    (twoDigitPrefix >= 51 && twoDigitPrefix <= 55) ||
    (fourDigitPrefix >= 2221 && fourDigitPrefix <= 2720)
  ) {
    return 'mastercard'
  }

  return 'unknown'
}

export function formatCardNumber(cardNumber: string): string {
  const digits = cardNumber.replace(/\D/g, '')
  const limit = detectCardBrand(digits) === 'amex' ? 15 : 16
  const cappedDigits = digits.slice(0, limit)

  return cappedDigits.match(/\d{1,4}/g)?.join(' ') ?? ''
}

export function formatExpiry(expiry: string): string {
  const digits = expiry.replace(/\D/g, '').slice(0, 4)

  return digits.length > 2
    ? `${digits.slice(0, 2)}/${digits.slice(2)}`
    : digits
}

export function maskCardNumber(cardNumber: string): string {
  const digits = cardNumber.replace(/\D/g, '')
  const maskedDigits = digits
    .split('')
    .map((digit, index) => (index < digits.length - 4 ? '•' : digit))

  return maskedDigits.join('').match(/.{1,4}/g)?.join(' ') ?? ''
}

export function formatCurrencyAmount(
  amount: number,
  currency: Currency,
): string {
  const locale = currency === 'INR' ? 'en-IN' : 'en-US'

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount)
}

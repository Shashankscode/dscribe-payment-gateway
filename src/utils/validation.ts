import { detectCardBrand } from './cardUtils'
import type {
  Currency,
  PaymentFormErrors,
  PaymentFormValues,
} from '../types/payment'

type PaymentFormField = keyof PaymentFormValues

const isCurrency = (value: string): value is Currency =>
  value === 'INR' || value === 'USD'

function validateCardholderName(value: string): string | undefined {
  const name = value.trim()

  if (!name) {
    return 'Cardholder name is required.'
  }

  if (name.length < 2) {
    return 'Cardholder name must be at least 2 characters.'
  }

  if (!/^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u.test(name)) {
    return 'Enter a valid cardholder name.'
  }

  return undefined
}

function validateCardNumber(value: string): string | undefined {
  const cardNumber = value.replace(/\s/g, '')

  if (!cardNumber) {
    return 'Card number is required.'
  }

  if (!/^\d+$/.test(cardNumber)) {
    return 'Card number must contain only digits.'
  }

  const brand = detectCardBrand(cardNumber)
  const expectedLength = brand === 'amex' ? 15 : 16

  if (cardNumber.length !== expectedLength) {
    return `Card number must be ${expectedLength} digits.`
  }

  return undefined
}

function validateExpiry(value: string, now: Date): string | undefined {
  if (!value.trim()) {
    return 'Expiry date is required.'
  }

  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(value.trim())

  if (!match) {
    return 'Enter a valid expiry date in MM/YY format.'
  }

  const expiryMonth = Number(match[1])
  const expiryYear =
    Math.floor(now.getFullYear() / 100) * 100 + Number(match[2])
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1

  if (
    expiryYear < currentYear ||
    (expiryYear === currentYear && expiryMonth < currentMonth)
  ) {
    return 'Card has expired.'
  }

  return undefined
}

function validateCvv(value: string, cardNumber: string): string | undefined {
  if (!value) {
    return 'CVV is required.'
  }

  const expectedLength = detectCardBrand(cardNumber) === 'amex' ? 4 : 3

  if (!new RegExp(`^\\d{${expectedLength}}$`).test(value)) {
    return `CVV must be ${expectedLength} digits.`
  }

  return undefined
}

function validateAmount(value: string): string | undefined {
  const amount = value.trim()

  if (!amount) {
    return 'Amount is required.'
  }

  if (!/^\d+(?:\.\d{1,2})?$/.test(amount) || !Number.isFinite(Number(amount))) {
    return 'Amount must be a number with up to 2 decimal places.'
  }

  if (Number(amount) <= 0) {
    return 'Amount must be greater than 0.'
  }

  return undefined
}

export function validateField(
  field: PaymentFormField,
  values: PaymentFormValues,
  now: Date = new Date(),
): string | undefined {
  switch (field) {
    case 'cardholderName':
      return validateCardholderName(values.cardholderName)
    case 'cardNumber':
      return validateCardNumber(values.cardNumber)
    case 'expiry':
      return validateExpiry(values.expiry, now)
    case 'cvv':
      return validateCvv(values.cvv, values.cardNumber)
    case 'amount':
      return validateAmount(values.amount)
    case 'currency':
      return isCurrency(values.currency)
        ? undefined
        : 'Select INR or USD as the currency.'
  }
}

export function validateAllFields(
  values: PaymentFormValues,
  now: Date = new Date(),
): PaymentFormErrors {
  const fields: PaymentFormField[] = [
    'cardholderName',
    'cardNumber',
    'expiry',
    'cvv',
    'amount',
    'currency',
  ]
  const errors: PaymentFormErrors = {}

  for (const field of fields) {
    const error = validateField(field, values, now)

    if (error) {
      errors[field] = error
    }
  }

  return errors
}

export function isFormValid(
  values: PaymentFormValues,
  now: Date = new Date(),
): boolean {
  return Object.keys(validateAllFields(values, now)).length === 0
}

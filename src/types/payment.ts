export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'unknown'

export type Currency = 'INR' | 'USD'

export type PaymentStatus =
  | 'Idle'
  | 'Processing'
  | 'Success'
  | 'Failed'
  | 'Timeout'

export interface PaymentFormValues {
  cardholderName: string
  cardNumber: string
  expiry: string
  cvv: string
  amount: string
  currency: Currency
}

export type PaymentFormErrors = Partial<
  Record<keyof PaymentFormValues, string>
>

export type PaymentFormTouched = Partial<
  Record<keyof PaymentFormValues, boolean>
>

export interface PaymentPayload {
  transactionId: string
  cardholderName: string
  cardNumber: string
  expiryMonth: string
  expiryYear: string
  cvv: string
  amount: number
  currency: Currency
}

export interface Transaction {
  id: string
  amount: number
  currency: Currency
  status: PaymentStatus
  cardBrand: CardBrand
  maskedCardNumber: string
  createdAt: string
}

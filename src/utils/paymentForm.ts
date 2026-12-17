import type { PaymentFormValues, PaymentPayload } from '../types/payment'

export const initialPaymentFormValues: PaymentFormValues = {
  cardholderName: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: 'USD',
}

export function createPaymentInput(
  values: PaymentFormValues,
): Omit<PaymentPayload, 'transactionId'> {
  const [expiryMonth, expiryYear] = values.expiry.split('/')

  return {
    cardholderName: values.cardholderName.trim(),
    cardNumber: values.cardNumber.replace(/\D/g, ''),
    expiryMonth,
    expiryYear,
    cvv: values.cvv,
    amount: Number(values.amount),
    currency: values.currency,
  }
}

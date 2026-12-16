import type {
  CardBrand,
  Currency,
  PaymentStatus,
  Transaction,
} from '../types/payment'

const STORAGE_KEY = 'payment-transactions'

const cardBrands: CardBrand[] = ['visa', 'mastercard', 'amex', 'unknown']
const currencies: Currency[] = ['INR', 'USD']
const paymentStatuses: PaymentStatus[] = [
  'Idle',
  'Processing',
  'Success',
  'Failed',
  'Timeout',
]

function isTransaction(value: unknown): value is Transaction {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const transaction = value as Record<string, unknown>

  return (
    typeof transaction.id === 'string' &&
    typeof transaction.amount === 'number' &&
    currencies.includes(transaction.currency as Currency) &&
    paymentStatuses.includes(transaction.status as PaymentStatus) &&
    cardBrands.includes(transaction.cardBrand as CardBrand) &&
    typeof transaction.maskedCardNumber === 'string' &&
    typeof transaction.createdAt === 'string'
  )
}

export function loadTransactions(): Transaction[] {
  try {
    if (typeof window === 'undefined') {
      return []
    }

    const storedTransactions = window.localStorage.getItem(STORAGE_KEY)

    if (storedTransactions === null) {
      return []
    }

    const parsed: unknown = JSON.parse(storedTransactions)

    if (!Array.isArray(parsed)) {
      console.warn('Stored payment transactions are not an array.')
      return []
    }

    const transactions = parsed.filter(isTransaction)

    if (transactions.length !== parsed.length) {
      console.warn('Some stored payment transactions were invalid and ignored.')
    }

    return transactions
  } catch (error) {
    console.error('Unable to load payment transactions from localStorage.', error)
    return []
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  try {
    if (typeof window === 'undefined') {
      return
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions))
  } catch (error) {
    console.error('Unable to save payment transactions to localStorage.', error)
  }
}

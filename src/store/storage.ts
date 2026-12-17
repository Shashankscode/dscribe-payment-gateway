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
    transaction.id.length > 0 &&
    typeof transaction.amount === 'number' &&
    Number.isFinite(transaction.amount) &&
    currencies.includes(transaction.currency as Currency) &&
    paymentStatuses.includes(transaction.status as PaymentStatus) &&
    cardBrands.includes(transaction.cardBrand as CardBrand) &&
    typeof transaction.maskedCardNumber === 'string' &&
    /^[•\s]*\d{0,4}$/u.test(transaction.maskedCardNumber) &&
    typeof transaction.createdAt === 'string' &&
    !Number.isNaN(Date.parse(transaction.createdAt))
  )
}

function sanitizeTransaction(transaction: Transaction): Transaction {
  return {
    id: transaction.id,
    amount: transaction.amount,
    currency: transaction.currency,
    status: transaction.status,
    cardBrand: transaction.cardBrand,
    maskedCardNumber: transaction.maskedCardNumber,
    createdAt: transaction.createdAt,
  }
}

function uniqueTransactions(transactions: Transaction[]): Transaction[] {
  const byId = new Map<string, Transaction>()

  for (const transaction of transactions) {
    if (!byId.has(transaction.id)) {
      byId.set(transaction.id, sanitizeTransaction(transaction))
    }
  }

  return Array.from(byId.values())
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

    const validTransactions = parsed.filter(isTransaction)
    const transactions = uniqueTransactions(validTransactions)
    const normalizedTransactions = JSON.stringify(transactions)

    if (
      validTransactions.length !== parsed.length ||
      transactions.length !== validTransactions.length
    ) {
      console.warn(
        'Some stored payment transactions were invalid or duplicated and ignored.',
      )
    }

    if (normalizedTransactions !== storedTransactions) {
      try {
        window.localStorage.setItem(STORAGE_KEY, normalizedTransactions)
      } catch (error) {
        console.error(
          'Unable to clean stored payment transactions in localStorage.',
          error,
        )
      }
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

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(uniqueTransactions(transactions)),
    )
  } catch (error) {
    console.error('Unable to save payment transactions to localStorage.', error)
  }
}

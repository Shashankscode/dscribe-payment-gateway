import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { mockGateway } from '../services/mockGateway'
import { detectCardBrand, maskCardNumber } from '../utils/cardUtils'
import type { PaymentPayload, PaymentStatus, Transaction } from '../types/payment'
import { loadTransactions } from './storage'
import type { RootState } from './store'

export type SubmitPaymentInput = Omit<PaymentPayload, 'transactionId'>

interface PaymentFailure {
  status: 'Failed' | 'Timeout'
  message: string
  timestamp: string
}

interface PaymentState {
  status: PaymentStatus
  activePayload: PaymentPayload | null
  attemptCount: number
  maxAttempts: number
  errorMessage: string | null
  transactions: Transaction[]
  selectedTransactionId: string | null
}

interface PaymentAttemptStartedPayload {
  payload: PaymentPayload
  attemptCount: number
  startedAt: string
}

const initialState: PaymentState = {
  status: 'Idle',
  activePayload: null,
  attemptCount: 0,
  maxAttempts: 3,
  errorMessage: null,
  transactions: loadTransactions(),
  selectedTransactionId: null,
}

function createTransaction(
  payload: PaymentPayload,
  status: PaymentStatus,
  createdAt: string,
): Transaction {
  return {
    id: payload.transactionId,
    amount: payload.amount,
    currency: payload.currency,
    status,
    cardBrand: detectCardBrand(payload.cardNumber),
    maskedCardNumber: maskCardNumber(payload.cardNumber),
    createdAt,
  }
}

function upsertTransaction(
  transactions: Transaction[],
  transaction: Transaction,
): Transaction[] {
  const existingIndex = transactions.findIndex(
    (existing) => existing.id === transaction.id,
  )

  if (existingIndex === -1) {
    return [transaction, ...transactions]
  }

  return transactions.map((existing) =>
    existing.id === transaction.id ? transaction : existing,
  )
}

export const submitPayment = createAsyncThunk<
  Awaited<ReturnType<typeof mockGateway>>,
  SubmitPaymentInput,
  { state: RootState; rejectValue: PaymentFailure }
>(
  'payment/submitPayment',
  async (input, { dispatch, getState, rejectWithValue }) => {
    const paymentState = getState().payment
    const previousPayload = paymentState.activePayload
    const payload: PaymentPayload = {
      ...input,
      transactionId: previousPayload?.transactionId ?? crypto.randomUUID(),
    }
    const attemptCount = previousPayload ? paymentState.attemptCount + 1 : 1

    dispatch(
      paymentAttemptStarted({
        payload,
        attemptCount,
        startedAt: new Date().toISOString(),
      }),
    )

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 6000)

    try {
      return await mockGateway(payload, controller.signal)
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return rejectWithValue({
          status: 'Timeout',
          message: error.message,
          timestamp: new Date().toISOString(),
        })
      }

      return rejectWithValue({
        status: 'Failed',
        message:
          error instanceof Error ? error.message : 'Payment processing failed.',
        timestamp: new Date().toISOString(),
      })
    } finally {
      clearTimeout(timeoutId)
    }
  },
  {
    condition: (_, { getState }) => {
      const { status, attemptCount, maxAttempts } = getState().payment

      if (status === 'Processing') {
        return false
      }

      return (
        status === 'Idle' ||
        ((status === 'Failed' || status === 'Timeout') &&
          attemptCount < maxAttempts)
      )
    },
  },
)

const paymentSlice = createSlice({
  name: 'payment',
  initialState,
  reducers: {
    paymentAttemptStarted(
      state,
      action: PayloadAction<PaymentAttemptStartedPayload>,
    ) {
      const { payload, attemptCount, startedAt } = action.payload

      state.status = 'Processing'
      state.activePayload = payload
      state.attemptCount = attemptCount
      state.errorMessage = null
      state.transactions = upsertTransaction(
        state.transactions,
        createTransaction(payload, 'Processing', startedAt),
      )
    },
    resetPayment(state) {
      state.status = 'Idle'
      state.activePayload = null
      state.attemptCount = 0
      state.errorMessage = null
    },
    setSelectedTransactionId(state, action: PayloadAction<string | null>) {
      state.selectedTransactionId = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitPayment.pending, (state) => {
        state.status = 'Processing'
        state.errorMessage = null
      })
      .addCase(submitPayment.fulfilled, (state, action) => {
        state.status = 'Success'
        state.errorMessage = null

        if (state.activePayload) {
          state.transactions = upsertTransaction(
            state.transactions,
            createTransaction(
              state.activePayload,
              'Success',
              action.payload.timestamp,
            ),
          )
        }
      })
      .addCase(submitPayment.rejected, (state, action) => {
        if (action.meta.condition) {
          return
        }

        const status = action.payload?.status ?? 'Failed'
        state.status = status
        state.errorMessage =
          action.payload?.message ?? action.error.message ?? 'Payment failed.'

        if (state.activePayload) {
          state.transactions = upsertTransaction(
            state.transactions,
            createTransaction(
              state.activePayload,
              status,
              action.payload?.timestamp ??
                state.transactions.find(
                  (transaction) =>
                    transaction.id === state.activePayload?.transactionId,
                )?.createdAt ??
                '',
            ),
          )
        }
      })
  },
})

export const {
  paymentAttemptStarted,
  resetPayment,
  setSelectedTransactionId,
} = paymentSlice.actions

export default paymentSlice.reducer

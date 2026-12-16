import { combineReducers, configureStore, type Middleware } from '@reduxjs/toolkit'
import paymentReducer from './paymentSlice'
import { saveTransactions } from './storage'

const rootReducer = combineReducers({
  payment: paymentReducer,
})

export type RootState = ReturnType<typeof rootReducer>

const transactionPersistenceMiddleware: Middleware<{}, RootState> =
  (api) => (next) => (action) => {
    const previousTransactions = api.getState().payment.transactions
    const result = next(action)
    const transactions = api.getState().payment.transactions

    if (transactions !== previousTransactions) {
      saveTransactions(transactions)
    }

    return result
  }

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(transactionPersistenceMiddleware),
})

export type AppDispatch = typeof store.dispatch

import { useState } from 'react'
import type { Transaction } from '../types/payment'
import { formatCurrencyAmount } from '../utils/cardUtils'
import { TransactionDetailModal } from './TransactionDetailModal'

interface TransactionHistoryProps {
  transactions: Transaction[]
}

export function TransactionHistory({
  transactions,
}: TransactionHistoryProps) {
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null)

  return (
    <section
      className="history-section panel"
      aria-labelledby="history-title"
    >
      <div className="panel-heading history-heading">
        <div>
          <p className="eyebrow">YOUR ACTIVITY</p>
          <h2 id="history-title">Transaction history</h2>
        </div>
        <span className="history-count">{transactions.length}</span>
      </div>
      <p className="history-description">
        Recent payment attempts are saved on this device.
      </p>

      {transactions.length === 0 ? (
        <div className="empty-history">
          <span className="empty-icon" aria-hidden="true">
            —
          </span>
          <h3>No transactions yet</h3>
          <p>Your payment activity will appear here.</p>
        </div>
      ) : (
        <ul className="transaction-list" aria-label="Recent transactions">
          {transactions.map((transaction) => (
            <li className="transaction-item" key={transaction.id}>
              <button
                className="transaction-button"
                type="button"
                aria-label={`View ${transaction.status} transaction for ${formatCurrencyAmount(transaction.amount, transaction.currency)}`}
                onClick={() => setSelectedTransaction(transaction)}
              >
                <span className="transaction-main">
                  <span>
                    <span
                      className={`status-pill status-${transaction.status.toLowerCase()}`}
                    >
                      {transaction.status}
                    </span>
                    <span className="transaction-card">
                      {transaction.cardBrand === 'unknown'
                        ? 'Card'
                        : transaction.cardBrand}
                      {' · '}
                      {transaction.maskedCardNumber || '••••'}
                    </span>
                  </span>
                  <strong className="transaction-amount">
                    {formatCurrencyAmount(
                      transaction.amount,
                      transaction.currency,
                    )}
                  </strong>
                </span>
                <span className="transaction-meta">
                  <span>
                    {transaction.createdAt
                      ? new Intl.DateTimeFormat(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        }).format(new Date(transaction.createdAt))
                      : 'Date unavailable'}
                  </span>
                  <span className="transaction-id">
                    ID {transaction.id.slice(0, 8)}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {selectedTransaction && (
        <TransactionDetailModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      )}
    </section>
  )
}

import { useEffect, useRef } from 'react'
import type { Transaction } from '../types/payment'
import { formatCurrencyAmount } from '../utils/cardUtils'

interface TransactionDetailModalProps {
  transaction: Transaction
  onClose: () => void
}

export function TransactionDetailModal({
  transaction,
  onClose,
}: TransactionDetailModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) {
      return
    }

    dialog.showModal()
    closeButtonRef.current?.focus()

    return () => {
      if (dialog.open) {
        dialog.close()
      }
    }
  }, [])

  function closeFromBackdrop(event: React.MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="transaction-dialog"
      aria-labelledby="transaction-dialog-title"
      onClick={closeFromBackdrop}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          onClose()
        }
      }}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <div className="transaction-dialog-content">
        <div className="modal-heading">
          <div>
            <p className="eyebrow">TRANSACTION DETAILS</p>
            <h2 id="transaction-dialog-title">Payment record</h2>
          </div>
          <button
            ref={closeButtonRef}
            className="modal-close"
            type="button"
            aria-label="Close transaction details"
            onClick={onClose}
          >
            ×
          </button>
        </div>
        <dl className="transaction-details">
          <div>
            <dt>Transaction ID</dt>
            <dd>{transaction.id}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{transaction.status}</dd>
          </div>
          <div>
            <dt>Amount</dt>
            <dd>{formatCurrencyAmount(transaction.amount, transaction.currency)}</dd>
          </div>
          <div>
            <dt>Currency</dt>
            <dd>{transaction.currency}</dd>
          </div>
          <div>
            <dt>Card brand</dt>
            <dd>
              {transaction.cardBrand === 'unknown'
                ? 'Unknown card'
                : transaction.cardBrand}
            </dd>
          </div>
          <div>
            <dt>Card number</dt>
            <dd>{transaction.maskedCardNumber || 'Not available'}</dd>
          </div>
          <div>
            <dt>Created</dt>
            <dd>
              {transaction.createdAt
                ? new Intl.DateTimeFormat(undefined, {
                    dateStyle: 'full',
                    timeStyle: 'medium',
                  }).format(new Date(transaction.createdAt))
                : 'Date unavailable'}
            </dd>
          </div>
        </dl>
        <p className="modal-privacy-note">
          For privacy, full card numbers and security codes are never retained in
          transaction history.
        </p>
      </div>
    </dialog>
  )
}

import type { PaymentPayload } from '../types/payment'

const failureMessages = [
  'Insufficient funds',
  'Card declined by issuer',
  'Daily transaction limit exceeded',
]

export function mockGateway(
  payload: PaymentPayload,
  signal: AbortSignal,
): Promise<{
  transactionId: string
  status: 'Success'
  timestamp: string
}> {
  return new Promise((resolve, reject) => {
    let timer: ReturnType<typeof setTimeout> | undefined

    const cleanup = () => {
      signal.removeEventListener('abort', handleAbort)
    }

    const handleAbort = () => {
      if (timer !== undefined) {
        clearTimeout(timer)
      }

      cleanup()
      reject(new DOMException('Payment request timed out', 'AbortError'))
    }

    signal.addEventListener('abort', handleAbort, { once: true })

    if (signal.aborted) {
      handleAbort()
      return
    }

    const outcome = Math.random()
    const delay = outcome >= 0.85 ? 8000 : 2000

    timer = setTimeout(() => {
      cleanup()

      if (outcome >= 0.6 && outcome < 0.85) {
        const messageIndex = Math.floor(Math.random() * failureMessages.length)
        reject(new Error(failureMessages[messageIndex]))
        return
      }

      resolve({
        transactionId: payload.transactionId,
        status: 'Success',
        timestamp: new Date().toISOString(),
      })
    }, delay)
  })
}

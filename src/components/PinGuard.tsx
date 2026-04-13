'use client'

import { useState, useEffect, useRef } from 'react'

const AUTH_KEY = 'pos_auth_expiry'
const SESSION_DAYS = 30

export default function PinGuard({ children }: { children: React.ReactNode }) {
  const [authorized, setAuthorized] = useState(false)
  const [checking, setChecking] = useState(true)
  const [pin, setPin] = useState(['', '', '', ''])
  const [error, setError] = useState(false)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    const expiry = localStorage.getItem(AUTH_KEY)
    if (expiry && Date.now() < parseInt(expiry, 10)) {
      setAuthorized(true)
    }
    setChecking(false)
  }, [])

  const handlePinChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return

    const newPin = [...pin]
    newPin[index] = value.slice(-1)
    setPin(newPin)
    setError(false)

    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus()
    }

    if (index === 3 && value) {
      verifyPin(newPin.join(''))
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const verifyPin = (enteredPin: string) => {
    const correctPin = process.env.NEXT_PUBLIC_APP_PIN || '1234'
    if (enteredPin === correctPin) {
      const expiry = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000
      localStorage.setItem(AUTH_KEY, expiry.toString())
      setAuthorized(true)
    } else {
      setError(true)
      setPin(['', '', '', ''])
      inputRefs.current[0]?.focus()
    }
  }

  const handleNumpadClick = (digit: string) => {
    const emptyIndex = pin.findIndex((p) => !p)
    if (emptyIndex !== -1) {
      handlePinChange(emptyIndex, digit)
    }
  }

  const handleDelete = () => {
    const lastIndex = pin.map((p, i) => (p ? i : -1)).filter((i) => i !== -1).pop()
    if (lastIndex !== undefined && lastIndex !== -1) {
      const newPin = [...pin]
      newPin[lastIndex] = ''
      setPin(newPin)
      setError(false)
    }
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="text-gray-500">กำลังโหลด...</div>
      </div>
    )
  }

  if (!authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
        <div className="w-full max-w-xs space-y-6">
          <div className="text-center">
            <div className="text-5xl mb-2">🔐</div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
              กรุณาใส่รหัส PIN
            </h1>
          </div>

          <div className="flex justify-center gap-2">
            {[0, 1, 2, 3].map((i) => (
              <input
                key={i}
                ref={(el) => { inputRefs.current[i] = el }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={pin[i]}
                onChange={(e) => handlePinChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className={`w-14 h-14 text-center text-2xl font-bold border-2 rounded-xl bg-white dark:bg-gray-800 outline-none transition-colors ${
                  error
                    ? 'border-red-500 animate-shake'
                    : 'border-gray-300 dark:border-gray-600 focus:border-blue-500'
                }`}
                autoFocus={i === 0}
              />
            ))}
          </div>

          {error && (
            <p className="text-center text-red-500 text-sm">รหัสไม่ถูกต้อง กรุณาลองใหม่</p>
          )}

          <div className="grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((digit, i) => (
              digit === '' ? (
                <div key={i} />
              ) : digit === 'del' ? (
                <button
                  key={i}
                  onClick={handleDelete}
                  className="h-14 text-2xl font-medium bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-xl transition-colors text-gray-700 dark:text-gray-200"
                >
                  ⌫
                </button>
              ) : (
                <button
                  key={i}
                  onClick={() => handleNumpadClick(digit)}
                  className="h-14 text-2xl font-medium bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-white"
                >
                  {digit}
                </button>
              )
            ))}
          </div>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

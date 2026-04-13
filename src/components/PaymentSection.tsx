'use client'

import { useState, useEffect } from 'react'
import type { Customer } from '@/lib/types'

interface PaymentSectionProps {
  total: number
  customers: Customer[]
  selectedCustomer: string
  onCustomerChange: (customerId: string) => void
  onCash: (paid: number, change: number) => void
  onTransfer: (paid: number, change: number) => void
  onDebt: () => void
  onExpense: () => void
  disabled: boolean
}

export default function PaymentSection({
  total,
  customers,
  selectedCustomer,
  onCustomerChange,
  onCash,
  onTransfer,
  onDebt,
  onExpense,
  disabled,
}: PaymentSectionProps) {
  const [paid, setPaid] = useState('')
  const [change, setChange] = useState(0)

  useEffect(() => {
    const paidAmount = parseFloat(paid) || 0
    setChange(paidAmount - total)
  }, [paid, total])

  const handleQuickPaid = () => {
    setPaid(total.toString())
  }

  const handleCash = () => {
    const paidAmount = parseFloat(paid) || total
    onCash(paidAmount, paidAmount - total)
    setPaid('')
    setChange(0)
  }

  const handleTransfer = () => {
    const paidAmount = parseFloat(paid) || total
    onTransfer(paidAmount, 0)
    setPaid('')
    setChange(0)
  }

  const handleDebt = () => {
    onDebt()
    setPaid('')
    setChange(0)
  }

  const isDebtMode = selectedCustomer !== ''

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4 space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
          ลูกค้า (ลูกหนี้)
        </label>
        <select
          value={selectedCustomer}
          onChange={(e) => onCustomerChange(e.target.value)}
          className="w-full text-xl py-3 px-4 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-blue-500 focus:outline-none dark:bg-gray-700 dark:text-white"
        >
          <option value="">-- ไม่เลือก (เงินสด/โอนเงิน) --</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {!isDebtMode && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
              รับเงินมา (บาท)
            </label>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              value={paid}
              onChange={(e) => setPaid(e.target.value)}
              placeholder="0.00"
              className="w-full text-3xl font-bold text-center py-3 px-4 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-blue-500 focus:outline-none dark:bg-gray-700 dark:text-white"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleQuickPaid}
              className="flex-1 py-3 text-lg font-medium bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-colors"
            >
              ได้เลย
            </button>
          </div>

          <div className={`text-center p-4 rounded-xl ${
            change >= 0 
              ? 'bg-green-50 dark:bg-green-900/20' 
              : 'bg-red-50 dark:bg-red-900/20'
          }`}>
            <div className="text-sm text-gray-500 dark:text-gray-400">เงินทอน</div>
            <div className={`text-4xl font-bold ${
              change >= 0 
                ? 'text-green-600 dark:text-green-400' 
                : 'text-red-600 dark:text-red-400'
            }`}>
              ฿{change.toFixed(2)}
            </div>
          </div>
        </>
      )}

      {isDebtMode ? (
        <button
          onClick={handleDebt}
          disabled={disabled || total <= 0}
          className="w-full py-4 text-xl font-bold text-white bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 rounded-xl transition-colors active:scale-95 flex items-center justify-center gap-2"
        >
          <span>📝</span>
          <span>บันทึกลูกหนี้</span>
        </button>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleCash}
            disabled={disabled || total <= 0}
            className="py-4 text-xl font-bold text-white bg-green-500 hover:bg-green-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 rounded-xl transition-colors active:scale-95 flex items-center justify-center gap-2"
          >
            <span>💵</span>
            <span>เงินสด</span>
          </button>
          <button
            onClick={handleTransfer}
            disabled={disabled || total <= 0}
            className="py-4 text-xl font-bold text-white bg-purple-500 hover:bg-purple-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 rounded-xl transition-colors active:scale-95 flex items-center justify-center gap-2"
          >
            <span>📱</span>
            <span>โอนเงิน</span>
          </button>
          <button
            onClick={onExpense}
            disabled={disabled || total <= 0}
            className="py-4 text-xl font-bold text-white bg-red-500 hover:bg-red-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 rounded-xl transition-colors active:scale-95 flex items-center justify-center gap-2"
          >
            <span>💸</span>
            <span>ค่าใช้จ่าย</span>
          </button>
        </div>
      )}
    </div>
  )
}

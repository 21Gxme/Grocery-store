'use client'

import { useState, useRef } from 'react'

interface PriceInputProps {
  onAdd: (amount: number) => void
}

export default function PriceInput({ onAdd }: PriceInputProps) {
  const [price, setPrice] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleAdd = () => {
    const amount = parseFloat(price)
    if (isNaN(amount) || amount <= 0) return
    
    onAdd(amount)
    setPrice('')
    inputRef.current?.focus()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAdd()
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4 space-y-3">
      <div>
        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
          ราคา (บาท)
        </label>
        <input
          ref={inputRef}
          type="number"
          inputMode="decimal"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="0.00"
          className="w-full text-4xl font-bold text-center py-4 px-4 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-blue-500 focus:outline-none dark:bg-gray-700 dark:text-white"
          autoFocus
        />
      </div>

      <button
        onClick={handleAdd}
        disabled={!price || parseFloat(price) <= 0}
        className="w-full py-4 text-2xl font-bold text-white bg-green-500 hover:bg-green-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 rounded-xl transition-colors active:scale-95"
      >
        + เพิ่มรายการ
      </button>
    </div>
  )
}

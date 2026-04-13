'use client'

import type { PosItem } from '@/lib/types'

interface TotalDisplayProps {
  items: PosItem[]
  selectedCustomer?: string
}

export default function TotalDisplay({ items, selectedCustomer }: TotalDisplayProps) {
  const total = items.reduce((sum, i) => sum + i.amount, 0)

  return (
    <div className={`rounded-2xl shadow-lg p-4 text-white ${
      selectedCustomer 
        ? 'bg-gradient-to-br from-orange-500 to-orange-600 dark:from-orange-600 dark:to-orange-700'
        : 'bg-gradient-to-br from-blue-500 to-blue-600 dark:from-blue-600 dark:to-blue-700'
    }`}>
      {selectedCustomer && (
        <div className="text-center mb-3">
          <span className="text-sm opacity-80">📝 ลูกหนี้</span>
          <div className="text-lg font-bold">{selectedCustomer}</div>
        </div>
      )}

      <div className="bg-white rounded-xl p-4 text-center">
        <div className="text-sm text-gray-500 mb-1">ยอดรวม</div>
        <div className="text-5xl font-bold text-blue-600">
          ฿{total.toFixed(2)}
        </div>
        <div className="text-xs text-gray-400 mt-1">{items.length} รายการ</div>
      </div>
    </div>
  )
}

'use client'

import type { PosItem } from '@/lib/types'

interface ItemListProps {
  items: PosItem[]
  onRemove: (id: string) => void
}

export default function ItemList({ items, onRemove }: ItemListProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400 dark:text-gray-500">
        ยังไม่มีรายการ
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4">
      <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-3">
        รายการ ({items.length})
      </h3>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700"
          >
            <div className="flex-1">
              <div className="text-xl font-bold text-gray-800 dark:text-white">
                ฿{item.amount.toFixed(2)}
              </div>
            </div>
            <button
              onClick={() => onRemove(item.id)}
              className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

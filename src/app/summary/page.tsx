'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getSummary } from '@/lib/api'
import type { Summary, DailyBreakdown, TransactionDetail } from '@/lib/types'

function TransactionList({ transactions }: { transactions: TransactionDetail[] }) {
  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr)
    const thailandMs = date.getTime() + (7 * 3600000)
    const thailandDate = new Date(thailandMs)
    return `${String(thailandDate.getUTCHours()).padStart(2, '0')}:${String(thailandDate.getUTCMinutes()).padStart(2, '0')}`
  }

  const typeLabels: Record<string, { label: string; color: string }> = {
    cash: { label: 'เงินสด', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
    transfer: { label: 'โอนเงิน', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
    debt: { label: 'ลูกหนี้', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
    debt_payment: { label: 'ชำระหนี้', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
    expense: { label: 'ค่าใช้จ่าย', color: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300' },
  }

  if (!transactions || transactions.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        ไม่มีรายการ
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden">
      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 p-4 border-b border-gray-100 dark:border-gray-700">
        รายการทั้งหมด
      </h3>
      <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-80 overflow-y-auto">
        {transactions.map((tx) => (
          <div key={tx.id} className="flex items-center justify-between p-3">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400 w-12">{formatTime(tx.created_at)}</span>
              <span className={`text-xs px-2 py-1 rounded ${typeLabels[tx.type]?.color || 'bg-gray-100 text-gray-700'}`}>
                {typeLabels[tx.type]?.label || tx.type}
              </span>
              {tx.customer && (
                <span className="text-xs text-gray-500 dark:text-gray-400">{tx.customer}</span>
              )}
            </div>
            <span className="font-medium text-gray-800 dark:text-white">
              ฿{tx.total.toFixed(0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function RevenueChart({ data, isHourly }: { data: DailyBreakdown[], isHourly: boolean }) {
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        ไม่มีข้อมูล
      </div>
    )
  }

  const maxTotal = Math.max(...data.map(d => d.total), 1)
  const chartHeight = 160

  const getDayName = (dateStr: string) => {
    const days = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']
    if (dateStr.includes('T')) {
      const parts = dateStr.split('T')[0].split('-')
      const date = new Date(Date.UTC(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2])))
      return days[date.getUTCDay()]
    }
    const parts = dateStr.split('-')
    const date = new Date(Date.UTC(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2])))
    return days[date.getUTCDay()]
  }

  const formatDate = (dateStr: string) => {
    const parts = dateStr.split('T')[0].split('-')
    return `${parseInt(parts[2])}/${parseInt(parts[1])}`
  }

  const formatHour = (dateStr: string) => {
    if (dateStr.includes('T')) {
      const hour = dateStr.split('T')[1]?.replace(':00', '') || ''
      return `${hour}:00`
    }
    return formatDate(dateStr)
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-4">
      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-4">
        {isHourly ? 'กราฟยอดขายรายชั่วโมง' : 'กราฟยอดขายรายวัน'}
      </h3>
      <div className="flex items-end justify-between gap-1 overflow-x-auto" style={{ minHeight: chartHeight + 60 }}>
        {data.map((day, index) => {
          const barHeight = (day.total / maxTotal) * chartHeight
          const cashHeight = day.total > 0 ? (day.cash / day.total) * barHeight : 0
          const transferHeight = day.total > 0 ? (day.transfer / day.total) * barHeight : 0
          const debtPaymentHeight = day.total > 0 ? (day.debtPayment / day.total) * barHeight : 0

          return (
            <div key={index} className="flex-1 min-w-[30px] flex flex-col items-center">
              <div className="text-xs text-gray-400 mb-1 whitespace-nowrap">
                {day.total > 0 ? `฿${day.total.toFixed(0)}` : ''}
              </div>
              <div 
                className="w-full flex flex-col justify-end rounded-t"
                style={{ height: chartHeight }}
              >
                {day.total > 0 && (
                  <div 
                    className="w-full flex flex-col"
                    style={{ height: barHeight }}
                  >
                    <div 
                      className="w-full bg-orange-500 rounded-t"
                      style={{ height: debtPaymentHeight }}
                    />
                    <div 
                      className="w-full bg-purple-500"
                      style={{ height: transferHeight }}
                    />
                    <div 
                      className="w-full bg-green-500 rounded-b"
                      style={{ height: cashHeight }}
                    />
                  </div>
                )}
              </div>
              <div className="mt-2 text-center">
                <div className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                  {isHourly ? formatHour(day.date) : formatDate(day.date)}
                </div>
                {!isHourly && (
                  <div className="text-xs text-gray-400">
                    {getDayName(day.date)}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
      <div className="flex justify-center gap-4 mt-4 text-xs flex-wrap">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-green-500 rounded" />
          <span className="text-gray-500 dark:text-gray-400">เงินสด</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-purple-500 rounded" />
          <span className="text-gray-500 dark:text-gray-400">โอนเงิน</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-orange-500 rounded" />
          <span className="text-gray-500 dark:text-gray-400">ชำระหนี้</span>
        </div>
      </div>
    </div>
  )
}

export default function SummaryPage() {
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('day')
  const [summary, setSummary] = useState<Summary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await getSummary(period)
        setSummary(data)
      } catch (err) {
        setError('โหลดข้อมูลไม่สำเร็จ')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchSummary()
  }, [period])

  const periodLabels = {
    day: 'วันนี้',
    week: 'สัปดาห์นี้',
    month: 'เดือนนี้'
  }

  const isHourly = period === 'day'

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/"
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            ←
          </Link>
          <h1 className="text-xl font-bold text-gray-800 dark:text-white">
            📊 สรุปยอดขาย
          </h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-4 space-y-4">
        <div className="flex gap-2">
          {(Object.keys(periodLabels) as Array<keyof typeof periodLabels>).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`flex-1 py-3 text-base font-medium rounded-xl transition-colors ${
                period === p
                  ? 'bg-blue-500 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              {periodLabels[p]}
            </button>
          ))}
        </div>

        {loading && (
          <div className="text-center py-12 text-gray-500">กำลังโหลด...</div>
        )}

        {error && (
          <div className="text-center py-12 text-red-500">{error}</div>
        )}

        {summary && !loading && (
          <div className="space-y-4">
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white text-center">
              <div className="text-sm opacity-80 mb-1">ยอดขายสุทธิ ({periodLabels[period]})</div>
              <div className="text-5xl font-bold">฿{summary.totalRevenue.toFixed(2)}</div>
              <div className="text-xs opacity-70 mt-2 flex flex-col gap-1">
                <span>ยอดขายทั้งหมด (ไม่รวมค่าใช้จ่าย): ฿{(summary.cashTotal + summary.transferTotal + (summary.debtPaymentTotal || 0)).toFixed(0)}</span>
                <span>ค่าใช้จ่าย: ฿{(summary.expenseTotal || 0).toFixed(0)}</span>
                <span>จำนวนบิลขาย: {summary.transactionCount} รายการ</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-3 text-center">
                <div className="text-2xl mb-1">💵</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">เงินสด</div>
                <div className="text-lg font-bold text-green-600 dark:text-green-400">
                  ฿{summary.cashTotal.toFixed(0)}
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-xl p-3 text-center">
                <div className="text-2xl mb-1">📱</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">โอนเงิน</div>
                <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
                  ฿{summary.transferTotal.toFixed(0)}
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-xl p-3 text-center">
                <div className="text-2xl mb-1">📝</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">ชำระหนี้</div>
                <div className="text-lg font-bold text-orange-600 dark:text-orange-400">
                  ฿{(summary.debtPaymentTotal || 0).toFixed(0)}
                </div>
              </div>
            </div>

            {summary.dailyBreakdown && summary.dailyBreakdown.length > 0 && (
              <RevenueChart data={summary.dailyBreakdown} isHourly={isHourly} />
            )}

            {summary.transactions && summary.transactions.length > 0 && (
              <TransactionList transactions={summary.transactions} />
            )}
          </div>
        )}
      </main>
    </div>
  )
}

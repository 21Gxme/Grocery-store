'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { getDebts, updateDebt } from '@/lib/api'
import type { Debt } from '@/lib/types'

export default function CustomerDebtPage() {
  const params = useParams()
  const customerName = decodeURIComponent(params.customer as string)
  
  const [debts, setDebts] = useState<Debt[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<'all' | 'unpaid' | 'partial' | 'paid'>('all')
  const [editingDebtId, setEditingDebtId] = useState<string | null>(null)
  const [addAmount, setAddAmount] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    try {
      const data = await getDebts()
      const customerDebts = (data.debts || []).filter((d: Debt) => d.customer === customerName)
      setDebts(customerDebts)
    } catch (err) {
      setError('โหลดข้อมูลไม่สำเร็จ')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [customerName])

  const handleAddPayment = async (debt: Debt) => {
    const addValue = parseFloat(addAmount) || 0
    if (addValue <= 0) return

    setSaving(true)
    try {
      const newPaidAmount = Math.min(debt.paid_amount + addValue, debt.total_amount)
      
      let status: 'unpaid' | 'partial' | 'paid' = 'partial'
      if (newPaidAmount >= debt.total_amount) {
        status = 'paid'
      } else if (newPaidAmount <= 0) {
        status = 'unpaid'
      }

      await updateDebt({
        debt_id: debt.id,
        status,
        paid_amount: newPaidAmount,
      })
      setEditingDebtId(null)
      setAddAmount('')
      await fetchData()
    } catch (err) {
      alert('เกิดข้อผิดพลาด')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleStatusChange = async (debt: Debt, newStatus: string) => {
    if (newStatus === debt.status) return

    setSaving(true)
    try {
      const paidAmount = newStatus === 'paid' ? debt.total_amount : 0
      await updateDebt({
        debt_id: debt.id,
        status: newStatus as 'unpaid' | 'partial' | 'paid',
        paid_amount: paidAmount,
      })
      await fetchData()
    } catch (err) {
      alert('เกิดข้อผิดพลาด')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const totalBorrowed = debts.reduce((sum, d) => sum + d.total_amount, 0)
  const totalPaid = debts.reduce((sum, d) => sum + d.paid_amount, 0)
  const totalRemaining = debts.reduce((sum, d) => sum + d.remaining_amount, 0)

  const filteredDebts = filter === 'all' 
    ? debts 
    : debts.filter(d => d.status === filter)

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'unpaid': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
      case 'partial': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
      case 'paid': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'unpaid': return 'ค้างชำระ'
      case 'partial': return 'ชำระบางส่วน'
      case 'paid': return 'ชำระแล้ว'
      default: return status
    }
  }

  const debtsByDate = debts.reduce((acc, debt) => {
    const date = new Date(debt.created_at).toLocaleDateString('th-TH')
    if (!acc[date]) acc[date] = []
    acc[date].push(debt)
    return acc
  }, {} as Record<string, Debt[]>)

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/debts"
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            ←
          </Link>
          <h1 className="text-xl font-bold text-gray-800 dark:text-white truncate">
            {customerName}
          </h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-4 space-y-4">
        {loading && (
          <div className="text-center py-12 text-gray-500">กำลังโหลด...</div>
        )}

        {error && (
          <div className="text-center py-12 text-red-500">{error}</div>
        )}

        {!loading && (
          <>
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white text-center">
              <div className="text-sm opacity-80 mb-1">ยอดค้างชำระปัจจุบัน</div>
              <div className="text-5xl font-bold">฿{totalRemaining.toFixed(2)}</div>
              <div className="text-sm opacity-60 mt-2">{debts.length} รายการ</div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-3 text-center">
                <div className="text-xs text-gray-500 dark:text-gray-400">ยอมยืมรวม</div>
                <div className="text-lg font-bold text-gray-800 dark:text-white">
                  ฿{totalBorrowed.toFixed(0)}
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-xl p-3 text-center">
                <div className="text-xs text-gray-500 dark:text-gray-400">จ่ายแล้ว</div>
                <div className="text-lg font-bold text-green-600 dark:text-green-400">
                  ฿{totalPaid.toFixed(0)}
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-xl p-3 text-center">
                <div className="text-xs text-gray-500 dark:text-gray-400">คงเหลือ</div>
                <div className="text-lg font-bold text-orange-600 dark:text-orange-400">
                  ฿{totalRemaining.toFixed(0)}
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-4">
              <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-3">
                ประวัติตามวัน
              </h3>
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {Object.entries(debtsByDate).map(([date, dateDebts]) => {
                  const dateTotal = dateDebts.reduce((sum, d) => sum + d.total_amount, 0)
                  const dateRemaining = dateDebts.reduce((sum, d) => sum + d.remaining_amount, 0)
                  return (
                    <div key={date} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                      <div>
                        <div className="font-medium text-gray-800 dark:text-white">{date}</div>
                        <div className="text-xs text-gray-500">{dateDebts.length} รายการ</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-gray-800 dark:text-white">฿{dateTotal.toFixed(2)}</div>
                        {dateRemaining > 0 && (
                          <div className="text-xs text-orange-600">คงเหลือ ฿{dateRemaining.toFixed(2)}</div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-700 dark:text-gray-300">
                  รายการทั้งหมด
                </h3>
                <div className="text-sm text-gray-500">
                  {filteredDebts.length} รายการ
                </div>
              </div>

              <div className="flex gap-1 mb-3 overflow-x-auto pb-2">
                {(['all', 'unpaid', 'partial', 'paid'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1 text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${
                      filter === f
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {f === 'all' ? 'ทั้งหมด' : getStatusLabel(f)}
                  </button>
                ))}
              </div>

              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {filteredDebts.map((debt) => (
                  <div
                    key={debt.id}
                    className="p-3 bg-gray-50 dark:bg-gray-700 rounded-xl space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {new Date(debt.created_at).toLocaleDateString('th-TH', { 
                          day: 'numeric', 
                          month: 'short', 
                          year: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                      <div className="text-lg font-bold text-gray-800 dark:text-white">
                        ฿{debt.total_amount.toFixed(2)}
                      </div>
                    </div>

                    {debt.status !== 'paid' && (
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="bg-white dark:bg-gray-600 rounded-lg p-2 text-center">
                          <div className="text-xs text-gray-500 dark:text-gray-400">จ่ายแล้ว</div>
                          <div className="font-bold text-green-600">฿{debt.paid_amount.toFixed(2)}</div>
                        </div>
                        <div className="bg-white dark:bg-gray-600 rounded-lg p-2 text-center">
                          <div className="text-xs text-gray-500 dark:text-gray-400">คงเหลือ</div>
                          <div className="font-bold text-orange-600">฿{debt.remaining_amount.toFixed(2)}</div>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(debt.status)}`}>
                        {getStatusLabel(debt.status)}
                      </span>
                      {debt.status !== 'paid' && editingDebtId !== debt.id && (
                        <button
                          onClick={() => {
                            setEditingDebtId(debt.id)
                            setAddAmount('')
                          }}
                          className="px-2 py-1 text-xs font-bold bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded"
                        >
                          + เพิ่ม
                        </button>
                      )}
                    </div>

                    {editingDebtId === debt.id && (
                      <div className="space-y-2 pt-2 border-t border-gray-200 dark:border-gray-600">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            inputMode="decimal"
                            step="0.01"
                            value={addAmount}
                            onChange={(e) => setAddAmount(e.target.value)}
                            placeholder="จำนวนที่จะเพิ่ม"
                            className="flex-1 text-base py-2 px-3 border-2 border-gray-200 dark:border-gray-600 rounded-lg focus:border-blue-500 focus:outline-none dark:bg-gray-600 dark:text-white"
                          />
                          <button
                            onClick={() => handleAddPayment(debt)}
                            disabled={saving || !addAmount || parseFloat(addAmount) <= 0}
                            className="px-3 py-2 text-sm font-bold text-white bg-green-500 hover:bg-green-600 disabled:bg-gray-300 rounded-lg"
                          >
                            เพิ่ม
                          </button>
                          <button
                            onClick={() => {
                              setEditingDebtId(null)
                              setAddAmount('')
                            }}
                            className="px-3 py-2 text-sm text-gray-600 bg-gray-200 dark:bg-gray-600 dark:text-gray-300 rounded-lg"
                          >
                            ยกเลิก
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {filteredDebts.length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    ไม่มีรายการ
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

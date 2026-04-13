'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getDebts, updateDebt, getCustomers, addCustomer } from '@/lib/api'
import type { Debt, Customer } from '@/lib/types'

export default function DebtsPage() {
  const [debts, setDebts] = useState<Debt[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [newCustomerName, setNewCustomerName] = useState('')
  const [adding, setAdding] = useState(false)
  const [editingDebtId, setEditingDebtId] = useState<string | null>(null)
  const [addAmount, setAddAmount] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    setError('')
    try {
      const [debtsData, customersData] = await Promise.all([
        getDebts(),
        getCustomers(),
      ])
      setDebts(debtsData.debts || [])
      setCustomers(customersData.customers || [])
    } catch (err) {
      setError('โหลดข้อมูลไม่สำเร็จ')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleAddCustomer = async () => {
    const name = newCustomerName.trim()
    if (!name) return

    setAdding(true)
    try {
      await addCustomer(name)
      setNewCustomerName('')
      await fetchData()
    } catch (err) {
      alert('เกิดข้อผิดพลาด')
      console.error(err)
    } finally {
      setAdding(false)
    }
  }

  const handleStatusChange = async (debt: Debt, newStatus: string) => {
    if (newStatus === 'partial') {
      setEditingDebtId(debt.id)
      setAddAmount('')
      return
    }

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

  const unpaidOrPartialDebts = debts.filter((d) => d.status !== 'paid')
  const paidDebts = debts.filter((d) => d.status === 'paid')

  const debtsByCustomer = unpaidOrPartialDebts.reduce((acc, debt) => {
    acc[debt.customer] = (acc[debt.customer] || 0) + debt.remaining_amount
    return acc
  }, {} as Record<string, number>)

  const totalUnpaid = Object.values(debtsByCustomer).reduce((sum, a) => sum + a, 0)

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'unpaid': return 'ค้างชำระ'
      case 'partial': return 'ชำระบางส่วน'
      case 'paid': return 'ชำระแล้ว'
      default: return status
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'unpaid': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
      case 'partial': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
      case 'paid': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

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
            📝 ลูกหนี้
          </h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-4 space-y-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-3">
            ➕ เพิ่มลูกค้า
          </h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={newCustomerName}
              onChange={(e) => setNewCustomerName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddCustomer()}
              placeholder="ชื่อลูกค้า"
              className="flex-1 text-xl py-3 px-4 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-blue-500 focus:outline-none dark:bg-gray-700 dark:text-white"
            />
            <button
              onClick={handleAddCustomer}
              disabled={adding || !newCustomerName.trim()}
              className="px-6 py-3 text-lg font-bold text-white bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 rounded-xl transition-colors"
            >
              เพิ่ม
            </button>
          </div>
        </div>

        {loading && (
          <div className="text-center py-12 text-gray-500">กำลังโหลด...</div>
        )}

        {error && (
          <div className="text-center py-12 text-red-500">{error}</div>
        )}

        {!loading && unpaidOrPartialDebts.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            ไม่มีลูกหนี้
          </div>
        )}

        {!loading && Object.keys(debtsByCustomer).length > 0 && (
          <>
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 text-white text-center">
              <div className="text-sm opacity-80 mb-1">ยอดค้างชำระรวม</div>
              <div className="text-5xl font-bold">฿{totalUnpaid.toFixed(2)}</div>
              <div className="text-sm opacity-60 mt-2">
                {Object.keys(debtsByCustomer).length} คน
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden">
              {Object.entries(debtsByCustomer).map(([customer, amount]) => (
                <Link
                  key={customer}
                  href={`/debts/${encodeURIComponent(customer)}`}
                  className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div>
                    <div className="text-lg font-medium text-gray-800 dark:text-white">
                      {customer}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {unpaidOrPartialDebts.filter((d) => d.customer === customer).length} รายการ
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-xl font-bold text-orange-600 dark:text-orange-400">
                      ฿{amount.toFixed(2)}
                    </div>
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              ))}
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-4">
              <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-3">
                รายการทั้งหมด
              </h3>
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {unpaidOrPartialDebts.map((debt) => (
                  <div
                    key={debt.id}
                    className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-medium text-gray-800 dark:text-white text-lg">
                          {debt.customer}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {new Date(debt.created_at).toLocaleDateString('th-TH')}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-gray-800 dark:text-white">
                          ฿{debt.total_amount.toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="bg-white dark:bg-gray-600 rounded-lg p-2 text-center">
                        <div className="text-gray-500 dark:text-gray-400">จ่ายแล้ว</div>
                        <div className="font-bold text-green-600 dark:text-green-400">
                          ฿{debt.paid_amount.toFixed(2)}
                        </div>
                      </div>
                      <div className="bg-white dark:bg-gray-600 rounded-lg p-2 text-center">
                        <div className="text-gray-500 dark:text-gray-400">คงเหลือ</div>
                        <div className="font-bold text-orange-600 dark:text-orange-400">
                          ฿{debt.remaining_amount.toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={debt.status}
                        onChange={(e) => handleStatusChange(debt, e.target.value)}
                        disabled={saving}
                        className={`flex-1 py-2 px-3 rounded-lg font-medium text-sm ${getStatusColor(debt.status)}`}
                      >
                        <option value="unpaid">ค้างชำระ</option>
                        <option value="partial">ชำระบางส่วน</option>
                        <option value="paid">ชำระแล้ว</option>
                      </select>
                      {debt.status !== 'paid' && editingDebtId !== debt.id && (
                        <button
                          onClick={() => {
                            setEditingDebtId(debt.id)
                            setAddAmount('')
                          }}
                          className="px-3 py-2 text-sm font-bold bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 rounded-lg"
                        >
                          + เพิ่ม
                        </button>
                      )}
                    </div>

                    {editingDebtId === debt.id && (
                      <div className="space-y-2 pt-2 border-t border-gray-200 dark:border-gray-600">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          จ่ายแล้ว: <span className="font-bold text-green-600">฿{debt.paid_amount.toFixed(2)}</span>
                          {' '}| คงเหลือ: <span className="font-bold text-orange-600">฿{debt.remaining_amount.toFixed(2)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            inputMode="decimal"
                            step="0.01"
                            value={addAmount}
                            onChange={(e) => setAddAmount(e.target.value)}
                            placeholder="จำนวนที่จะเพิ่ม"
                            className="flex-1 text-lg py-2 px-3 border-2 border-gray-200 dark:border-gray-600 rounded-lg focus:border-blue-500 focus:outline-none dark:bg-gray-600 dark:text-white"
                          />
                          <button
                            onClick={() => handleAddPayment(debt)}
                            disabled={saving || !addAmount || parseFloat(addAmount) <= 0}
                            className="px-4 py-2 text-sm font-bold text-white bg-green-500 hover:bg-green-600 disabled:bg-gray-300 rounded-lg transition-colors"
                          >
                            เพิ่ม
                          </button>
                          <button
                            onClick={() => {
                              setEditingDebtId(null)
                              setAddAmount('')
                            }}
                            className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-200 dark:bg-gray-600 dark:text-gray-300 rounded-lg"
                          >
                            ยกเลิก
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {paidDebts.length > 0 && (
          <details className="bg-white dark:bg-gray-800 rounded-2xl">
            <summary className="p-4 cursor-pointer text-gray-500 dark:text-gray-400 font-medium">
              ประวัติชำระแล้ว ({paidDebts.length} รายการ)
            </summary>
            <div className="px-4 pb-4 space-y-2">
              {paidDebts.map((debt) => (
                <div
                  key={debt.id}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl opacity-60"
                >
                  <div>
                    <div className="font-medium text-gray-800 dark:text-white">
                      {debt.customer}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(debt.created_at).toLocaleDateString('th-TH')}
                    </div>
                  </div>
                  <div className="text-lg font-bold text-gray-800 dark:text-white line-through">
                    ฿{debt.total_amount.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </details>
        )}

        {customers.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-4">
            <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-3">
              รายชื่อลูกค้า ({customers.length} คน)
            </h3>
            <div className="space-y-1">
              {customers.map((customer) => (
                <Link
                  key={customer.id}
                  href={`/debts/${encodeURIComponent(customer.name)}`}
                  className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700 -mx-2 px-2 rounded transition-colors"
                >
                  <span className="text-gray-800 dark:text-white">{customer.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      ค้างชำระ ฿{(customer.total_debt || 0).toFixed(2)}
                    </span>
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

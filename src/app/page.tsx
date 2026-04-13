'use client'

import { useState, useCallback, useEffect } from 'react'
import Link from 'next/link'
import PriceInput from '@/components/PriceInput'
import ItemList from '@/components/ItemList'
import TotalDisplay from '@/components/TotalDisplay'
import PaymentSection from '@/components/PaymentSection'
import type { PosItem, Customer } from '@/lib/types'
import { addTransaction, getCustomers } from '@/lib/api'

export default function POSPage() {
  const [items, setItems] = useState<PosItem[]>([])
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [customers, setCustomers] = useState<Customer[]>([])
  const [selectedCustomerId, setSelectedCustomerId] = useState('')

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const data = await getCustomers()
        setCustomers(data.customers || [])
      } catch (err) {
        console.error('Failed to fetch customers:', err)
      }
    }
    fetchCustomers()
  }, [])

  const handleAdd = useCallback((amount: number) => {
    const newItem: PosItem = {
      id: Date.now().toString(),
      amount,
    }
    setItems((prev) => [...prev, newItem])
  }, [])

  const handleRemove = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const total = items.reduce((sum, i) => sum + i.amount, 0)
  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId)?.name

  const handleCash = async (paid: number, change: number) => {
    if (total <= 0) return

    setSaving(true)
    try {
      await addTransaction({
        total,
        paid,
        change,
        type: 'cash',
        items: items.map((i) => i.amount),
      })
      setItems([])
      setSelectedCustomerId('')
      setMessage('บันทึกเรียบร้อย!')
    } catch (error) {
      setMessage('เกิดข้อผิดพลาด ลองใหม่อีกครั้ง')
      console.error(error)
    } finally {
      setSaving(false)
      setTimeout(() => setMessage(''), 2000)
    }
  }

  const handleTransfer = async (paid: number, change: number) => {
    if (total <= 0) return

    setSaving(true)
    try {
      await addTransaction({
        total,
        paid,
        change,
        type: 'transfer',
        items: items.map((i) => i.amount),
      })
      setItems([])
      setSelectedCustomerId('')
      setMessage('บันทึกเรียบร้อย!')
    } catch (error) {
      setMessage('เกิดข้อผิดพลาด ลองใหม่อีกครั้ง')
      console.error(error)
    } finally {
      setSaving(false)
      setTimeout(() => setMessage(''), 2000)
    }
  }

  const handleExpense = async () => {
    if (total <= 0) return

    if (!confirm('บันทึกเป็นค่าใช้จ่าย (หักออกจากยอดขายวันนี้)?')) return

    setSaving(true)
    try {
      await addTransaction({
        total,
        paid: 0,
        change: 0,
        type: 'expense',
        items: items.map((i) => i.amount),
      })
      setItems([])
      setSelectedCustomerId('')
      setMessage('บันทึกค่าใช้จ่ายเรียบร้อย!')
    } catch (error) {
      setMessage('เกิดข้อผิดพลาด ลองใหม่อีกครั้ง')
      console.error(error)
    } finally {
      setSaving(false)
      setTimeout(() => setMessage(''), 2000)
    }
  }

  const handleDebt = async () => {
    if (total <= 0 || !selectedCustomer) return

    setSaving(true)
    try {
      await addTransaction({
        total,
        paid: 0,
        change: 0,
        type: 'debt',
        customer: selectedCustomer,
        items: items.map((i) => i.amount),
      })
      setItems([])
      setSelectedCustomerId('')
      setMessage('บันทึกลูกหนี้เรียบร้อย!')
    } catch (error) {
      setMessage('เกิดข้อผิดพลาด ลองใหม่อีกครั้ง')
      console.error(error)
    } finally {
      setSaving(false)
      setTimeout(() => setMessage(''), 2000)
    }
  }

  const handleClearAll = () => {
    if (items.length === 0) return
    if (confirm('ล้างรายการทั้งหมด?')) {
      setItems([])
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
            🛒 POS
          </h1>
          <div className="flex gap-2">
            <Link
              href="/summary"
              className="px-3 py-2 text-sm font-medium bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
            >
              📊 สรุป
            </Link>
            <Link
              href="/debts"
              className="px-3 py-2 text-sm font-medium bg-orange-100 dark:bg-orange-900/30 hover:bg-orange-200 dark:hover:bg-orange-900/50 text-orange-700 dark:text-orange-400 rounded-lg transition-colors"
            >
              📝 ลูกหนี้
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-4 space-y-4">
        <PriceInput onAdd={handleAdd} />

        <TotalDisplay items={items} selectedCustomer={selectedCustomer} />

        <ItemList items={items} onRemove={handleRemove} />

        <PaymentSection
          total={total}
          customers={customers}
          selectedCustomer={selectedCustomerId}
          onCustomerChange={setSelectedCustomerId}
          onCash={handleCash}
          onTransfer={handleTransfer}
          onDebt={handleDebt}
          onExpense={handleExpense}
          disabled={saving || items.length === 0}
        />

        {items.length > 0 && (
          <button
            onClick={handleClearAll}
            className="w-full py-3 text-lg font-medium text-red-600 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-xl transition-colors"
          >
            🗑️ ล้างทั้งหมด
          </button>
        )}

        {message && (
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 px-6 py-3 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-800 rounded-full shadow-lg animate-pulse">
            {message}
          </div>
        )}
      </main>
    </div>
  )
}

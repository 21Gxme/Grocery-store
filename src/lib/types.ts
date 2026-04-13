export interface PosItem {
  id: string
  amount: number
}

export interface Transaction {
  id: string
  total: number
  paid: number
  change: number
  type: 'cash' | 'transfer' | 'debt' | 'debt_payment' | 'expense'
  customer?: string
  created_at: string
}

export interface Debt {
  id: string
  customer: string
  total_amount: number
  paid_amount: number
  remaining_amount: number
  status: 'unpaid' | 'partial' | 'paid'
  created_at: string
  updated_at: string
}

export interface Customer {
  id: string
  name: string
  total_debt: number
}

export interface DailyBreakdown {
  date: string
  cash: number
  transfer: number
  debtPayment: number
  total: number
}

export interface TransactionDetail {
  id: string
  total: number
  type: 'cash' | 'transfer' | 'debt' | 'debt_payment' | 'expense'
  customer?: string
  created_at: string
}

export interface Summary {
  totalRevenue: number
  cashTotal: number
  transferTotal: number
  debtPaymentTotal: number
   expenseTotal: number
  transactionCount: number
  dailyBreakdown: DailyBreakdown[]
  transactions: TransactionDetail[]
}

export interface AddTransactionPayload {
  total: number
  paid: number
  change: number
  type: 'cash' | 'transfer' | 'debt' | 'debt_payment' | 'expense'
  customer?: string
  items: number[]
}

export interface UpdateDebtPayload {
  debt_id: string
  status: 'unpaid' | 'partial' | 'paid'
  paid_amount: number
}

import type { AddTransactionPayload, Customer, UpdateDebtPayload } from './types'

const GAS_URL = process.env.NEXT_PUBLIC_GAS_URL || ''

async function gasFetch(action: string, payload?: unknown, extraParams?: Record<string, string>) {
  const url = new URL(GAS_URL)
  url.searchParams.set('action', action)
  
  if (extraParams) {
    Object.entries(extraParams).forEach(([key, value]) => {
      url.searchParams.set(key, value)
    })
  }

  if (payload) {
    url.searchParams.set('payload', JSON.stringify(payload))
  }

  const response = await fetch(url.toString())
  return response.json()
}

export async function addTransaction(data: AddTransactionPayload) {
  return gasFetch('addTransaction', data)
}

export async function getSummary(period: 'day' | 'week' | 'month' = 'day') {
  return gasFetch('summary', undefined, { period })
}

export async function getDebts() {
  return gasFetch('getDebts')
}

export async function updateDebt(data: UpdateDebtPayload) {
  return gasFetch('updateDebt', data)
}

export async function getCustomers(): Promise<{ customers: Customer[] }> {
  return gasFetch('getCustomers')
}

export async function addCustomer(name: string) {
  return gasFetch('addCustomer', { name })
}

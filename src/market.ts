import type { Candle, SymbolQuote, Timeframe } from './types'

export const SYMBOLS: Omit<SymbolQuote, 'bid' | 'ask' | 'change'>[] = [
  { symbol: 'EURUSD', digits: 5, spread: 0.00012 },
  { symbol: 'GBPUSD', digits: 5, spread: 0.00016 },
  { symbol: 'USDJPY', digits: 3, spread: 0.012 },
  { symbol: 'AUDUSD', digits: 5, spread: 0.00014 },
  { symbol: 'USDCAD', digits: 5, spread: 0.00018 },
  { symbol: 'USDCHF', digits: 5, spread: 0.00015 },
  { symbol: 'XAUUSD', digits: 2, spread: 0.28 },
  { symbol: 'XAGUSD', digits: 3, spread: 0.018 },
  { symbol: 'BTCUSD', digits: 2, spread: 18 },
  { symbol: 'US30', digits: 1, spread: 2.4 },
  { symbol: 'NAS100', digits: 1, spread: 1.8 },
  { symbol: 'GER40', digits: 1, spread: 1.6 },
]

const BASE: Record<string, number> = {
  EURUSD: 1.0842,
  GBPUSD: 1.2718,
  USDJPY: 149.62,
  AUDUSD: 0.6624,
  USDCAD: 1.3611,
  USDCHF: 0.8875,
  XAUUSD: 2348.4,
  XAGUSD: 29.62,
  BTCUSD: 97420,
  US30: 42180,
  NAS100: 19840,
  GER40: 18420,
}

export const TIMEFRAMES: { id: Timeframe; label: string; ms: number }[] = [
  { id: 'M1', label: 'M1', ms: 60_000 },
  { id: 'M5', label: 'M5', ms: 5 * 60_000 },
  { id: 'M15', label: 'M15', ms: 15 * 60_000 },
  { id: 'M30', label: 'M30', ms: 30 * 60_000 },
  { id: 'H1', label: 'H1', ms: 60 * 60_000 },
  { id: 'H4', label: 'H4', ms: 4 * 60 * 60_000 },
  { id: 'D1', label: 'D1', ms: 24 * 60 * 60_000 },
]

export function formatPrice(symbol: string, price: number) {
  const digits = SYMBOLS.find((item) => item.symbol === symbol)?.digits ?? 5
  return price.toFixed(digits)
}

export function pipValue(symbol: string) {
  if (symbol.includes('JPY')) return 0.01
  if (symbol === 'XAUUSD') return 0.1
  if (symbol === 'XAGUSD') return 0.01
  if (symbol === 'BTCUSD') return 1
  if (['US30', 'NAS100', 'GER40'].includes(symbol)) return 1
  return 0.0001
}

export function profitFor(symbol: string, side: 'buy' | 'sell', volume: number, open: number, current: number) {
  const direction = side === 'buy' ? 1 : -1
  const contract = symbol === 'XAUUSD' ? 100 : symbol === 'BTCUSD' ? 1 : 100_000
  const raw = (current - open) * direction * volume * (contract / (symbol.startsWith('USD') && symbol !== 'USDJPY' ? 1 : 1))
  if (['US30', 'NAS100', 'GER40'].includes(symbol)) return (current - open) * direction * volume
  if (symbol === 'XAUUSD') return (current - open) * direction * volume * 100
  if (symbol === 'BTCUSD') return (current - open) * direction * volume
  return raw / 10
}

export function generateCandles(symbol: string, timeframe: Timeframe, count = 180): Candle[] {
  const step = TIMEFRAMES.find((item) => item.id === timeframe)?.ms ?? 60_000
  const now = Date.now()
  const start = now - count * step
  let price = BASE[symbol] ?? 1
  const volatility = price * (symbol === 'BTCUSD' ? 0.004 : symbol === 'XAUUSD' ? 0.0015 : 0.0008)
  const candles: Candle[] = []

  for (let i = 0; i < count; i += 1) {
    const open = price
    const drift = (Math.random() - 0.48) * volatility
    const close = open + drift
    const high = Math.max(open, close) + Math.random() * volatility * 0.6
    const low = Math.min(open, close) - Math.random() * volatility * 0.6
    candles.push({ time: start + i * step, open, high, low, close })
    price = close
  }

  return candles
}

export function nextTick(price: number, symbol: string) {
  const scale = symbol === 'BTCUSD' ? 0.0006 : symbol === 'XAUUSD' ? 0.00025 : 0.00012
  return price * (1 + (Math.random() - 0.5) * scale)
}

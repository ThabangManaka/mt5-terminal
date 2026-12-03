export type Timeframe = 'M1' | 'M5' | 'M15' | 'M30' | 'H1' | 'H4' | 'D1'

export type Side = 'buy' | 'sell'

export type Candle = {
  time: number
  open: number
  high: number
  low: number
  close: number
}

export type SymbolQuote = {
  symbol: string
  digits: number
  spread: number
  bid: number
  ask: number
  change: number
}

export type Position = {
  id: number
  symbol: string
  side: Side
  volume: number
  openPrice: number
  sl: number | null
  tp: number | null
  openTime: number
}

export type ClosedTrade = {
  id: number
  symbol: string
  side: Side
  volume: number
  openPrice: number
  closePrice: number
  profit: number
  openTime: number
  closeTime: number
}

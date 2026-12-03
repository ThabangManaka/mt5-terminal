import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { generateCandles, nextTick, profitFor, SYMBOLS, TIMEFRAMES } from './market'
import type { Candle, ClosedTrade, Position, Side, SymbolQuote, Timeframe } from './types'

type Ticket = {
  symbol: string
  volume: number
  sl: string
  tp: string
}

type TradingState = {
  quotes: SymbolQuote[]
  selected: string
  timeframe: Timeframe
  candles: Candle[]
  balance: number
  equity: number
  positions: Position[]
  history: ClosedTrade[]
  ticket: Ticket
  setSelected: (symbol: string) => void
  setTimeframe: (tf: Timeframe) => void
  setTicket: (ticket: Ticket) => void
  placeOrder: (side: Side) => void
  closePosition: (id: number) => void
}

const TradingContext = createContext<TradingState | null>(null)

function initialQuotes(): SymbolQuote[] {
  return SYMBOLS.map((item) => {
    const close = generateCandles(item.symbol, 'M15', 8).at(-1)?.close ?? 1
    return {
      ...item,
      bid: close,
      ask: close + item.spread,
      change: (Math.random() - 0.5) * 0.4,
    }
  })
}

export function TradingProvider({ children }: { children: ReactNode }) {
  const [quotes, setQuotes] = useState<SymbolQuote[]>(initialQuotes)
  const [selected, setSelected] = useState('EURUSD')
  const [timeframe, setTimeframe] = useState<Timeframe>('M15')
  const [candles, setCandles] = useState<Candle[]>(() => generateCandles('EURUSD', 'M15'))
  const [balance, setBalance] = useState(10_000)
  const [positions, setPositions] = useState<Position[]>([])
  const [history, setHistory] = useState<ClosedTrade[]>([])
  const [ticket, setTicket] = useState<Ticket>({ symbol: 'EURUSD', volume: 0.1, sl: '', tp: '' })
  const nextId = useRef(1)

  useEffect(() => {
    setCandles(generateCandles(selected, timeframe))
    setTicket((current) => ({ ...current, symbol: selected }))
  }, [selected, timeframe])

  useEffect(() => {
    const timer = window.setInterval(() => {
      setQuotes((current) =>
        current.map((quote) => {
          const bid = nextTick(quote.bid, quote.symbol)
          return {
            ...quote,
            bid,
            ask: bid + quote.spread,
            change: quote.change + (bid - quote.bid) * 40,
          }
        }),
      )

      setCandles((current) => {
        if (!current.length) return current
        const last = current[current.length - 1]
        const step = TIMEFRAMES.find((item) => item.id === timeframe)?.ms ?? 60_000
        const price = nextTick(last.close, selected)
        const now = Date.now()

        if (now - last.time >= step) {
          return [...current.slice(-179), { time: now, open: price, high: price, low: price, close: price }]
        }

        return [
          ...current.slice(0, -1),
          {
            ...last,
            close: price,
            high: Math.max(last.high, price),
            low: Math.min(last.low, price),
          },
        ]
      })
    }, 900)

    return () => window.clearInterval(timer)
  }, [selected, timeframe])

  const quoteMap = useMemo(() => Object.fromEntries(quotes.map((item) => [item.symbol, item])), [quotes])

  const floating = positions.reduce((sum, position) => {
    const quote = quoteMap[position.symbol]
    if (!quote) return sum
    const price = position.side === 'buy' ? quote.bid : quote.ask
    return sum + profitFor(position.symbol, position.side, position.volume, position.openPrice, price)
  }, 0)

  const equity = balance + floating

  function placeOrder(side: Side) {
    const quote = quoteMap[selected]
    if (!quote) return
    const price = side === 'buy' ? quote.ask : quote.bid
    const sl = ticket.sl ? Number(ticket.sl) : null
    const tp = ticket.tp ? Number(ticket.tp) : null
    setPositions((current) => [
      ...current,
      {
        id: nextId.current,
        symbol: selected,
        side,
        volume: ticket.volume,
        openPrice: price,
        sl: Number.isFinite(sl) ? sl : null,
        tp: Number.isFinite(tp) ? tp : null,
        openTime: Date.now(),
      },
    ])
    nextId.current += 1
  }

  function closePosition(id: number) {
    const position = positions.find((item) => item.id === id)
    if (!position) return
    const quote = quoteMap[position.symbol]
    if (!quote) return
    const closePrice = position.side === 'buy' ? quote.bid : quote.ask
    const profit = profitFor(position.symbol, position.side, position.volume, position.openPrice, closePrice)
    setBalance((value) => value + profit)
    setHistory((current) => [
      {
        id: position.id,
        symbol: position.symbol,
        side: position.side,
        volume: position.volume,
        openPrice: position.openPrice,
        closePrice,
        profit,
        openTime: position.openTime,
        closeTime: Date.now(),
      },
      ...current,
    ])
    setPositions((current) => current.filter((item) => item.id !== id))
  }

  return (
    <TradingContext.Provider
      value={{
        quotes,
        selected,
        timeframe,
        candles,
        balance,
        equity,
        positions,
        history,
        ticket,
        setSelected,
        setTimeframe,
        setTicket,
        placeOrder,
        closePosition,
      }}
    >
      {children}
    </TradingContext.Provider>
  )
}

export function useTrading() {
  const value = useContext(TradingContext)
  if (!value) throw new Error('TradingProvider missing')
  return value
}

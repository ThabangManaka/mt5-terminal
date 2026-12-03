import { TIMEFRAMES } from '../market'
import { useTrading } from '../TradingContext'

export function ToolBar() {
  const { selected, timeframe, setTimeframe, quotes } = useTrading()
  const quote = quotes.find((item) => item.symbol === selected)

  return (
    <div className="toolbar">
      <span className="symbol-chip">{selected}, {timeframe}</span>
      {TIMEFRAMES.map((item) => (
        <button
          key={item.id}
          type="button"
          className={item.id === timeframe ? 'on' : undefined}
          onClick={() => setTimeframe(item.id)}
        >
          {item.label}
        </button>
      ))}
      {quote ? (
        <span className="live">
          Bid <b className="bid">{quote.bid.toFixed(quote.digits)}</b>
          Ask <b className="ask">{quote.ask.toFixed(quote.digits)}</b>
        </span>
      ) : null}
    </div>
  )
}

import { formatPrice } from '../market'
import { useTrading } from '../TradingContext'

export function OrderTicket() {
  const { quotes, selected, ticket, setTicket, placeOrder } = useTrading()
  const quote = quotes.find((item) => item.symbol === selected)

  return (
    <aside className="panel ticket">
      <h2>Order Ticket</h2>
      <label>
        Symbol
        <input value={selected} readOnly />
      </label>
      <label>
        Volume
        <input
          type="number"
          min={0.01}
          step={0.01}
          value={ticket.volume}
          onChange={(event) => setTicket({ ...ticket, volume: Number(event.target.value) })}
        />
      </label>
      <label>
        Stop Loss
        <input
          value={ticket.sl}
          placeholder="optional"
          onChange={(event) => setTicket({ ...ticket, sl: event.target.value })}
        />
      </label>
      <label>
        Take Profit
        <input
          value={ticket.tp}
          placeholder="optional"
          onChange={(event) => setTicket({ ...ticket, tp: event.target.value })}
        />
      </label>
      <div className="trade-actions">
        <button type="button" className="sell" onClick={() => placeOrder('sell')}>
          Sell {quote ? formatPrice(selected, quote.bid) : ''}
        </button>
        <button type="button" className="buy" onClick={() => placeOrder('buy')}>
          Buy {quote ? formatPrice(selected, quote.ask) : ''}
        </button>
      </div>
    </aside>
  )
}

import { formatPrice } from '../market'
import { useTrading } from '../TradingContext'

export function MarketWatch() {
  const { quotes, selected, setSelected } = useTrading()

  return (
    <aside className="panel market-watch">
      <h2>Market Watch</h2>
      <table>
        <thead>
          <tr>
            <th>Symbol</th>
            <th>Bid</th>
            <th>Ask</th>
          </tr>
        </thead>
        <tbody>
          {quotes.map((quote) => (
            <tr
              key={quote.symbol}
              className={quote.symbol === selected ? 'active' : undefined}
              onClick={() => setSelected(quote.symbol)}
            >
              <td>{quote.symbol}</td>
              <td className="bid">{formatPrice(quote.symbol, quote.bid)}</td>
              <td className="ask">{formatPrice(quote.symbol, quote.ask)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </aside>
  )
}

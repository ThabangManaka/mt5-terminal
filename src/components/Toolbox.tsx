import { useState } from 'react'
import { formatPrice, profitFor } from '../market'
import { useTrading } from '../TradingContext'

export function Toolbox() {
  const { positions, history, quotes, closePosition, balance, equity } = useTrading()
  const [tab, setTab] = useState<'trade' | 'history'>('trade')
  const quoteMap = Object.fromEntries(quotes.map((item) => [item.symbol, item]))

  return (
    <section className="panel toolbox">
      <div className="tabs">
        <button type="button" className={tab === 'trade' ? 'on' : undefined} onClick={() => setTab('trade')}>
          Trade
        </button>
        <button type="button" className={tab === 'history' ? 'on' : undefined} onClick={() => setTab('history')}>
          History
        </button>
        <span className="account-line">
          Balance {balance.toFixed(2)} · Equity {equity.toFixed(2)}
        </span>
      </div>
      {tab === 'trade' ? (
        <table>
          <thead>
            <tr>
              <th>Ticket</th>
              <th>Symbol</th>
              <th>Type</th>
              <th>Volume</th>
              <th>Price</th>
              <th>Profit</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {positions.length === 0 ? (
              <tr>
                <td colSpan={7} className="empty">
                  No open positions
                </td>
              </tr>
            ) : (
              positions.map((position) => {
                const quote = quoteMap[position.symbol]
                const price = quote ? (position.side === 'buy' ? quote.bid : quote.ask) : position.openPrice
                const profit = quote
                  ? profitFor(position.symbol, position.side, position.volume, position.openPrice, price)
                  : 0
                return (
                  <tr key={position.id}>
                    <td>{position.id}</td>
                    <td>{position.symbol}</td>
                    <td className={position.side}>{position.side}</td>
                    <td>{position.volume.toFixed(2)}</td>
                    <td>{formatPrice(position.symbol, position.openPrice)}</td>
                    <td className={profit >= 0 ? 'ask' : 'bid'}>{profit.toFixed(2)}</td>
                    <td>
                      <button type="button" onClick={() => closePosition(position.id)}>
                        Close
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Ticket</th>
              <th>Symbol</th>
              <th>Type</th>
              <th>Volume</th>
              <th>Open</th>
              <th>Close</th>
              <th>Profit</th>
            </tr>
          </thead>
          <tbody>
            {history.length === 0 ? (
              <tr>
                <td colSpan={7} className="empty">
                  No closed trades
                </td>
              </tr>
            ) : (
              history.map((trade) => (
                <tr key={trade.id}>
                  <td>{trade.id}</td>
                  <td>{trade.symbol}</td>
                  <td className={trade.side}>{trade.side}</td>
                  <td>{trade.volume.toFixed(2)}</td>
                  <td>{formatPrice(trade.symbol, trade.openPrice)}</td>
                  <td>{formatPrice(trade.symbol, trade.closePrice)}</td>
                  <td className={trade.profit >= 0 ? 'ask' : 'bid'}>{trade.profit.toFixed(2)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </section>
  )
}

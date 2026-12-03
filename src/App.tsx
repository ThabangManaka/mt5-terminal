import { Chart } from './components/Chart'
import { MarketWatch } from './components/MarketWatch'
import { MenuBar } from './components/MenuBar'
import { OrderTicket } from './components/OrderTicket'
import { ToolBar } from './components/ToolBar'
import { Toolbox } from './components/Toolbox'
import { TradingProvider } from './TradingContext'

export default function App() {
  return (
    <TradingProvider>
      <div className="terminal">
        <MenuBar />
        <ToolBar />
        <div className="workspace">
          <MarketWatch />
          <Chart />
          <OrderTicket />
        </div>
        <Toolbox />
      </div>
    </TradingProvider>
  )
}

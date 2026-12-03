import { useEffect, useRef } from 'react'
import { formatPrice } from '../market'
import { useTrading } from '../TradingContext'

export function Chart() {
  const { candles, selected, timeframe } = useTrading()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const parent = canvas.parentElement
    if (!parent) return

    function draw() {
      const node = canvasRef.current
      const wrap = node?.parentElement
      if (!node || !wrap) return
      const width = wrap.clientWidth
      const height = wrap.clientHeight
      const dpr = window.devicePixelRatio || 1
      node.width = width * dpr
      node.height = height * dpr
      node.style.width = `${width}px`
      node.style.height = `${height}px`
      const ctx = node.getContext('2d')
      if (!ctx) return
      ctx.scale(dpr, dpr)
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, width, height)

      if (!candles.length) return
      const padRight = 72
      const padY = 16
      const highs = candles.map((item) => item.high)
      const lows = candles.map((item) => item.low)
      const max = Math.max(...highs)
      const min = Math.min(...lows)
      const span = max - min || 1
      const y = (price: number) => padY + ((max - price) / span) * (height - padY * 2)
      const candleW = Math.max(3, (width - padRight) / candles.length - 2)

      ctx.strokeStyle = '#1f1f1f'
      ctx.lineWidth = 1
      for (let i = 0; i < 6; i += 1) {
        const gy = padY + ((height - padY * 2) / 5) * i
        ctx.beginPath()
        ctx.moveTo(0, gy)
        ctx.lineTo(width - padRight, gy)
        ctx.stroke()
        const price = max - (span / 5) * i
        ctx.fillStyle = '#8d8d8d'
        ctx.font = '11px Consolas, monospace'
        ctx.fillText(formatPrice(selected, price), width - padRight + 8, gy + 4)
      }

      candles.forEach((candle, index) => {
        const x = 8 + index * ((width - padRight - 8) / candles.length)
        const up = candle.close >= candle.open
        ctx.strokeStyle = up ? '#26a69a' : '#ef5350'
        ctx.fillStyle = up ? '#26a69a' : '#ef5350'
        ctx.beginPath()
        ctx.moveTo(x + candleW / 2, y(candle.high))
        ctx.lineTo(x + candleW / 2, y(candle.low))
        ctx.stroke()
        const top = y(Math.max(candle.open, candle.close))
        const body = Math.max(1, Math.abs(y(candle.open) - y(candle.close)))
        ctx.fillRect(x, top, candleW, body)
      })
    }

    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(parent)
    return () => observer.disconnect()
  }, [candles, selected])

  return (
    <section className="chart-wrap">
      <div className="chart-title">
        {selected}, {timeframe}
      </div>
      <canvas ref={canvasRef} />
    </section>
  )
}

import { useState, useEffect } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts'

interface ChartData {
  dateStr: string
  sessions: number
  dateObj: Date
}

export default function ChartView(): React.JSX.Element {
  const [data, setData] = useState<ChartData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    const api = (window as any).api
    if (api && api.getChartData) {
      api.getChartData(7).then((chartData: ChartData[]) => {
        if (mounted) {
          setData(chartData)
          setLoading(false)
        }
      })
    } else {
      setLoading(false)
    }

    return () => {
      mounted = false
    }
  }, [])

  const formatDate = (dateStr: string): string => {
    const d = new Date(dateStr)
    return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
  }

  if (loading) {
    return <div className="loading-state"><span className="lbl-sec">LOADING...</span></div>
  }

  if (data.length === 0 || data.every((d) => d.sessions === 0)) {
    return (
      <div className="chart-empty">
        <span className="lbl-sec">NO CHART DATA YET</span>
      </div>
    )
  }

  return (
    <div className="chart-container" style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
          <XAxis
            dataKey="dateStr"
            tickFormatter={(val) => {
              const d = new Date(val)
              return d.toLocaleDateString(undefined, { weekday: 'short' })
            }}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#888', fontSize: '10px', fontFamily: '"JetBrains Mono", monospace' }}
            dy={10}
          />
          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#888', fontSize: '10px', fontFamily: '"JetBrains Mono", monospace' }}
          />
          <Tooltip
            cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
            labelFormatter={(value: any) => formatDate(value as string)}
            formatter={(value: any) => [`${value} EVT`, 'EVENTS']}
            contentStyle={{ backgroundColor: '#161616', border: '1px solid #333', borderRadius: '0' }}
            itemStyle={{ color: '#e8e8e8', fontFamily: '"JetBrains Mono", monospace', fontSize: '12px' }}
            labelStyle={{ color: '#888', fontFamily: '"JetBrains Mono", monospace', fontSize: '10px', textTransform: 'uppercase' }}
          />
          <Bar dataKey="sessions" maxBarSize={45} radius={[0, 0, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.sessions > 0 ? '#e8e8e8' : '#333'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

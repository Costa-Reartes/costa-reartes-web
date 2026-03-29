'use client'

import { Card } from '@/components/ui/card'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts'

const occupancyData = [
  { month: 'Ene', occupancy: 65, revenue: 4200 },
  { month: 'Feb', occupancy: 78, revenue: 5100 },
  { month: 'Mar', occupancy: 82, revenue: 5800 },
  { month: 'Abr', occupancy: 71, revenue: 4900 },
  { month: 'May', occupancy: 88, revenue: 6200 },
  { month: 'Jun', occupancy: 95, revenue: 7100 },
]

const revenueData = [
  { week: 'Sem 1', revenue: 2100 },
  { week: 'Sem 2', revenue: 2400 },
  { week: 'Sem 3', revenue: 1800 },
  { week: 'Sem 4', revenue: 2600 },
]

export function DashboardOverview() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Reservas activas', value: '12', color: 'primary' },
          { label: 'Ocupación mes', value: '78%', color: 'success' },
          { label: 'Ingresos mes', value: '$18,500', color: 'primary' },
          { label: 'Huéspedes', value: '45', color: 'secondary' },
        ].map((stat, i) => (
          <Card key={i} className="p-4">
            <p className="text-sm text-muted-foreground mb-2">{stat.label}</p>
            <p className="text-3xl font-bold text-foreground">{stat.value}</p>
          </Card>
        ))}
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Ocupación y Ingresos
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={occupancyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="month" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
              }}
            />
            <Bar dataKey="occupancy" fill="hsl(var(--primary))" />
            <Bar dataKey="revenue" fill="hsl(var(--secondary))" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Ingresos Semanales
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={revenueData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="week" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
              }}
            />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>
    </div>
  )
}

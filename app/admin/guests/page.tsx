'use client'

import { Card } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

const users = [
  { id: '1', name: 'Juan García', email: 'juan@example.com', reservas: 3, spent: '$2,450' },
  { id: '2', name: 'María López', email: 'maria@example.com', reservas: 5, spent: '$4,120' },
  { id: '3', name: 'Carlos Rodríguez', email: 'carlos@example.com', reservas: 1, spent: '$850' },
  { id: '4', name: 'Ana Martínez', email: 'ana@example.com', reservas: 2, spent: '$1,700' },
]

const growthData = [
  { month: 'Ene', users: 12 },
  { month: 'Feb', users: 19 },
  { month: 'Mar', users: 28 },
  { month: 'Abr', users: 35 },
  { month: 'May', users: 42 },
  { month: 'Jun', users: 48 },
]

export default function UsersPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Gestión de Usuarios
        </h1>
        <p className="text-muted-foreground">
          Administra los huéspedes y sus datos
        </p>
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Crecimiento de Usuarios
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={growthData}>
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
            <Line
              type="monotone"
              dataKey="users"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Usuarios Registrados
        </h3>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Reservas</TableHead>
                <TableHead>Gasto Total</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium text-foreground">
                    {user.name}
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.reservas}</TableCell>
                  <TableCell className="font-semibold text-foreground">
                    {user.spent}
                  </TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm">
                      Ver detalles
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  )
}

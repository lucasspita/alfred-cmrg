"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

const data = [
  { name: "Mon", sales: 2400, orders: 120 },
  { name: "Tue", sales: 1398, orders: 98 },
  { name: "Wed", sales: 3200, orders: 156 },
  { name: "Thu", sales: 2780, orders: 134 },
  { name: "Fri", sales: 3890, orders: 189 },
  { name: "Sat", sales: 4200, orders: 210 },
  { name: "Sun", sales: 3490, orders: 175 },
]

export function SalesChart() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-base font-semibold text-foreground">Sales Overview</CardTitle>
          <p className="text-sm text-muted-foreground">Daily revenue and orders</p>
        </div>
        <Select defaultValue="week">
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Select period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="week">This Week</SelectItem>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="year">This Year</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(30, 30%, 35%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(30, 30%, 35%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(30, 10%, 88%)" vertical={false} />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "hsl(30, 10%, 50%)", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "hsl(30, 10%, 50%)", fontSize: 12 }}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(30, 20%, 99%)",
                  border: "1px solid hsl(30, 10%, 88%)",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                }}
                labelStyle={{ color: "hsl(30, 10%, 25%)", fontWeight: 600 }}
                formatter={(value: number, name: string) => [
                  name === "sales" ? `$${value}` : value,
                  name === "sales" ? "Revenue" : "Orders",
                ]}
              />
              <Area
                type="monotone"
                dataKey="sales"
                stroke="hsl(30, 30%, 35%)"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorSales)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 flex items-center justify-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-primary" />
            <span className="text-muted-foreground">Revenue</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Total: $21,358</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

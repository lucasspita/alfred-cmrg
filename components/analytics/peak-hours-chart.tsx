"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

const data = [
  { hour: "6AM", orders: 25 },
  { hour: "7AM", orders: 45 },
  { hour: "8AM", orders: 78 },
  { hour: "9AM", orders: 92 },
  { hour: "10AM", orders: 85 },
  { hour: "11AM", orders: 68 },
  { hour: "12PM", orders: 95 },
  { hour: "1PM", orders: 88 },
  { hour: "2PM", orders: 62 },
  { hour: "3PM", orders: 55 },
  { hour: "4PM", orders: 72 },
  { hour: "5PM", orders: 68 },
  { hour: "6PM", orders: 45 },
  { hour: "7PM", orders: 32 },
  { hour: "8PM", orders: 18 },
]

export function PeakHoursChart() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-2">
        <div>
          <CardTitle className="text-base font-semibold text-foreground">Peak Hours Analysis</CardTitle>
          <p className="text-sm text-muted-foreground">Average orders by hour (last 30 days)</p>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(30, 10%, 88%)" vertical={false} />
              <XAxis
                dataKey="hour"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "hsl(30, 10%, 50%)", fontSize: 11 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "hsl(30, 10%, 50%)", fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(30, 20%, 99%)",
                  border: "1px solid hsl(30, 10%, 88%)",
                  borderRadius: "8px",
                }}
                formatter={(value: number) => [value, "Orders"]}
              />
              <Bar
                dataKey="orders"
                fill="hsl(30, 30%, 35%)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 flex items-center justify-between text-sm">
          <div className="flex items-center gap-4">
            <div>
              <span className="text-muted-foreground">Peak Hour: </span>
              <span className="font-medium text-foreground">12PM (95 orders avg)</span>
            </div>
            <div>
              <span className="text-muted-foreground">Slowest: </span>
              <span className="font-medium text-foreground">8PM (18 orders avg)</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

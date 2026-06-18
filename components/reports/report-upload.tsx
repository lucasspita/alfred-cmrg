"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Upload, FileSpreadsheet, FileText, Check } from "lucide-react"

const supportedFormats = [
  { name: "Excel Files", ext: ".xlsx, .xls", icon: FileSpreadsheet, color: "text-green-600" },
  { name: "PDF Documents", ext: ".pdf", icon: FileText, color: "text-red-600" },
]

export function ReportUpload() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold text-foreground">Upload Reports</CardTitle>
        <p className="text-sm text-muted-foreground">Import sales data and documents</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Drop Zone */}
        <div className="rounded-lg border-2 border-dashed border-border bg-secondary/30 p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
          <Upload className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium text-foreground">
            Drop files here or click to browse
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Maximum file size: 10MB
          </p>
          <Button variant="outline" size="sm" className="mt-4">
            Select Files
          </Button>
        </div>

        {/* Supported Formats */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Supported Formats
          </p>
          {supportedFormats.map((format) => (
            <div
              key={format.name}
              className="flex items-center gap-3 rounded-lg bg-secondary/50 p-3"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-card">
                <format.icon className={`h-4 w-4 ${format.color}`} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{format.name}</p>
                <p className="text-xs text-muted-foreground">{format.ext}</p>
              </div>
              <Check className="h-4 w-4 text-green-600" />
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="space-y-2 pt-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Quick Generate
          </p>
          <Button variant="outline" className="w-full justify-start">
            <FileText className="mr-2 h-4 w-4" />
            Weekly Sales Report
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <FileSpreadsheet className="mr-2 h-4 w-4" />
            Export Staff Hours
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

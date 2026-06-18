"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { 
  Bot, 
  Eye, 
  EyeOff, 
  RefreshCw, 
  CheckCircle2, 
  XCircle,
  Copy,
  ExternalLink,
  Webhook,
} from "lucide-react"
import { sampleBotConfig } from "@/lib/telegram-sample-data"

export function BotConfigPanel() {
  const [config, setConfig] = useState(sampleBotConfig)
  const [showToken, setShowToken] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [tokenInput, setTokenInput] = useState("")

  const handleVerify = async () => {
    setIsVerifying(true)
    // Simulate verification
    await new Promise(resolve => setTimeout(resolve, 1500))
    setConfig(prev => ({ ...prev, lastVerifiedAt: new Date() }))
    setIsVerifying(false)
  }

  const handleToggleActive = () => {
    setConfig(prev => ({ ...prev, isActive: !prev.isActive }))
  }

  const maskedToken = config.botToken.replace(/^(.{10}).*(:)(.{35})$/, "$1••••••••••$2$3")

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Bot className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">Bot Configuration</CardTitle>
              <CardDescription className="text-sm">
                Manage your Telegram bot connection
              </CardDescription>
            </div>
          </div>
          <Badge 
            variant={config.isActive ? "default" : "secondary"}
            className={config.isActive ? "bg-green-100 text-green-700" : ""}
          >
            {config.isActive ? "Active" : "Inactive"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Bot Username */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Bot Username</Label>
          <div className="flex items-center gap-2">
            <Input 
              value={config.botUsername} 
              readOnly 
              className="bg-secondary/50"
            />
            <Button variant="outline" size="icon" asChild>
              <a 
                href={`https://t.me/${config.botUsername.replace("@", "")}`} 
                target="_blank" 
                rel="noopener noreferrer"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>

        {/* Bot Token */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Bot Token</Label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Input 
                type={showToken ? "text" : "password"}
                value={showToken ? config.botToken : maskedToken}
                readOnly
                className="bg-secondary/50 pr-10 font-mono text-xs"
              />
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-full"
                onClick={() => setShowToken(!showToken)}
              >
                {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            <Button 
              variant="outline" 
              size="icon"
              onClick={() => navigator.clipboard.writeText(config.botToken)}
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Get your token from @BotFather on Telegram
          </p>
        </div>

        {/* Update Token */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Update Token</Label>
          <div className="flex items-center gap-2">
            <Input 
              type="password"
              placeholder="Enter new bot token..."
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              className="font-mono text-xs"
            />
            <Button 
              variant="outline"
              disabled={!tokenInput}
              onClick={() => {
                setConfig(prev => ({ ...prev, botToken: tokenInput }))
                setTokenInput("")
              }}
            >
              Update
            </Button>
          </div>
        </div>

        {/* Webhook URL */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Webhook URL</Label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Webhook className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                value={config.webhookUrl || "Not configured"} 
                readOnly 
                className="bg-secondary/50 pl-10 font-mono text-xs"
              />
            </div>
          </div>
        </div>

        {/* Status & Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch 
                checked={config.isActive}
                onCheckedChange={handleToggleActive}
              />
              <Label className="text-sm">Bot Active</Label>
            </div>
            {config.lastVerifiedAt && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3 w-3 text-green-500" />
                Last verified: {config.lastVerifiedAt.toLocaleTimeString()}
              </div>
            )}
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleVerify}
            disabled={isVerifying}
          >
            {isVerifying ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Verify Connection
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

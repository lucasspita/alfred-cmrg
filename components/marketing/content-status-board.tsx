"use client"

import { useMemo } from "react"
import { Badge } from "@/components/ui/badge"
import {
  type ContentIdea,
  CONTENT_STATUSES,
  CONTENT_STATUS_LABELS,
} from "@/lib/types/marketing-planner"
import { ContentCard } from "./content-card"

export function ContentStatusBoard({
  content,
  assetCount,
  onEdit,
  onDelete,
  onStatusChange,
  onPushToTasks,
}: {
  content: ContentIdea[]
  assetCount: (idea: ContentIdea) => number
  onEdit: (idea: ContentIdea) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: ContentIdea["status"]) => void
  onPushToTasks: (idea: ContentIdea) => void
}) {
  const byStatus = useMemo(() => {
    const map = new Map<ContentIdea["status"], ContentIdea[]>()
    for (const s of CONTENT_STATUSES) map.set(s, [])
    for (const c of content) map.get(c.status)?.push(c)
    return map
  }, [content])

  return (
    <div className="overflow-x-auto pb-2">
      <div className="grid min-w-[900px] grid-cols-5 gap-4">
        {CONTENT_STATUSES.map((status) => {
          const items = byStatus.get(status) ?? []
          return (
            <div key={status} className="flex flex-col gap-3">
              <div className="flex items-center justify-between rounded-md bg-muted px-3 py-2">
                <span className="text-sm font-semibold">{CONTENT_STATUS_LABELS[status]}</span>
                <Badge variant="secondary" className="text-[11px]">
                  {items.length}
                </Badge>
              </div>
              <div className="flex flex-col gap-3">
                {items.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border py-6 text-center text-xs text-muted-foreground">
                    Vacío
                  </p>
                ) : (
                  items.map((idea) => (
                    <ContentCard
                      key={idea.id}
                      idea={idea}
                      assetCount={assetCount(idea)}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onStatusChange={onStatusChange}
                      onPushToTasks={onPushToTasks}
                    />
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

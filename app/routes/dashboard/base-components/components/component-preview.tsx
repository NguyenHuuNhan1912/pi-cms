import { cn } from "~/lib/utils"
import {
  CheckIcon,
  ChevronDownIcon,
  Code2Icon,
  InfoIcon,
  MailIcon,
  MoreHorizontalIcon,
  PlusIcon,
} from "lucide-react"
import { useId, useState } from "react"
import { useTranslation } from "react-i18next"

import { DataPagination } from "~/components/common/data-pagination"
import { AvatarStack } from "~/components/common/user-avatar"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import { Checkbox } from "~/components/ui/checkbox"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "~/components/ui/input-group"
import { Input } from "~/components/ui/input"
import { Label } from "~/components/ui/label"
import { Progress } from "~/components/ui/progress"
import { Switch } from "~/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "~/components/ui/tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/components/ui/tooltip"
import { MOCK_USERS } from "~/shared/constants/mock-common.constant"
import type { TComponentPreview } from "~/shared/models/component.model"

const SELECT_OPTIONS = ["Angular", "React", "Vue"] as const

function SelectPreview() {
  const [value, setValue] = useState<string>(SELECT_OPTIONS[0])
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span
        aria-hidden="true"
        className="flex h-8 w-[180px] items-center gap-2 rounded-md border border-ring bg-card ps-3 pe-2.5 text-sm text-foreground ring-3 ring-ring-soft"
      >
        <span className="flex-1 truncate">{value}</span>
        <ChevronDownIcon className="size-4 text-muted-foreground" />
      </span>
      <div
        role="listbox"
        aria-label="Framework"
        className="w-[180px] rounded-md border border-border bg-popover p-1 text-[13px] shadow-md"
      >
        {SELECT_OPTIONS.slice(0, 2).map((option) => (
          <button
            key={option}
            type="button"
            role="option"
            aria-selected={option === value}
            onClick={() => setValue(option)}
            className={cn(
              "flex w-full items-center justify-between rounded-xs px-2 py-[5px] text-start text-foreground hover:bg-accent",
              option === value && "bg-accent"
            )}
          >
            {option}
            {option === value && (
              <CheckIcon className="size-3.5" aria-hidden="true" />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

function DataTablePreview() {
  const rows = [
    [40, 25, 20],
    [25, 35, 20],
    [35, 30, 20],
  ]
  return (
    <div
      aria-hidden="true"
      className="w-[220px] overflow-hidden rounded-md border border-border bg-card"
    >
      <div className="flex gap-2.5 bg-muted px-2.5 py-[7px]">
        {[30, 40, 20].map((width, index) => (
          <span
            key={index}
            className="h-2 rounded-sm bg-border"
            style={{ width: `${width}%` }}
          />
        ))}
      </div>
      {rows.map((row, rowIndex) => (
        <div
          key={rowIndex}
          className="flex gap-2.5 border-t border-border px-2.5 py-[7px]"
        >
          {row.map((width, index) => (
            <span
              key={index}
              className="h-2 rounded-sm bg-muted"
              style={{ width: `${width}%` }}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

function PaginationPreview() {
  const [page, setPage] = useState(2)
  return <DataPagination page={page} totalPages={12} onPageChange={setPage} />
}

function FormFieldPreview() {
  const { t } = useTranslation("components")
  const id = useId()
  const [value, setValue] = useState("linh.pham")
  const available = value.trim().length >= 3
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id} className="text-xs font-semibold">
        {t("preview.username")}
      </Label>
      <Input
        id={id}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-invalid={!available || undefined}
        className={cn(
          "h-8 w-[200px]",
          available &&
            "border-success-border focus-visible:border-success-border"
        )}
      />
      <span
        className={cn(
          "text-xs leading-4",
          available ? "text-success-fg" : "text-error-fg"
        )}
      >
        {available
          ? t("preview.usernameAvailable")
          : t("preview.usernameShort")}
      </span>
    </div>
  )
}

function TabsPreview() {
  const { t } = useTranslation("components")
  return (
    <Tabs defaultValue="preview">
      <TabsList className="h-8! p-1">
        <TabsTrigger value="preview" className="h-6 px-3 text-[13px]">
          {t("detail.tabs.preview")}
        </TabsTrigger>
        <TabsTrigger value="code" className="h-6 px-3 text-[13px]">
          {t("detail.tabs.code")}
        </TabsTrigger>
        <TabsTrigger value="props" className="h-6 px-3 text-[13px]">
          {t("detail.tabs.props")}
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )
}

interface IComponentPreviewProps {
  kind: TComponentPreview
  className?: string
}

/** Compact live preview used on the cards (fits a 120 px stage). */
export function ComponentPreview({ kind, className }: IComponentPreviewProps) {
  const { t } = useTranslation("components")
  const id = useId()

  const content = (() => {
    switch (kind) {
      case "button":
        return (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button size="sm">{t("preview.save")}</Button>
            <Button size="sm" variant="outline">
              {t("actions.cancel")}
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={t("actions.more")}
            >
              <MoreHorizontalIcon aria-hidden="true" />
            </Button>
          </div>
        )
      case "input":
        return (
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor={id} className="text-xs font-semibold">
              {t("preview.email")}
            </Label>
            <InputGroup className="h-8 w-[200px]">
              <InputGroupAddon className="ps-3">
                <MailIcon aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                id={id}
                type="email"
                placeholder="you@company.com"
              />
            </InputGroup>
          </div>
        )
      case "modal":
        return (
          <div className="w-[200px] rounded-[10px] border border-border bg-popover p-3 shadow-lg">
            <p className="text-[13px] leading-5 font-semibold text-popover-foreground">
              {t("preview.deleteTitle")}
            </p>
            <p className="mt-1 mb-2.5 text-caption text-muted-foreground">
              {t("preview.deleteDescription")}
            </p>
            <div className="flex justify-end gap-1.5">
              <Button size="xs" variant="outline">
                {t("actions.cancel")}
              </Button>
              <Button size="xs" variant="destructive">
                {t("actions.delete")}
              </Button>
            </div>
          </div>
        )
      case "data-table":
        return <DataTablePreview />
      case "select":
        return <SelectPreview />
      case "form-field":
        return <FormFieldPreview />
      case "pagination":
        return <PaginationPreview />
      case "badge":
        return (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge color="success">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-current"
              />
              {t("enums.resourceStatus.published")}
            </Badge>
            <Badge color="warning">{t("enums.resourceStatus.inReview")}</Badge>
            <Badge color="error" appearance="outline">
              {t("preview.failed")}
            </Badge>
            <Badge color="info" appearance="solid">
              v2.1
            </Badge>
          </div>
        )
      case "tabs":
        return <TabsPreview />
      case "switch":
        return (
          <div className="flex flex-col gap-3">
            <Label className="flex items-center gap-2.5 text-sm font-medium">
              <Switch defaultChecked />
              {t("preview.autoSave")}
            </Label>
            <Label className="flex items-center gap-2.5 text-sm font-medium">
              <Switch />
              {t("preview.compactMode")}
            </Label>
          </div>
        )
      case "checkbox":
        return (
          <div className="flex flex-col gap-2.5">
            <Label className="flex items-center gap-2.5 text-sm font-medium">
              <Checkbox defaultChecked />
              TypeScript
            </Label>
            <Label className="flex items-center gap-2.5 text-sm font-medium">
              <Checkbox />
              JavaScript
            </Label>
          </div>
        )
      case "avatar":
        return <AvatarStack users={MOCK_USERS.slice(0, 5)} size="lg" />
      case "progress":
        return (
          <Progress
            value={64}
            className="w-[200px]"
            aria-label={t("preview.upload")}
          >
            <span className="flex w-full justify-between text-caption text-muted-foreground">
              <span>{t("preview.upload")}</span>
              <span>64%</span>
            </span>
          </Progress>
        )
      case "tooltip":
        return (
          <Tooltip>
            <TooltipTrigger render={<Button size="sm" variant="outline" />}>
              <InfoIcon aria-hidden="true" />
              {t("preview.hoverMe")}
            </TooltipTrigger>
            <TooltipContent>{t("preview.tooltip")}</TooltipContent>
          </Tooltip>
        )
      default:
        return (
          <span className="flex size-11 items-center justify-center rounded-md bg-card text-muted-foreground">
            <Code2Icon className="size-5" aria-hidden="true" />
          </span>
        )
    }
  })()

  return (
    <div className={cn("flex items-center justify-center", className)}>
      {content}
    </div>
  )
}

/** Larger preview for the detail panel; buttons get every variant. */
export function ComponentStage({ kind }: { kind: TComponentPreview }) {
  const { t } = useTranslation("components")
  return (
    <div className="flex flex-col items-center justify-center gap-3.5 rounded-[10px] border border-dashed border-input bg-background px-4 py-7">
      {kind === "button" ? (
        <>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button>{t("preview.primary")}</Button>
            <Button variant="outline">{t("preview.outline")}</Button>
            <Button variant="ghost">{t("preview.ghost")}</Button>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button size="sm">{t("preview.small")}</Button>
            <Button loading>{t("preview.loading")}</Button>
            <Button size="icon" variant="outline" aria-label={t("preview.add")}>
              <PlusIcon aria-hidden="true" />
            </Button>
          </div>
        </>
      ) : (
        <ComponentPreview kind={kind} />
      )}
    </div>
  )
}

/**
 * Base components shown in the design.
 * TODO(assumption): replace with API data once the components endpoint exists.
 */
import { ECodeLanguage, EFramework } from "~/shared/enums/common.enum"
import type { IBaseComponent } from "~/shared/models/component.model"

const BUTTON = `import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
        outline: 'border border-input bg-card hover:bg-accent',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
      },
      size: { sm: 'h-8 px-3', md: 'h-9 px-4', lg: 'h-11 px-5' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);`

const INPUT = `import * as React from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
}

export function Input({ leading, trailing, className, ...props }: InputProps) {
  return (
    <div className="flex h-9 items-center gap-2 rounded-lg border border-input bg-card px-3">
      {leading}
      <input className={cn('flex-1 bg-transparent outline-none', className)} {...props} />
      {trailing}
    </div>
  );
}`

const MODAL = `import { Dialog } from '@base-ui/react/dialog';

export function Modal({ open, onOpenChange, title, children }: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-black/40" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-popover p-6 shadow-lg">
          <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}`

const DATA_TABLE = `import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';

export function DataTable<T>({ columns, data }: { columns: ColumnDef<T>[]; data: T[] }) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <table className="w-full text-sm">
      <tbody>
        {table.getRowModel().rows.map((row) => (
          <tr key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}`

const SELECT = `import { Component, input, model } from '@angular/core';

@Component({
  selector: 'pi-select',
  standalone: true,
  template: \`
    <button type="button" class="pi-select-trigger" (click)="open.set(!open())">
      {{ value() ?? placeholder() }}
    </button>
    @if (open()) {
      <ul role="listbox" class="pi-select-list">
        @for (option of options(); track option) {
          <li role="option" (click)="value.set(option); open.set(false)">{{ option }}</li>
        }
      </ul>
    }
  \`,
})
export class SelectComponent {
  options = input<string[]>([]);
  placeholder = input('Select…');
  value = model<string | null>(null);
  open = model(false);
}`

const FORM_FIELD = `<script setup lang="ts">
defineProps<{
  label: string
  description?: string
  error?: string
  success?: string
}>()
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label class="text-sm font-medium">{{ label }}</label>
    <slot />
    <p v-if="error" class="text-xs text-error">{{ error }}</p>
    <p v-else-if="success" class="text-xs text-success">{{ success }}</p>
    <p v-else-if="description" class="text-xs text-muted">{{ description }}</p>
  </div>
</template>`

const PAGINATION = `export function getPageItems(page: number, totalPages: number) {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const items: (number | 'ellipsis')[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  if (start > 2) items.push('ellipsis');
  for (let i = start; i <= end; i++) items.push(i);
  if (end < totalPages - 1) items.push('ellipsis');
  items.push(totalPages);
  return items;
}`

const BADGE = `import { cva } from 'class-variance-authority';

export const badgeVariants = cva(
  'inline-flex h-[22px] items-center gap-1.5 rounded-md px-2 text-xs font-semibold',
  {
    variants: {
      color: {
        success: 'bg-success-bg text-success-fg',
        warning: 'bg-warning-bg text-warning-fg',
        error: 'bg-error-bg text-error-fg',
      },
    },
  },
);`

const TABS = `<script setup lang="ts">
const props = defineProps<{ tabs: string[] }>()
const active = defineModel<string>({ required: true })
</script>

<template>
  <div role="tablist" class="inline-flex h-8 gap-0.5 rounded-lg bg-muted p-1">
    <button
      v-for="tab in props.tabs"
      :key="tab"
      role="tab"
      :aria-selected="active === tab"
      class="h-6 rounded-md px-3 text-[13px]"
      @click="active = tab"
    >
      {{ tab }}
    </button>
  </div>
</template>`

const SWITCH = `import { Component, model } from '@angular/core';

@Component({
  selector: 'pi-switch',
  standalone: true,
  template: \`
    <button
      type="button"
      role="switch"
      [attr.aria-checked]="checked()"
      class="pi-switch"
      (click)="checked.set(!checked())"
    >
      <span class="pi-switch-thumb"></span>
    </button>
  \`,
})
export class SwitchComponent {
  checked = model(false);
}`

const CHECKBOX = `import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';
import { CheckIcon } from 'lucide-react';

export function Checkbox(props: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      className="flex size-4 items-center justify-center rounded border border-input data-checked:bg-primary"
      {...props}
    >
      <CheckboxPrimitive.Indicator>
        <CheckIcon className="size-3.5" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}`

const AVATAR = `<script setup lang="ts">
const props = defineProps<{ name: string; color: string; size?: number }>()
const initials = computed(() =>
  props.name.split(' ').map((part) => part[0]).join('').slice(0, 2),
)
</script>

<template>
  <span
    role="img"
    :aria-label="name"
    class="inline-flex items-center justify-center rounded-full font-semibold"
    :style="{ background: color, width: \`\${size ?? 32}px\`, height: \`\${size ?? 32}px\` }"
  >
    {{ initials }}
  </span>
</template>`

const PROGRESS = `import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'pi-progress',
  standalone: true,
  template: \`
    <div role="progressbar" [attr.aria-valuenow]="value()" class="pi-progress">
      <div class="pi-progress-bar" [style.width.%]="percent()"></div>
    </div>
  \`,
})
export class ProgressComponent {
  value = input(0);
  max = input(100);
  percent = computed(() => Math.min(100, (this.value() / this.max()) * 100));
}`

const TOOLTIP = `import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';

export function Tooltip({ content, children }: TooltipProps) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger render={children} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner sideOffset={6}>
          <TooltipPrimitive.Popup className="rounded-md bg-foreground px-2 py-1 text-xs text-background">
            {content}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}`

const CLASS_NAME_PROP = {
  name: "className",
  type: "string",
  description: "Extra classes merged with the variant classes.",
}

export const MOCK_COMPONENTS: IBaseComponent[] = [
  {
    id: "cmp-button",
    slug: "button",
    name: "Button",
    framework: EFramework.React,
    description:
      "Polymorphic button with 6 variants, 4 sizes and a loading state.",
    preview: "button",
    filePath: "components/ui/button.tsx",
    language: ECodeLanguage.Tsx,
    code: BUTTON,
    props: [
      {
        name: "variant",
        type: "'primary' | 'outline' | 'ghost' | 'destructive' | 'link' | 'secondary'",
        defaultValue: "'primary'",
        description: "Visual style of the button.",
      },
      {
        name: "size",
        type: "'sm' | 'md' | 'lg' | 'icon'",
        defaultValue: "'md'",
        description: "Height and horizontal padding.",
      },
      {
        name: "loading",
        type: "boolean",
        defaultValue: "false",
        description: "Shows a spinner and marks the button busy.",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "Prevents interaction and dims the button.",
      },
      {
        name: "render",
        type: "ReactElement",
        description:
          "Renders another element (e.g. a Link) with button styles.",
      },
      CLASS_NAME_PROP,
    ],
    version: "2.1",
    stability: "STABLE",
    authorId: "u-minh",
    copies: 642,
    createdAt: "2026-06-02T08:00:00Z",
    updatedAt: "2026-12-06T09:30:00Z",
  },
  {
    id: "cmp-input",
    slug: "input",
    name: "Input",
    framework: EFramework.React,
    description:
      "Text input with leading/trailing slots and validation states.",
    preview: "input",
    filePath: "components/ui/input.tsx",
    language: ECodeLanguage.Tsx,
    code: INPUT,
    props: [
      {
        name: "leading",
        type: "ReactNode",
        description: "Icon or text before the value.",
      },
      {
        name: "trailing",
        type: "ReactNode",
        description: "Icon, button or text after the value.",
      },
      {
        name: "aria-invalid",
        type: "boolean",
        defaultValue: "false",
        description: "Switches to the error border and ring.",
      },
      {
        name: "placeholder",
        type: "string",
        description: "Hint shown while the input is empty.",
      },
      CLASS_NAME_PROP,
    ],
    version: "1.8",
    stability: "STABLE",
    authorId: "u-linh",
    copies: 518,
    createdAt: "2026-06-04T08:00:00Z",
    updatedAt: "2026-12-04T10:00:00Z",
  },
  {
    id: "cmp-modal",
    slug: "modal",
    name: "Modal",
    framework: EFramework.React,
    description: "Accessible dialog with focus trap and scroll lock.",
    preview: "modal",
    filePath: "components/ui/modal.tsx",
    language: ECodeLanguage.Tsx,
    code: MODAL,
    props: [
      {
        name: "open",
        type: "boolean",
        required: true,
        description: "Controls visibility.",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        required: true,
        description: "Called when the user closes the dialog.",
      },
      {
        name: "title",
        type: "ReactNode",
        required: true,
        description: "Accessible dialog title.",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "Body and footer content.",
      },
    ],
    version: "1.4",
    stability: "STABLE",
    authorId: "u-thao",
    copies: 401,
    createdAt: "2026-06-10T08:00:00Z",
    updatedAt: "2026-11-30T08:00:00Z",
  },
  {
    id: "cmp-data-table",
    slug: "data-table",
    name: "Data Table",
    framework: EFramework.React,
    description: "Sortable, paginated table built on TanStack Table.",
    preview: "data-table",
    filePath: "components/ui/data-table.tsx",
    language: ECodeLanguage.Tsx,
    code: DATA_TABLE,
    props: [
      {
        name: "columns",
        type: "ColumnDef<T>[]",
        required: true,
        description: "Column definitions with header and cell renderers.",
      },
      {
        name: "data",
        type: "T[]",
        required: true,
        description: "Rows to render.",
      },
      {
        name: "pageSize",
        type: "number",
        defaultValue: "8",
        description: "Rows per page.",
      },
    ],
    version: "0.9",
    stability: "BETA",
    authorId: "u-quang",
    copies: 287,
    createdAt: "2026-07-01T08:00:00Z",
    updatedAt: "2026-12-02T08:00:00Z",
  },
  {
    id: "cmp-select",
    slug: "select",
    name: "Select",
    framework: EFramework.Angular,
    description: "Single and multi select with keyboard search.",
    preview: "select",
    filePath: "components/select/select.component.ts",
    language: ECodeLanguage.Angular,
    code: SELECT,
    props: [
      {
        name: "options",
        type: "string[]",
        defaultValue: "[]",
        description: "Options shown in the list.",
      },
      {
        name: "placeholder",
        type: "string",
        defaultValue: "'Select…'",
        description: "Text shown when nothing is selected.",
      },
      {
        name: "value",
        type: "model<string | null>",
        defaultValue: "null",
        description: "Two-way bound selected option.",
      },
    ],
    version: "1.2",
    stability: "STABLE",
    authorId: "u-duc",
    copies: 196,
    createdAt: "2026-07-08T08:00:00Z",
    updatedAt: "2026-11-26T08:00:00Z",
  },
  {
    id: "cmp-form-field",
    slug: "form-field",
    name: "Form Field",
    framework: EFramework.Vue,
    description: "Label, control, description and error in one wrapper.",
    preview: "form-field",
    filePath: "components/FormField.vue",
    language: ECodeLanguage.Vue,
    code: FORM_FIELD,
    props: [
      {
        name: "label",
        type: "string",
        required: true,
        description: "Visible label for the control.",
      },
      {
        name: "description",
        type: "string",
        description: "Helper text under the control.",
      },
      {
        name: "error",
        type: "string",
        description: "Error message; replaces the description.",
      },
      {
        name: "success",
        type: "string",
        description: "Success message, e.g. after an async check.",
      },
    ],
    version: "1.0",
    stability: "STABLE",
    authorId: "u-thao",
    copies: 174,
    createdAt: "2026-07-14T08:00:00Z",
    updatedAt: "2026-11-21T08:00:00Z",
  },
  {
    id: "cmp-pagination",
    slug: "pagination",
    name: "Pagination",
    framework: EFramework.React,
    description: "Compact pager with ellipsis and page-size control.",
    preview: "pagination",
    filePath: "components/common/data-pagination.tsx",
    language: ECodeLanguage.Tsx,
    code: PAGINATION,
    props: [
      {
        name: "page",
        type: "number",
        required: true,
        description: "Current page, 1-based.",
      },
      {
        name: "totalPages",
        type: "number",
        required: true,
        description: "Total number of pages.",
      },
      {
        name: "onPageChange",
        type: "(page: number) => void",
        required: true,
        description: "Called with the next page.",
      },
      {
        name: "pageSize",
        type: "number",
        description: "Shows the rows-per-page control when set.",
      },
    ],
    version: "1.3",
    stability: "STABLE",
    authorId: "u-linh",
    copies: 233,
    createdAt: "2026-07-20T08:00:00Z",
    updatedAt: "2026-11-18T08:00:00Z",
  },
  {
    id: "cmp-badge",
    slug: "badge",
    name: "Badge",
    framework: EFramework.React,
    description: "Status and count chips in soft, solid and outline styles.",
    preview: "badge",
    filePath: "components/ui/badge.tsx",
    language: ECodeLanguage.Tsx,
    code: BADGE,
    props: [
      {
        name: "appearance",
        type: "'soft' | 'solid' | 'outline'",
        defaultValue: "'soft'",
        description: "Fill style.",
      },
      {
        name: "color",
        type: "'success' | 'warning' | 'error' | 'info' | 'neutral'",
        defaultValue: "'neutral'",
        description: "Semantic tone.",
      },
      CLASS_NAME_PROP,
    ],
    version: "1.1",
    stability: "STABLE",
    authorId: "u-minh",
    copies: 158,
    createdAt: "2026-08-01T08:00:00Z",
    updatedAt: "2026-11-14T08:00:00Z",
  },
  {
    id: "cmp-tabs",
    slug: "tabs",
    name: "Tabs",
    framework: EFramework.Vue,
    description: "Segmented tabs with keyboard navigation and v-model.",
    preview: "tabs",
    filePath: "components/Tabs.vue",
    language: ECodeLanguage.Vue,
    code: TABS,
    props: [
      {
        name: "tabs",
        type: "string[]",
        required: true,
        description: "Tab labels in order.",
      },
      {
        name: "modelValue",
        type: "string",
        required: true,
        description: "Active tab, bound with v-model.",
      },
    ],
    version: "0.7",
    stability: "BETA",
    authorId: "u-an",
    copies: 92,
    createdAt: "2026-08-12T08:00:00Z",
    updatedAt: "2026-11-10T08:00:00Z",
  },
  {
    id: "cmp-switch",
    slug: "switch",
    name: "Switch",
    framework: EFramework.Angular,
    description: "On/off toggle with signal-based two-way binding.",
    preview: "switch",
    filePath: "components/switch/switch.component.ts",
    language: ECodeLanguage.Angular,
    code: SWITCH,
    props: [
      {
        name: "checked",
        type: "model<boolean>",
        defaultValue: "false",
        description: "Two-way bound state.",
      },
    ],
    version: "1.0",
    stability: "STABLE",
    authorId: "u-duc",
    copies: 85,
    createdAt: "2026-08-20T08:00:00Z",
    updatedAt: "2026-11-05T08:00:00Z",
  },
  {
    id: "cmp-checkbox",
    slug: "checkbox",
    name: "Checkbox",
    framework: EFramework.React,
    description: "Checkbox with indeterminate state and label support.",
    preview: "checkbox",
    filePath: "components/ui/checkbox.tsx",
    language: ECodeLanguage.Tsx,
    code: CHECKBOX,
    props: [
      {
        name: "checked",
        type: "boolean",
        description: "Controlled checked state.",
      },
      {
        name: "defaultChecked",
        type: "boolean",
        defaultValue: "false",
        description: "Initial state when uncontrolled.",
      },
      {
        name: "indeterminate",
        type: "boolean",
        defaultValue: "false",
        description: "Shows a dash for partial selection.",
      },
      {
        name: "onCheckedChange",
        type: "(checked: boolean) => void",
        description: "Called when the state changes.",
      },
    ],
    version: "1.2",
    stability: "STABLE",
    authorId: "u-linh",
    copies: 121,
    createdAt: "2026-08-28T08:00:00Z",
    updatedAt: "2026-10-30T08:00:00Z",
  },
  {
    id: "cmp-avatar",
    slug: "avatar",
    name: "Avatar",
    framework: EFramework.Vue,
    description: "Initials on a color fill with accessible contrast.",
    preview: "avatar",
    filePath: "components/Avatar.vue",
    language: ECodeLanguage.Vue,
    code: AVATAR,
    props: [
      {
        name: "name",
        type: "string",
        required: true,
        description: "Full name; initials are derived from it.",
      },
      {
        name: "color",
        type: "string",
        required: true,
        description: "Background fill.",
      },
      {
        name: "size",
        type: "number",
        defaultValue: "32",
        description: "Diameter in pixels.",
      },
    ],
    version: "1.0",
    stability: "STABLE",
    authorId: "u-an",
    copies: 64,
    createdAt: "2026-09-04T08:00:00Z",
    updatedAt: "2026-10-22T08:00:00Z",
  },
  {
    id: "cmp-progress",
    slug: "progress",
    name: "Progress",
    framework: EFramework.Angular,
    description: "Determinate progress bar with ARIA value attributes.",
    preview: "progress",
    filePath: "components/progress/progress.component.ts",
    language: ECodeLanguage.Angular,
    code: PROGRESS,
    props: [
      {
        name: "value",
        type: "number",
        defaultValue: "0",
        description: "Current value.",
      },
      {
        name: "max",
        type: "number",
        defaultValue: "100",
        description: "Value that fills the bar.",
      },
    ],
    version: "0.5",
    stability: "BETA",
    authorId: "u-quang",
    copies: 41,
    createdAt: "2026-09-15T08:00:00Z",
    updatedAt: "2026-10-12T08:00:00Z",
  },
  {
    id: "cmp-tooltip",
    slug: "tooltip",
    name: "Tooltip",
    framework: EFramework.React,
    description: "Hover and focus hint that follows the trigger.",
    preview: "tooltip",
    filePath: "components/ui/tooltip.tsx",
    language: ECodeLanguage.Tsx,
    code: TOOLTIP,
    props: [
      {
        name: "content",
        type: "ReactNode",
        required: true,
        description: "Text shown in the popup.",
      },
      {
        name: "children",
        type: "ReactElement",
        required: true,
        description: "Trigger element.",
      },
      {
        name: "side",
        type: "'top' | 'bottom' | 'left' | 'right'",
        defaultValue: "'top'",
        description: "Preferred side.",
      },
    ],
    version: "1.1",
    stability: "STABLE",
    authorId: "u-minh",
    copies: 77,
    createdAt: "2026-09-22T08:00:00Z",
    updatedAt: "2026-10-04T08:00:00Z",
  },
]

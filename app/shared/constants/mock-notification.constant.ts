/** TODO(assumption): notifications come from the API once it exists. */
export type TNotificationKind = "comment" | "approved" | "collection" | "digest"

export interface INotification {
  id: string
  kind: TNotificationKind
  actorId?: string
  target?: string
  /** Second line, already human text or i18n params. */
  quote?: string
  params?: Record<string, string | number>
  /** Minutes since now; negative = yesterday. */
  minutesAgo: number
  unread: boolean
}

export const MOCK_NOTIFICATIONS: INotification[] = [
  {
    id: "n1",
    kind: "comment",
    actorId: "u-minh",
    target: "useDebounce",
    quote: "“Could we add a leading-edge option?”",
    minutesAgo: 12,
    unread: true,
  },
  {
    id: "n2",
    kind: "approved",
    actorId: "u-quang",
    target: "fetchWithRetry",
    minutesAgo: 60,
    unread: true,
  },
  {
    id: "n3",
    kind: "collection",
    actorId: "u-thao",
    target: "Form toolkit",
    params: { count: 16 },
    minutesAgo: 180,
    unread: true,
  },
  {
    id: "n4",
    kind: "digest",
    params: { added: 14, updated: 9 },
    minutesAgo: -1,
    unread: false,
  },
]

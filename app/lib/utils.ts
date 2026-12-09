import { createCn } from "cn/config"

/**
 * Design type scale from `app.css` (`--text-*`). Registered as font sizes so
 * `cn("text-caption text-muted-foreground")` keeps both classes instead of
 * treating `text-caption` as a color and dropping it.
 */
const TYPE_SCALE = [
  "display",
  "h1",
  "h2",
  "h3",
  "h4",
  "body-lg",
  "body",
  "body-sm",
  "caption",
  "overline",
  "mono",
]

export const cn = createCn({
  extend: { classGroups: { "font-size": [{ text: TYPE_SCALE }] } },
})

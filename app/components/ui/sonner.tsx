import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

import { TOAST_DURATION } from "~/lib/toast"

/**
 * Toast stack: top center, 3 s, no close button. Toasts themselves are
 * rendered by `~/lib/toast` (design system card), so sonner adds no styles.
 */
const Toaster = (props: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      position="top-center"
      duration={TOAST_DURATION}
      closeButton={false}
      visibleToasts={4}
      gap={10}
      offset={16}
      mobileOffset={12}
      className="toaster group"
      toastOptions={{ unstyled: true }}
      style={{ "--width": "360px" } as React.CSSProperties}
      {...props}
    />
  )
}

export { Toaster }

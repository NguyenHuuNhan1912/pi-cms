import { create } from "zustand"

/** Once shown, the overlay stays at least this long so fast calls don't flash. */
const MIN_VISIBLE_MS = 500

interface IGlobalLoaderState {
  /** API calls in flight; the overlay shows while it is above 0. */
  pending: number
  startLoading: () => void
  stopLoading: () => void
}

/** When the overlay last went from hidden to shown. */
let shownAt = 0

/**
 * Full-screen API loader (same idea as hrm-cms-fe), counted so two parallel
 * mutations don't hide it when the first one finishes.
 */
export const useGlobalLoaderStore = create<IGlobalLoaderState>((set) => ({
  pending: 0,
  startLoading: () =>
    set((state) => {
      if (state.pending === 0) shownAt = Date.now()
      return { pending: state.pending + 1 }
    }),
  stopLoading: () => {
    const done = () =>
      set((state) => ({ pending: Math.max(0, state.pending - 1) }))
    const wait = MIN_VISIBLE_MS - (Date.now() - shownAt)
    if (wait > 0) setTimeout(done, wait)
    else done()
  },
}))

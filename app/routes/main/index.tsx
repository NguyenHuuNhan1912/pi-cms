import { redirect } from "react-router"

import { PATHS } from "~/shared/constants/routes.constant"

export function clientLoader() {
  return redirect(PATHS.DASHBOARD)
}

export default function MainPage() {
  return null
}

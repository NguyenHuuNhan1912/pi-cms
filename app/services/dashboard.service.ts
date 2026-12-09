import { mockResponse } from "~/services/mock.helper"
import { MOCK_DASHBOARD_OVERVIEW } from "~/shared/constants/mock-dashboard.constant"
import type { IDashboardOverview } from "~/shared/models/dashboard.model"

export const DashboardService = {
  // TODO(assumption): `GET /dashboard/overview` returns stats, recent resources and activity.
  GetOverview: () => mockResponse<IDashboardOverview>(MOCK_DASHBOARD_OVERVIEW),
}

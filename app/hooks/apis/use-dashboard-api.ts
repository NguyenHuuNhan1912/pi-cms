import { useQuery } from "@tanstack/react-query"

import { DashboardService } from "~/services/dashboard.service"
import { QUERY_KEY } from "~/shared/constants/query-key.constant"

export function useDashboardOverview() {
  return useQuery({
    queryKey: [QUERY_KEY.DASHBOARD.OVERVIEW],
    queryFn: () => DashboardService.GetOverview(),
    select: (response) => response.data,
  })
}

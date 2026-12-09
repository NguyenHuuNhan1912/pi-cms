import { useQuery, useQueryClient } from "@tanstack/react-query"

import useMutationApi from "~/hooks/use-mutation-api"

import { SettingsService } from "~/services/settings.service"
import type {
  IGeneralSettings,
  IRegionalSettings,
  TNotificationSettings,
  TProfilePayload,
} from "~/shared/models/settings.model"

// Not in QUERY_KEY yet: settings are only read on this page.
const SETTINGS_QUERY_KEY = "settings"

export function useSettings() {
  return useQuery({
    queryKey: [SETTINGS_QUERY_KEY],
    queryFn: () => SettingsService.GetSettings(),
    select: (response) => response.data,
  })
}

export function useSettingsMutations() {
  const client = useQueryClient()
  const onSuccess = () =>
    client.invalidateQueries({ queryKey: [SETTINGS_QUERY_KEY] })

  return {
    updateGeneral: useMutationApi({
      mutationFn: (payload: IGeneralSettings) =>
        SettingsService.UpdateGeneral(payload),
      onSuccess,
    }),
    updateRegional: useMutationApi({
      mutationFn: (payload: IRegionalSettings) =>
        SettingsService.UpdateRegional(payload),
      onSuccess,
    }),
    updateProfile: useMutationApi({
      mutationFn: (payload: TProfilePayload) =>
        SettingsService.UpdateProfile(payload),
      onSuccess,
    }),
    updateNotifications: useMutationApi({
      mutationFn: (payload: TNotificationSettings) =>
        SettingsService.UpdateNotifications(payload),
      onSuccess,
    }),
  }
}

import { mockResponse } from "~/services/mock.helper"
import { MOCK_SETTINGS } from "~/shared/constants/mock-settings.constant"
import type {
  IGeneralSettings,
  IRegionalSettings,
  ISettings,
  TNotificationSettings,
  TProfilePayload,
} from "~/shared/models/settings.model"

// TODO(assumption): in-memory store until the settings endpoints exist.
let store: ISettings = structuredClone(MOCK_SETTINGS)

export const SettingsService = {
  GetSettings: () => mockResponse(store),
  UpdateGeneral: (payload: IGeneralSettings) => {
    store = { ...store, general: payload }
    return mockResponse(store.general, 400)
  },
  UpdateRegional: (payload: IRegionalSettings) => {
    store = { ...store, regional: payload }
    return mockResponse(store.regional, 400)
  },
  UpdateProfile: (payload: TProfilePayload) => {
    store = { ...store, profile: { ...store.profile, ...payload } }
    return mockResponse(store.profile, 400)
  },
  UpdateNotifications: (payload: TNotificationSettings) => {
    store = { ...store, notifications: payload }
    return mockResponse(store.notifications, 400)
  },
}

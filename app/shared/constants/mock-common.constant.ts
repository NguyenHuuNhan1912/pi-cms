/**
 * Shared mock data used until the PI-CMS API exists.
 * TODO(assumption): replace with API data once endpoints are available.
 */
import { EUserRole } from "~/shared/enums/common.enum"
import type { IUser } from "~/shared/models/common.model"

export const MOCK_USERS: IUser[] = [
  {
    id: "u-linh",
    name: "Nguyen Huu Nhan",
    initials: "HN",
    email: "nhan.nguyen@pi-cms.dev",
    avatarColor: "#00A76F",
    role: EUserRole.Admin,
    jobTitle: "Senior Frontend Engineer",
  },
  {
    id: "u-minh",
    name: "Minh Tran",
    initials: "MT",
    email: "minh.tran@pi-cms.dev",
    avatarColor: "#8E33FF",
    role: EUserRole.Editor,
    jobTitle: "Frontend Engineer",
  },
  {
    id: "u-thao",
    name: "Thao Nguyen",
    initials: "TN",
    email: "thao.nguyen@pi-cms.dev",
    avatarColor: "#FFAB00",
    role: EUserRole.Editor,
    jobTitle: "Frontend Engineer",
  },
  {
    id: "u-quang",
    name: "Quang Le",
    initials: "QL",
    email: "quang.le@pi-cms.dev",
    avatarColor: "#00B8D9",
    role: EUserRole.Editor,
    jobTitle: "Full-stack Engineer",
  },
  {
    id: "u-an",
    name: "An Vo",
    initials: "AV",
    email: "an.vo@pi-cms.dev",
    avatarColor: "#FF5630",
    role: EUserRole.Viewer,
    jobTitle: "QA Engineer",
  },
  {
    id: "u-duc",
    name: "Duc Hoang",
    initials: "DH",
    email: "duc.hoang@pi-cms.dev",
    avatarColor: "#007867",
    role: EUserRole.Viewer,
    jobTitle: "Frontend Engineer",
  },
]

/** The signed-in user. */
export const MOCK_CURRENT_USER = MOCK_USERS[0]

export const MOCK_WORKSPACE = {
  name: "Frontend Guild",
  initials: "FG",
  slug: "frontend-guild",
  members: 12,
}

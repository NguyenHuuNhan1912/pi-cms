import type { EUserRole } from "~/shared/enums/common.enum"

export interface IApiResponse<T> {
  data: T
  message: string
  status: number
}

export interface IApiPagination<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface IBasePagination {
  page?: number
  size?: number
}

export interface IBaseSort {
  sortBy?: string
  sortDirection?: "asc" | "desc"
}

export interface IUser {
  id: string
  name: string
  initials: string
  email: string
  /** Avatar background; text color is derived with `getAvatarTextColor`. */
  avatarColor: string
  role: EUserRole
  jobTitle: string
}

export interface IOption<T extends string = string> {
  label: string
  value: T
}

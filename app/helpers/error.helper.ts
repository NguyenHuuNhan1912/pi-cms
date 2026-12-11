import i18n from "~/lib/i18n"
import { EErrorCode } from "~/shared/enums/common.enum"

interface IRegisterMemberError {
  code?: string
  message?: string
}

const errorHelper = {
  getErrorExpect: () => {
    return [
      EErrorCode.Test,
      EErrorCode.InvalidCredentials,
      EErrorCode.EmailNotConfirmed,
      EErrorCode.UserBanned,
      EErrorCode.RateLimit,
      EErrorCode.NoRows,
      EErrorCode.UniqueViolation,
      EErrorCode.ForeignKeyViolation,
      EErrorCode.NotNullViolation,
    ]
  },
  /** `code` of a rejected API call (the camelCased error body). */
  getCode: (error: unknown): string | undefined => {
    const code = (error as { code?: unknown } | null | undefined)?.code
    return code === undefined || code === null ? undefined : String(code)
  },
  getDefaultErrorMessage(code: number = 500): string {
    const errorKeys: Record<number, string> = {
      400: "error.badRequest",
      401: "error.unauthorized",
      403: "error.forbidden",
      404: "error.notFound",
      500: "error.internalServerError",
      502: "error.badGateway",
      503: "error.serviceUnavailable",
    }
    return i18n.t(errorKeys[code] ?? "error.unknown")
  },
  getErrorMessage: (
    errorCode?: string,
    message?: string,
    data?: IRegisterMemberError[]
  ) => {
    if (errorCode === EErrorCode.RegisterMemberError) {
      return data
        ?.map((item) => item.message)
        .filter((item): item is string => Boolean(item))
        .join(", ")
    }
    return message
  },
}

export default errorHelper

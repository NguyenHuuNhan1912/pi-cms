/** Enums: `E` prefix, PascalCase members, SCREAMING_SNAKE values matching the API. */

export enum ECodeLanguage {
  TypeScript = "TYPESCRIPT",
  JavaScript = "JAVASCRIPT",
  Tsx = "TSX",
  Css = "CSS",
  Json = "JSON",
  Bash = "BASH",
  Sql = "SQL",
  Python = "PYTHON",
  Html = "HTML",
  Vue = "VUE",
  Angular = "ANGULAR",
}

export enum EResourceStatus {
  Published = "PUBLISHED",
  Draft = "DRAFT",
  InReview = "IN_REVIEW",
  Archived = "ARCHIVED",
}

export enum EVisibility {
  Public = "PUBLIC",
  Team = "TEAM",
  Private = "PRIVATE",
}

export enum EResourceType {
  Snippet = "SNIPPET",
  Component = "COMPONENT",
  Helper = "HELPER",
  Hook = "HOOK",
  ApiExample = "API_EXAMPLE",
  Type = "TYPE",
  Configuration = "CONFIGURATION",
  Tip = "TIP",
}

export enum EFramework {
  React = "REACT",
  Angular = "ANGULAR",
  Vue = "VUE",
}

export enum EUserRole {
  Admin = "ADMIN",
  Editor = "EDITOR",
  Viewer = "VIEWER",
}

export enum ELanguage {
  Vi = "vi",
  En = "en",
}

export enum ETheme {
  Light = "light",
  Dark = "dark",
  System = "system",
}

export enum ESortDirection {
  Asc = "asc",
  Desc = "desc",
}

export enum EErrorCode {
  Unauthorized = 401,
  Test = "MSG_001",
  ResetPassword = "AUTH_545",
  RegisterMemberError = "USER_566",
  // Supabase Auth `error_code`s: the login form explains these inline
  InvalidCredentials = "invalid_credentials",
  EmailNotConfirmed = "email_not_confirmed",
  UserBanned = "user_banned",
  RateLimit = "over_request_rate_limit",
}

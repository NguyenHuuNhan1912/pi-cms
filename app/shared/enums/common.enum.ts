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
  Scss = "SCSS",
  Go = "GO",
  Java = "JAVA",
  Php = "PHP",
  C = "C",
  Cpp = "CPP",
  CSharp = "CSHARP",
  Rust = "RUST",
  Kotlin = "KOTLIN",
  Swift = "SWIFT",
  Dart = "DART",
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
  // PostgREST / Postgres codes the screens explain themselves
  /** `.single()` read matched no row (missing snippet). */
  NoRows = "PGRST116",
  /** Unique constraint, e.g. a taken slug. */
  UniqueViolation = "23505",
  /** Foreign key, e.g. deleting a category that still has snippets. */
  ForeignKeyViolation = "23503",
  /** A required column got null. */
  NotNullViolation = "23502",
}

/**
 * Access level, from the Supabase user's `app_metadata.role`: `admin` may
 * create, edit and delete; anyone else is a `user` and can only read.
 */
export enum ERole {
  Admin = "admin",
  User = "user",
}

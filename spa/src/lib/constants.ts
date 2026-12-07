export const QUERY_KEYS = {
    session: ["access", "session"] as const,
    security: ["access", "security"] as const,
    usernameSuggestion: ["access", "username-suggestion"] as const,
    publicWorkspace: (slug: string) => ["access", "public", slug] as const,
};

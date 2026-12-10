export const QUERY_KEYS = {
    session: ["access", "session"] as const,
    security: ["access", "security"] as const,
    usernameSuggestion: ["access", "username-suggestion"] as const,
    publicWorkspace: (slug: string) => ["access", "public", slug] as const,
    restaurants: ["restaurants"] as const,
    restaurant: (id: string) => ["restaurants", id] as const,
};

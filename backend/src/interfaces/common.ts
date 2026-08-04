export interface PaginationQuery { page: number; limit: number; }
export interface AuthenticatedRequest extends Express.Request { user?: { uid: string; email?: string | null }; }

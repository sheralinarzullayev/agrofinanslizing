import type { Access, FieldAccess } from "payload";

type U = { role?: string } | null | undefined;
export const isAdmin = ({ req: { user } }: { req: { user: unknown } }) => (user as U)?.role === "admin";
export const loggedIn: Access = ({ req: { user } }) => Boolean(user);
export const adminOnly: Access = ({ req: { user } }) => (user as U)?.role === "admin";
export const adminField: FieldAccess = ({ req: { user } }) => (user as U)?.role === "admin";

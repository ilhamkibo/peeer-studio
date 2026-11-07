export type AdminJwtPayload = {
  sub: string;
  email: string;
};

export type AuthenticatedAdmin = {
  id: string;
  email: string;
  displayName: string;
};

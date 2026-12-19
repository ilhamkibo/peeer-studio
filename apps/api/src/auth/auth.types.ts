export type AdminJwtPayload = {
  sub: string;
  email: string;
  type: 'access';
};

export type AuthenticatedAdmin = {
  id: string;
  email: string;
  displayName: string;
};

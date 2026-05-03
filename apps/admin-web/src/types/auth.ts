export type AdminRole = 'super_admin' | 'operator';

export type AdminLoginRequest = {
  username: string;
  password: string;
};

export type AdminLoginResponse = {
  accessToken: string;
  role: AdminRole;
  username: string;
};

export type ApiEnvelope<T> = {
  code: number;
  message: string;
  data: T;
  requestId: string;
};

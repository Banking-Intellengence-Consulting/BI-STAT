export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  enabled: boolean;
  createdTimestamp: number;
  credentials: Credential[];
}

export interface Credential {
  type: string;
  value: string;
  temporary: boolean;
}

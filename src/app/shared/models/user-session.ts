export interface UserSession {
  id: string;
  ipAddress: string;
  start: number;
  lastAccess: number;
  clients: { [key: string]: string };
}

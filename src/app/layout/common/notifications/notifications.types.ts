export interface Notification {
    id: string;
    creationTime: Date;
    expirationTime: Date;
    tableName: string;
    message: string;
    read: boolean;
    
}

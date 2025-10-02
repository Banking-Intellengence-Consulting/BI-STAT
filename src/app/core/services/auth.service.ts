import { Injectable } from '@angular/core';

export interface User {
    email: string;
    // Add other user properties as needed
}

@Injectable({
    providedIn: 'root',
})
export class AuthService {
    private currentUser: User | null = null;

    constructor() {
        // Initialize current user from localStorage or session
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
            this.currentUser = JSON.parse(storedUser);
        }
    }

    getCurrentUser(): User | null {
        return this.currentUser;
    }

    setCurrentUser(user: User): void {
        this.currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
    }

    logout(): void {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
    }
}

import { Component, OnInit } from '@angular/core';
import { NotificationService } from '@services/notification.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { LogService } from '@services/log.service';
import { KeycloakProfile } from 'keycloak-js';
import { KeycloakService } from '@services/keycloak.service';
@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.css'],
})
export class NotificationsComponent implements OnInit {
  notifications: any[] = [];
  searchText: string = '';
  currentPage: number = 1;
  itemsPerPage: number = 4;
  totalNotifications: number = 0;
  displayedNotifications: any[] = [];
  userProfile: KeycloakProfile | null = null;
  userSession: any;
  

  constructor(
    private notificationService: NotificationService,
    private logService: LogService,
    private keycloakService: KeycloakService
  ) {}

  ngOnInit() {
    this.fetchNotifications();
    this.loadUserProfile();
  }

  fetchNotifications(): void {
    this.notificationService.getAllNotifications().subscribe(
      data => {
        this.notifications = data;
        this.totalNotifications = this.notifications.length;
        this.currentPage = 1;
        this.updateDisplayedNotifications();
      },
      error => {
        console.error('Error fetching notifications:', error);
        if (error.status === 0) {
          this.logService.logAction(
            this.userProfile?.id!,
            `${this.userProfile?.email}`,
            this.userSession?.id!,
            this.userSession?.ipAddress!,
            this.userSession?.start!,
            this.userSession?.lastAccess!,
            this.calculateTimeActive(this.userSession?.start),
            'Network error',
            `Failed to fetch notifications due to network error: ${error.message}`,
            'network'
          );
        } else {
          this.logService.logAction(
            this.userProfile?.id!,
            `${this.userProfile?.email}`,
            this.userSession?.id!,
            this.userSession?.ipAddress!,
            this.userSession?.start!,
            this.userSession?.lastAccess!,
            this.calculateTimeActive(this.userSession?.start),
            'Error',
            `Failed to fetch notifications: ${error.error?.error_description || error.message}`,
            'error'
          );
        }
      }
    );
  }

  getFilteredNotifications() {
    let filtered = this.notifications;
    if (this.searchText) {
      filtered = this.notifications.filter(notification =>
        notification.message
          .toLowerCase()
          .includes(this.searchText.toLowerCase())
      );
    }
    return filtered;
  }

  updateDisplayedNotifications(): void {
    const filtered = this.getFilteredNotifications();
    this.totalNotifications = filtered.length;
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.displayedNotifications = filtered.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.getTotalPages()) {
      this.currentPage = page;
      this.updateDisplayedNotifications();
    }
  }

  getTotalPages(): number {
    return Math.ceil(this.totalNotifications / this.itemsPerPage);
  }
  calculateTimeActive(start: number): string {
    if (!start) return 'N/A'; // Handle cases where start time is not available

    const now = Date.now();
    const duration = now - start;
    const seconds = Math.floor((duration / 1000) % 60);
    const minutes = Math.floor((duration / (1000 * 60)) % 60);
    const hours = Math.floor((duration / (1000 * 60 * 60)) % 24);

    return `${hours}h ${minutes}m ${seconds}s`;
  }
  async loadUserProfile(): Promise<void> {
    try {
      this.userProfile = await this.keycloakService.loadUserProfile();
    } catch (error) {
      console.error('Failed to load user profile:', error);
      this.notificationService.showError(
        'Failed to load user profile. Please try again later.'
      );
    }
  }

}
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NotificationService } from '../../services/notification.service';
@Component({
    selector: 'app-notification',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './notification.component.html',
    styleUrl: './notification.component.css',
})
export class NotificationComponent implements OnInit {
    notifications: any[] = [];

    constructor(private notificationService: NotificationService) {}

    ngOnInit(): void {
        this.loadNotifications();
        this.deleteExpiredNotifications();
    }

    loadNotifications(): void {
        console.log('loadNotifications');
        this.notificationService.getAllNotifications().subscribe(
            (data) => {
                console.log(data);
                this.notifications = data
                    .sort(
                        (a, b) =>
                            new Date(b.creationTime).getTime() -
                            new Date(a.creationTime).getTime()
                    )
                    .slice(0, 3);
            },
            (error) => {
                console.error('Error fetching notifications:', error);
            }
        );
    }

    deleteExpiredNotifications() {
        this.notificationService.deleteExpiredNotifications();
    }
}

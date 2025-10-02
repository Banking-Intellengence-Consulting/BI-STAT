import { AsyncPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, ViewEncapsulation } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LogService } from 'app/shared/services/log.service';
import { DateTime } from 'luxon';
import { Observable, map } from 'rxjs';
import { UserActivity } from './user-activities.types';

@Component({
    selector: 'user-activities',
    templateUrl: './user-activities.component.html',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true,
    imports: [MatIconModule, RouterLink, AsyncPipe, TitleCasePipe, DatePipe],
})
export class UserActivitiesComponent implements OnInit {
    activities$: Observable<UserActivity[]>;
    userId: string;
    username: string = '';

    /**
     * Constructor
     */
    constructor(
        private _logService: LogService,
        private _route: ActivatedRoute
    ) {}

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    /**
     * On init
     */
    ngOnInit(): void {
        // Get the user ID from the route parameters
        this._route.params.subscribe((params) => {
            this.userId = params['id'];
            if (this.userId) {
                // Transform logs into activities
                this.activities$ = this._logService.getLogs().pipe(
                    map((logs) => {
                        // Filter logs for this user
                        const userLogs = logs.filter((log) => {
                            console.log('log', log);
                            return log.userId === this.userId;
                        });
                        // Transform logs into activities
                        return userLogs.map((log) => this.transformLogToActivity(log));
                    })
                );
            }
        });
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Transform a log entry into an activity
     */
    private transformLogToActivity(log: any): UserActivity {
        // Determine icon based on action
        let icon = 'heroicons_solid:information-circle';
        if (log.action.toLowerCase().includes('login')) {
            icon = 'heroicons_solid:key';
        } else if (log.action.toLowerCase().includes('logout')) {
            icon = 'heroicons_solid:arrow-right-on-rectangle';
        } else if (log.action.toLowerCase().includes('create')) {
            icon = 'heroicons_solid:plus-circle';
        } else if (log.action.toLowerCase().includes('update')) {
            icon = 'heroicons_solid:pencil-square';
        } else if (log.action.toLowerCase().includes('delete')) {
            icon = 'heroicons_solid:trash';
        }

        // Format the description
        const description = `<strong>${log.username}</strong> ${log.action.toLowerCase()} ${log.details || ''}`;

        return {
            id: log.id || DateTime.now().toMillis().toString(),
            icon,
            description,
            date: log.timestamp,
            extraContent: log.categoryName
                ? `<div class="text-sm text-gray-500">Category: ${log.categoryName}</div>`
                : undefined,
            linkedContent: log.details,
            link: '#',
            useRouter: false,
        };
    }

    /**
     * Returns whether the given dates are different days
     *
     * @param current
     * @param compare
     */
    isSameDay(current: string, compare: string): boolean {
        return DateTime.fromISO(current).hasSame(DateTime.fromISO(compare), 'day');
    }

    /**
     * Get the relative format of the given date
     *
     * @param date
     */
    getRelativeFormat(date: string): string {
        return DateTime.fromISO(date).toRelativeCalendar();
    }

    /**
     * Track by function for ngFor loops
     *
     * @param index
     * @param item
     */
    trackByFn(index: number, item: any): any {
        return item.id || index;
    }
}

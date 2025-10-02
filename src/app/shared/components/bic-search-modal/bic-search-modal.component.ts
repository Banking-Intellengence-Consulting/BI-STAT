import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, EventEmitter, Output, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BicService } from 'app/shared/services/bic.service';
import { BehaviorSubject, debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
    selector: 'app-bic-search-modal',
    standalone: true,
    imports: [
        MatDialogModule,
        MatFormFieldModule,
        MatListModule,
        CommonModule,
        FormsModule,
        MatIconModule,
        MatSelectModule,
        MatButtonModule,
        MatInputModule,
        MatProgressSpinnerModule,
        MatTooltipModule,
    ],
    templateUrl: './bic-search-modal.component.html',
    styleUrls: ['./bic-search-modal.component.css'],
})
export class BicSearchModalComponent {
    @ViewChild('bicList') bicList: ElementRef;
    @Output() bicSelected: EventEmitter<any> = new EventEmitter();

    countryCodeQuery = '';
    bicQuery = '';
    institutionCityQuery = '';
    selectedSearchMethod = 'bic'; // Default to BIC search

    bics: any[] = [];
    filteredBics: any[] = [];
    displayedBics: any[] = [];

    pageSize = 20;
    currentPage = 0;
    isLoading = true;
    isLoadingMore = false;
    hasMoreResults = true;

    private searchSubject = new BehaviorSubject<string>('');

    constructor(
        private http: HttpClient,
        public dialogRef: MatDialogRef<BicSearchModalComponent>,
        private bicService: BicService
    ) {
        this.loadInitialBics();
        this.setupSearchSubscription();
    }

    private setupSearchSubscription(): void {
        this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe(() => {
            this.onSearchClick();
        });
    }

    getSearchPlaceholder(): string {
        switch (this.selectedSearchMethod) {
            case 'countryCode':
                return 'Enter country code (e.g., US, %GB%, %E%)';
            case 'bic':
                return 'Enter BIC code (use % for wildcards, e.g., %DEU%, DEUT%)';
            case 'institutionCity':
                return 'Enter name or city (use % for wildcards)';
            default:
                return 'Search';
        }
    }

    getSearchIcon(): string {
        switch (this.selectedSearchMethod) {
            case 'countryCode':
                return 'public';
            case 'bic':
                return 'search';
            case 'institutionCity':
                return 'business';
            default:
                return 'search';
        }
    }

    private loadInitialBics(): void {
        this.isLoading = true;
        this.bicService.getBicList().subscribe({
            next: (data) => {
                this.bics = data.map((bic: any) => ({
                    ...bic,
                    institutionName: bic.institutionName ?? '',
                    city: bic.city ?? '',
                    country: bic.country ?? '',
                    address: bic.address ?? '',
                    searchText: `${bic.bic} ${bic.institutionName} ${bic.city} ${bic.country}`.toLowerCase(),
                }));
                this.filteredBics = [...this.bics];
                this.loadNextBatch();
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Error loading BICs:', err);
                this.isLoading = false;
            },
        });
    }

    onSearchMethodChange(): void {
        this.countryCodeQuery = '';
        this.bicQuery = '';
        this.institutionCityQuery = '';
        this.resetSearch();
    }

    onSearchClick(): void {
        this.resetSearch();
        this.filterBics();
    }

    private resetSearch(): void {
        this.currentPage = 0;
        this.displayedBics = [];
        this.hasMoreResults = true;
    }

    private filterBics(): void {
        this.isLoading = true;
        let query = '';
        let searchField = '';

        switch (this.selectedSearchMethod) {
            case 'countryCode':
                query = this.countryCodeQuery.toUpperCase();
                searchField = 'country';
                break;
            case 'bic':
                query = this.bicQuery.toUpperCase();
                searchField = 'bic';
                break;
            case 'institutionCity':
                query = this.institutionCityQuery.toLowerCase();
                searchField = 'both';
                break;
        }

        this.filteredBics = this.bics.filter((bic) => {
            if (!query) return true;
            if (query === '%') return true; // Select all if query is just %

            if (searchField === 'both') {
                return this.matchesPattern(bic.searchText.toLowerCase(), query.toLowerCase());
            }
            if (searchField === 'country') {
                return this.matchesPattern(bic.bic.slice(4, 6), query);
            }
            return this.matchesPattern(bic[searchField].toUpperCase(), query);
        });

        this.loadNextBatch();
        this.isLoading = false;
    }

    private matchesPattern(text: string, pattern: string): boolean {
        if (!pattern.includes('%')) {
            return text.includes(pattern);
        }

        // Convert SQL-like pattern to regex
        const regexPattern = pattern
            .split('%')
            .map((part) => this.escapeRegExp(part))
            .join('.*');

        const regex = new RegExp(`^${regexPattern}$`);
        return regex.test(text);
    }

    private escapeRegExp(string: string): string {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    loadNextBatch(): void {
        if (!this.hasMoreResults || this.isLoadingMore) return;

        this.isLoadingMore = true;
        const start = this.currentPage * this.pageSize;
        const end = start + this.pageSize;

        const newBics = this.filteredBics.slice(start, end);
        if (newBics.length > 0) {
            this.displayedBics = [...this.displayedBics, ...newBics];
            this.currentPage++;
            this.hasMoreResults = end < this.filteredBics.length;
        } else {
            this.hasMoreResults = false;
        }

        this.isLoadingMore = false;
    }

    onScroll(event: any): void {
        const element = event.target;
        const nearBottom = element.scrollHeight - element.scrollTop <= element.clientHeight * 1.5;

        if (nearBottom && !this.isLoadingMore && this.hasMoreResults) {
            this.loadNextBatch();
        }
    }

    selectBic(bic: any): void {
        this.bicSelected.emit(bic);
        this.dialogRef.close();
    }
}

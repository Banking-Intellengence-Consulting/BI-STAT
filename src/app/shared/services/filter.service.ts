import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { MessageFilter } from '../models/MessageFilter.model';
import { FilterMessageDTO } from '../models/SwiftMessageCount.model';

export interface FilterState extends Omit<FilterMessageDTO, 'dateStart' | 'dateEnd'> {
  searchTerm?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
  sortBy?: {
    column: string;
    direction: 'asc' | 'desc';
  };
}

@Injectable({
  providedIn: 'root'
})
export class FilterService {
  private filterState = new BehaviorSubject<FilterState>({
    dateRange: {
      start: new Date(),
      end: new Date()
    },
    sortBy: {
      column: 'date',
      direction: 'desc'
    }
  });

  private initialState: FilterState;

  constructor() {
    // Initialize with default values
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(today.getDate() - 30);

    this.initialState = {
      dateRange: {
        start: thirtyDaysAgo,
        end: today
      },
      sortBy: {
        column: 'date',
        direction: 'desc'
      }
    };

    this.filterState.next(this.initialState);
  }

  // Get current filter state
  getFilterState(): Observable<FilterState> {
    return this.filterState.asObservable();
  }

  getCurrentFilterState(): FilterState {
    return this.filterState.value;
  }

  // Update filter state
  updateFilter(newState: Partial<FilterState>): void {
    this.filterState.next({
      ...this.filterState.value,
      ...newState
    });
  }

  // Reset filters to initial state
  resetFilters(): void {
    this.filterState.next(this.initialState);
  }

  // Apply specific filter criteria
  applyFilter(criteria: Partial<FilterState>): void {
    const currentState = this.filterState.value;
    const newState = {
      ...currentState,
      ...criteria
    };
    this.filterState.next(newState);
  }

  // Clear specific filter
  clearFilter(filterKey: keyof FilterState): void {
    const currentState = { ...this.filterState.value };
    delete currentState[filterKey];
    this.filterState.next(currentState);
  }
} 
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { TripDataService } from '../services/trip-data.service';
import { TripCardComponent } from '../trip-card/trip-card.component';
import { Trip } from '../models/trip';

@Component({
  selector: 'app-trip-listing', standalone: true,
  imports: [CommonModule, RouterLink, TripCardComponent],
  templateUrl: './trip-listing.component.html', styleUrl: './trip-listing.component.css'
})
export class TripListingComponent implements OnInit {
  private readonly service = inject(TripDataService);
  private readonly route = inject(ActivatedRoute);
  trips: Trip[] = [];
  loading = true;
  deleting = false;
  error = '';
  message = '';
  pendingDelete: Trip | null = null;

  ngOnInit() {
    const saved = this.route.snapshot.queryParamMap.get('saved');
    const name = this.route.snapshot.queryParamMap.get('name');
    if (saved && name) this.message = name + (saved === 'added' ? ' was added.' : ' was updated.');
    this.load();
  }

  load() {
    this.loading = true;
    this.error = '';
    this.service.getTrips().subscribe({
      next: trips => { this.trips = trips; this.loading = false; },
      error: () => { this.error = 'Unable to load trips. Check the API connection and try again.'; this.loading = false; }
    });
  }

  deleteTrip() {
    if (!this.pendingDelete || this.deleting) return;
    const trip = this.pendingDelete;
    this.deleting = true;
    this.service.deleteTrip(trip.code).subscribe({
      next: () => {
        this.trips = this.trips.filter(item => item.code !== trip.code);
        this.pendingDelete = null;
        this.deleting = false;
        this.message = trip.name + ' was deleted.';
      },
      error: (error: HttpErrorResponse) => {
        this.error = error.error?.message || 'Unable to delete the trip. Please try again.';
        this.deleting = false;
      }
    });
  }
}

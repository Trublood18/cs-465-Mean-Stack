import { Routes } from '@angular/router';
import { TripListingComponent } from './trip-listing/trip-listing.component';
import { TripFormComponent } from './trip-form/trip-form.component';

export const routes: Routes = [
  { path: '', component: TripListingComponent },
  { path: 'add-trip', component: TripFormComponent },
  { path: 'edit-trip/:tripCode', component: TripFormComponent },
  { path: '**', redirectTo: '' }
];

import { Routes } from '@angular/router';
import { TripListingComponent } from './trip-listing/trip-listing.component';
import { TripFormComponent } from './trip-form/trip-form.component';
import { LoginComponent } from './login/login.component';
import { authGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', component: TripListingComponent, canActivate: [authGuard] },
  { path: 'add-trip', component: TripFormComponent, canActivate: [authGuard] },
  { path: 'edit-trip/:tripCode', component: TripFormComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];

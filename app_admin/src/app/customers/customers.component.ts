import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
interface Customer { _id: string; name: string; email: string; }
interface Reservation {
  _id: string; confirmation: string; customer: Customer | null; partySize: number;
  trip: { name: string; start: string; location: string }; totalCents: number; status: string;
}
@Component({ selector: 'app-customers', standalone: true, imports: [CommonModule, FormsModule], templateUrl: './customers.component.html' })
export class CustomersComponent implements OnInit {
  private readonly http = inject(HttpClient);
  customers: Customer[] = [];
  bookings: Reservation[] = [];
  draft: Customer | null = null;
  pendingBooking = '';
  busy = false;
  error = '';
  message = '';
  ngOnInit() { this.load(); }
  load() {
    this.http.get<Customer[]>('/api/admin/customers').subscribe({ next: data => this.customers = data, error: error => this.failed(error) });
    this.http.get<Reservation[]>('/api/admin/bookings').subscribe({ next: data => this.bookings = data, error: error => this.failed(error) });
  }
  edit(customer: Customer) { this.draft = { ...customer }; this.error = ''; this.message = ''; }
  save() {
    if (!this.draft || this.busy) return;
    this.busy = true;this.error = '';
    this.http.put<Customer>('/api/admin/customers/' + this.draft._id, { name: this.draft.name, email: this.draft.email }).subscribe({
      next: () => { this.busy = false;this.draft = null;this.message = 'Customer details updated.';this.load(); },
      error: error => this.failed(error)
    });
  }
  cancel(id: string) {
    if (this.busy) return;
    this.busy = true;this.error = '';
    this.http.put('/api/admin/bookings/' + id + '/cancel', {}).subscribe({
      next: () => { this.busy = false;this.pendingBooking = '';this.message = 'Reservation cancelled. The saved itinerary is retained.';this.load(); },
      error: error => this.failed(error)
    });
  }
  private failed(error: HttpErrorResponse) { this.busy = false;this.error = error.error?.message || 'Unable to load or save customer data.'; }
}

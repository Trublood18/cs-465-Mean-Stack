import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { TripDataService } from '../services/trip-data.service';

@Component({
  selector: 'app-trip-form', standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './trip-form.component.html', styleUrl: './trip-form.component.css'
})
export class TripFormComponent implements OnInit {
  private readonly service = inject(TripDataService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly builder = inject(FormBuilder);
  code = this.route.snapshot.paramMap.get('tripCode');
  loading = false;
  saving = false;
  error = '';
  readonly form = this.builder.nonNullable.group({
    code: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9_-]{1,64}$/)]],
    name: ['', [Validators.required, Validators.pattern(/\S/)]],
    length: ['', [Validators.required, Validators.pattern(/\S/)]],
    start: ['', [Validators.required, Validators.pattern(/^\d{4}-\d{2}-\d{2}$/)]],
    resort: ['', [Validators.required, Validators.pattern(/\S/)]],
    perPerson: ['', [Validators.required, Validators.pattern(/^\d+(\.\d{1,2})?$/)]],
    image: ['reef1.jpg', Validators.required],
    description: ['', [Validators.required, Validators.pattern(/\S/)]]
  });

  ngOnInit() {
    if (!this.code) return;
    this.loading = true;
    this.service.getTrip(this.code).subscribe({
      next: trip => {
        this.form.patchValue({ ...trip, start: trip.start.slice(0, 10) });
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.error = error.error?.message || 'Unable to load this trip.';
        this.loading = false;
        this.form.disable();
      }
    });
  }

  save() {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.form.disabled || this.saving) return;
    this.error = '';
    this.saving = true;
    const trip = this.form.getRawValue();
    trip.start += 'T00:00:00.000Z';
    const request = this.code ? this.service.updateTrip(this.code, trip) : this.service.addTrip(trip);
    request.subscribe({
      next: saved => this.router.navigate(['/'], {
        queryParams: { saved: this.code ? 'updated' : 'added', name: saved.name }
      }),
      error: (error: HttpErrorResponse) => {
        this.error = error.error?.message || 'Unable to save this trip. Please try again.';
        this.saving = false;
      }
    });
  }
}

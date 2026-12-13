import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Trip } from '../models/trip';

@Component({
  selector: 'app-trip-card', standalone: true, imports: [CommonModule, RouterLink],
  templateUrl: './trip-card.component.html', styleUrl: './trip-card.component.css'
})
export class TripCardComponent {
  @Input({ required: true }) trip!: Trip;
  @Input() busy = false;
  @Output() remove = new EventEmitter<Trip>();
}

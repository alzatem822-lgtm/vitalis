import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../../application/catalog.service';
import { AboutPanelComponent } from '../../components/about-panel.component';
import { ClinicMapComponent } from '../../components/clinic-map.component';
import { DoctorCardComponent } from '../../components/doctor-card.component';
import { IconComponent } from '../../components/icon.component';
import { SpecialtyCardComponent } from '../../components/specialty-card.component';

@Component({
  imports: [
    RouterLink,
    IconComponent,
    SpecialtyCardComponent,
    DoctorCardComponent,
    AboutPanelComponent,
    ClinicMapComponent,
  ],
  templateUrl: './home.component.html',
})
export class HomeComponent {
  private readonly catalog = inject(CatalogService);
  readonly specialties = this.catalog.getSpecialties();
  readonly doctors = this.catalog.getDoctors().slice(0, 3);
  readonly selectedSlide = signal(0);
  readonly slides = [
    {
      label: 'Care close to home',
      first: 'Expert care.',
      second: 'Closer to you.',
      description:
        'Find the right specialist and book your appointment in minutes. Choose a clinic and a time that work for you.',
      action: 'Book an appointment',
      path: '/appointments/new',
      image: 'images/hero.jpg',
      alt: 'A doctor in a white coat looking at a tablet',
    },
    {
      label: 'Our medical team',
      first: 'Meet the people',
      second: 'behind your care.',
      description: 'Explore our doctors by specialty and find the right fit for your next visit.',
      action: 'Explore our doctors',
      path: '/doctors',
      image: 'images/team.jpg',
      alt: 'Doctors and nurses at a clinic',
    },
    {
      label: 'Care in Bogotá',
      first: 'Find a clinic',
      second: 'near you.',
      description:
        'Explore our three Bogotá locations or use your location to find the closest one.',
      action: 'Explore our clinics',
      path: '/contact',
      image: 'images/bogota-map.png',
      alt: 'Map of northern and central Bogotá',
    },
  ];
  readonly slide = computed(() => this.slides[this.selectedSlide()]);
}

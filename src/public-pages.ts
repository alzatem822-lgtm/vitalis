import { Component, computed, inject, input, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { clinics, Doctor, doctors, specialties, Specialty } from './catalog';
import { ClinicLocation, ClinicLocationResult, Cookies, DemoStore } from './store';

@Component({
  selector: 'vitalis-specialties',
  imports: [RouterLink],
  templateUrl: './specialty-cards.html',
})
export class SpecialtyCards {
  readonly specialties = specialties;
}

@Component({
  selector: 'vitalis-doctors',
  imports: [RouterLink],
  templateUrl: './doctor-cards.html',
})
export class DoctorCards {
  readonly list = input.required<Doctor[]>();
  readonly store = inject(DemoStore);
  readonly favorites = signal(this.store.favorites());

  toggle(id: string) {
    this.store.toggleFavorite(id);
    this.favorites.set(this.store.favorites());
  }
}

@Component({ selector: 'vitalis-about', templateUrl: './about-panel.html' })
export class AboutPanel {}

@Component({
  imports: [RouterLink, SpecialtyCards, DoctorCards, AboutPanel],
  templateUrl: './home.html',
})
export class HomePage {
  readonly doctors = doctors.slice(0, 3);
  readonly slides = [
    { title: 'Expert care.', accent: 'Closer to you.', label: 'Care close to home', image: 'hero.jpg',
      alt: 'Doctor looking down at a tablet', route: '/appointments/new', action: 'Book an appointment',
      description: 'Find the right specialist and book your appointment in minutes. Choose a clinic and a time that work for you.' },
    { title: 'Meet the people', accent: 'behind your care.', label: 'Our medical team', image: 'team.jpg',
      alt: 'Members of the medical team', route: '/doctors', action: 'Explore our doctors',
      description: 'Explore our doctors by specialty and find the right fit for your next visit.' },
    { title: 'Find a clinic', accent: 'near you.', label: 'Care in Bogotá', image: 'bogota-map.png',
      alt: 'Illustrative map of clinic locations in Bogotá', route: '/contact', action: 'Explore our clinics',
      description: 'Explore our three Bogotá locations or use your location to find the closest one.' },
  ];
  readonly selected = signal(0);
  readonly slide = computed(() => this.slides[this.selected()]);
}

@Component({
  imports: [SpecialtyCards],
  template: `<section class="wrap section">
    <header class="section-title"><h1>Specialties</h1><p>Find the right care for your next visit.</p></header>
    <vitalis-specialties />
  </section>`,
})
export class SpecialtiesPage {}

@Component({
  imports: [AboutPanel, RouterLink],
  template: `<section class="wrap section">
    <header class="section-title"><h1>About us</h1></header>
    <vitalis-about />
    <div class="center"><a class="button" routerLink="/doctors">Meet our doctors</a></div>
  </section>`,
})
export class AboutPage {}

@Component({ imports: [DoctorCards], templateUrl: './doctors.html' })
export class DoctorsPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly specialties: Specialty[] = specialties;
  readonly filter = signal('');
  readonly filtered = computed(() => doctors.filter(doctor => !this.filter() || doctor.specialtyId === this.filter()));

  constructor() {
    this.route.queryParamMap.subscribe(params => {
      const id = params.get('specialtyId');
      this.filter.set(specialties.find(specialty => specialty.id === id)?.id ?? '');
    });
  }

  changeFilter(id: string) {
    void this.router.navigate([], { relativeTo: this.route, queryParams: { specialtyId: id || null } });
  }
}

// Fit geographic coordinates to the three clinic pins in the existing illustration.
function mapPoint(latitude: number, longitude: number) {
  const north = latitude - 4.6765;
  const east = longitude - (-74.0525);
  return {
    x: 53.85 + east * 377.62 + north * 181.95,
    y: 45.38 - east * 890.17 - north * 26.38,
  };
}

@Component({ imports: [RouterLink], templateUrl: './contact.html' })
export class ContactPage {
  readonly cookies = inject(Cookies);
  private readonly location = inject(ClinicLocation);
  readonly clinics = clinics;
  readonly selected = computed(() => clinics.find(clinic => clinic.id === this.cookies.clinic()));
  private readonly result = signal<ClinicLocationResult | null>(null);
  readonly nearest = computed(() => {
    const result = this.result();
    return result?.clinicId === this.selected()?.id ? result : null;
  });
  readonly clinicMarker = computed(() => {
    const clinic = this.selected();
    return clinic ? mapPoint(clinic.latitude, clinic.longitude) : null;
  });
  readonly userMarker = computed(() => {
    const result = this.nearest();
    if (!result) return null;
    const point = mapPoint(result.latitude, result.longitude);
    return point.x >= 2 && point.x <= 98 && point.y >= 2 && point.y <= 98 ? point : null;
  });
  readonly busy = signal(false);
  readonly message = signal('');

  select(id: string) {
    this.cookies.rememberClinic(id);
    this.result.set(null);
    this.message.set('');
  }

  async findNearest() {
    this.busy.set(true);
    this.result.set(null);
    this.message.set('');
    try {
      const result = await this.location.nearest();
      this.select(result.clinicId);
      this.result.set(result);
    } catch (error) {
      this.message.set((error as Error).message);
    } finally {
      this.busy.set(false);
    }
  }
}

@Component({
  imports: [RouterLink],
  template: `<section class="wrap section center">
    <h1>Page not found</h1><p>That Vitalis page may have moved.</p><a class="button" routerLink="/home">Back to home</a>
  </section>`,
})
export class NotFoundPage {}

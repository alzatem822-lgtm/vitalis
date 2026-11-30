import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../core/catalog.service';
import { CookieService } from '../../core/cookie.service';
import { distanceKm, GeolocationService } from '../../core/geolocation.service';
import { Clinic } from '../../core/models';
import { ClinicMap } from '../../shared/clinic-map';
import { Icon } from '../../shared/icon';

@Component({
  imports: [RouterLink, ClinicMap, Icon],
  template: `
    <section class="page-intro">
      <div class="container">
        <p class="eyebrow">Visit us</p>
        <h1>Find a Vitalis clinic</h1>
        <p>Choose one of our three demonstration locations in Bogotá.</p>
      </div>
    </section>
    <section class="section container">
      <div class="visit-grid">
        <div class="panel location-panel">
          <h2>Your nearest clinic</h2>
          <p>
            Use your current location to see which clinic is closest, or choose a location yourself.
          </p>
          <button class="button" type="button" (click)="locate()" [disabled]="busy()">
            <v-icon name="locate" /> {{ busy() ? 'Finding your clinic…' : 'Find nearest clinic' }}
          </button>
          <p class="notice" role="status" [hidden]="!status()">{{ status() }}</p>
          @if (remembered(); as clinic) {
            <p class="notice">
              Remembered clinic: <strong>{{ clinic.name }}</strong>.
            </p>
          }
        </div>
        <v-clinic-map [clinic]="selected()" />
      </div>
      <div class="grid-three clinic-list" aria-label="Available clinics">
        @for (clinic of clinics; track clinic.id) {
          <article class="panel clinic-card" [class.is-selected]="selected()?.id === clinic.id">
            <span class="specialty-icon"><v-icon name="pin" /></span>
            <h3>{{ clinic.name }}</h3>
            <p>{{ clinic.address }}</p>
            <div class="actions">
              <button
                type="button"
                class="button button-outline"
                (click)="choose(clinic)"
                [attr.aria-pressed]="selected()?.id === clinic.id"
              >
                Select clinic
              </button>
              <a
                class="text-link"
                routerLink="/appointments/new"
                [queryParams]="{ clinicId: clinic.id }"
                >Book a visit</a
              >
            </div>
          </article>
        }
      </div>
    </section>
  `,
})
export class Contact {
  private readonly catalog = inject(CatalogService);
  private readonly location = inject(GeolocationService);
  private readonly cookies = inject(CookieService);
  private readonly manual = signal<Clinic | undefined>(undefined);
  readonly clinics = this.catalog.getClinics();
  readonly remembered = computed(() => this.catalog.clinic(this.cookies.clinic() ?? ''));
  readonly selected = computed(() => this.manual() ?? this.remembered());
  readonly status = signal('');
  readonly busy = signal(false);
  private locationRequest = 0;

  choose(clinic: Clinic): void {
    this.locationRequest++;
    this.busy.set(false);
    this.manual.set(clinic);
    this.cookies.rememberClinic(clinic.id);
    this.status.set(`${clinic.name} selected.`);
  }

  async locate(): Promise<void> {
    const request = ++this.locationRequest;
    this.busy.set(true);
    this.status.set('');
    try {
      const position = await this.location.getPosition();
      if (request !== this.locationRequest) return;
      const clinic = this.location.findNearestClinic(position, this.clinics);
      this.manual.set(clinic);
      this.status.set(
        `${clinic.name} is about ${distanceKm(position, clinic).toFixed(1)} km away in a straight line.`,
      );
    } catch (error) {
      if (request === this.locationRequest)
        this.status.set(error instanceof Error ? error.message : 'Location is unavailable.');
    } finally {
      if (request === this.locationRequest) this.busy.set(false);
    }
  }
}

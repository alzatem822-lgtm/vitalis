import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../../application/catalog.service';
import { CookieService } from '../../../application/cookie.service';
import { GeolocationService } from '../../../application/geolocation.service';
import { distanceKm } from '../../../domain/location-rules';
import { Clinic } from '../../../domain/models';
import { ClinicMapComponent } from '../../components/clinic-map.component';
import { IconComponent } from '../../components/icon.component';

@Component({
  imports: [RouterLink, ClinicMapComponent, IconComponent],
  templateUrl: './contact.component.html',
})
export class ContactComponent {
  private readonly catalog = inject(CatalogService);
  private readonly location = inject(GeolocationService);
  private readonly cookies = inject(CookieService);
  private readonly manual = signal<Clinic | undefined>(undefined);
  readonly clinics = this.catalog.getClinics();
  readonly remembered = computed(() => this.catalog.clinic(this.cookies.clinic() ?? ''));
  readonly selected = computed(() => this.manual() ?? this.remembered());
  readonly status = signal('');
  readonly busy = signal(false);
  // Ignore late location results after the patient chooses a clinic manually.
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

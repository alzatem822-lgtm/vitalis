import { afterNextRender, Component, computed, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { divIcon, latLng, latLngBounds, map, Map as LeafletMap, marker, Marker, tileLayer } from 'leaflet';
import { RouterLink } from '@angular/router';
import { clinics } from '../shared/catalog';
import { ClinicLocation, Cookies } from '../shared/store';

const clinicBounds = latLngBounds(clinics.map(clinic => latLng(clinic.latitude, clinic.longitude)));
const caldasArea = clinicBounds.pad(0.25);

@Component({
  selector: 'vitalis-nearby-search',
  templateUrl: './nearby-search.html',
})
export class NearbySearch {
  private readonly location = inject(ClinicLocation);
  private readonly canvas = viewChild.required<ElementRef<HTMLDivElement>>('mapCanvas');
  private readonly clinicMarkers = new Map<string, Marker>();
  private instance?: LeafletMap;
  private userMarker?: Marker;
  private readonly origin = signal<ReturnType<typeof latLng> | null>(null);
  readonly busy = signal(false);
  readonly status = signal('');
  readonly locationOnMap = computed(() => {
    const origin = this.origin();
    return origin ? caldasArea.contains(origin) : false;
  });
  readonly places = computed(() => {
    const origin = this.origin();
    const places = clinics.map(clinic => ({
      ...clinic,
      distanceKm: origin ? origin.distanceTo([clinic.latitude, clinic.longitude]) / 1000 : null,
    }));
    return origin ? places.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0)) : places;
  });

  constructor() {
    afterNextRender(() => {
      const instance = map(this.canvas().nativeElement, { scrollWheelZoom: false, zoomAnimation: false });
      this.instance = instance;
      this.resetMap();

      tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(instance);

      const icon = divIcon({ className: 'nearby-clinic-pin', iconSize: [18, 18] });
      for (const clinic of clinics) {
        const label = document.createElement('span');
        label.textContent = clinic.name + ' · Demo clinic · ' + clinic.address;
        const pin = marker([clinic.latitude, clinic.longitude], { icon, title: clinic.name })
          .bindPopup(label).addTo(instance);
        this.clinicMarkers.set(clinic.id, pin);
      }
    });
    inject(DestroyRef).onDestroy(() => this.instance?.remove());
  }

  resetMap() {
    this.instance?.closePopup();
    const bounds = latLngBounds(clinicBounds.getSouthWest(), clinicBounds.getNorthEast());
    if (this.userMarker) bounds.extend(this.userMarker.getLatLng());
    this.instance?.fitBounds(bounds, { padding: [24, 24], animate: false });
  }

  show(id: string) {
    const pin = this.clinicMarkers.get(id);
    if (!pin) return;

    this.instance?.setView(pin.getLatLng(), 14, { animate: false });
    pin.openPopup();
    this.canvas().nativeElement.scrollIntoView({ block: 'nearest' });
  }

  async locate() {
    this.busy.set(true);
    this.status.set('Waiting for your location…');
    try {
      const { latitude, longitude } = await this.location.getPosition();
      const origin = latLng(latitude, longitude);
      this.origin.set(origin);
      this.userMarker?.remove();
      this.userMarker = undefined;

      if (this.instance && this.locationOnMap()) {
        const icon = divIcon({ className: 'nearby-user-pin', iconSize: [16, 16] });
        this.userMarker = marker(origin, { icon, title: 'Your location', zIndexOffset: 100 })
          .bindPopup('Your approximate location').addTo(this.instance);
        this.resetMap();
      }
      this.status.set(this.locationOnMap()
        ? 'Clinics are ordered by distance from your location.'
        : 'Your location is outside the map area. The list still shows distances to the demo clinics in Caldas.');
    } catch (error) {
      this.status.set(error instanceof Error ? error.message : 'Unable to locate you.');
    } finally {
      this.busy.set(false);
    }
  }
}

@Component({ imports: [RouterLink, NearbySearch], templateUrl: './contact.html' })
export class ContactPage {
  private readonly cookies = inject(Cookies);
  readonly clinics = clinics;
  readonly selected = computed(() => clinics.find(clinic => clinic.id === this.cookies.clinic()));

  select(id: string) {
    this.cookies.rememberClinic(id);
  }
}

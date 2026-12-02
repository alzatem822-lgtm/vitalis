import { afterNextRender, Component, computed, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { divIcon, LatLng, latLng, latLngBounds, layerGroup, map, Map as LeafletMap, marker, Marker, polyline, tileLayer } from 'leaflet';
import { RouterLink } from '@angular/router';
import { clinics } from '../shared/catalog';
import { ClinicLocation, Cookies } from '../shared/store';

const clinicBounds = latLngBounds(clinics.map(clinic => latLng(clinic.latitude, clinic.longitude)));

@Component({
  selector: 'vitalis-nearby-search',
  templateUrl: './nearby-search.html',
})
export class NearbySearch {
  private readonly location = inject(ClinicLocation);
  private readonly canvas = viewChild.required<ElementRef<HTMLDivElement>>('mapCanvas');
  private readonly clinicMarkers = new Map<string, Marker>();
  private readonly distanceLines = layerGroup();
  private instance?: LeafletMap;
  private userMarker?: Marker;
  private readonly origin = signal<LatLng | null>(null);
  readonly busy = signal(false);
  readonly status = signal('');
  readonly locationOnMap = computed(() => this.origin() !== null);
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
      this.distanceLines.addTo(instance);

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
    inject(DestroyRef).onDestroy(() => {
      this.instance?.remove();
      this.instance = undefined;
    });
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
      this.drawDistances(origin);
      this.status.set('Clinics are ordered by straight-line distance from your location.');
    } catch (error) {
      this.status.set(error instanceof Error ? error.message : 'Unable to locate you.');
    } finally {
      this.busy.set(false);
    }
  }

  private drawDistances(origin: LatLng) {
    if (!this.instance) return;

    this.distanceLines.clearLayers();
    this.userMarker?.remove();
    const icon = divIcon({ className: 'nearby-user-pin', iconSize: [16, 16] });
    this.userMarker = marker(origin, { icon, title: 'Your location', zIndexOffset: 100 })
      .bindPopup('Your approximate location').addTo(this.instance);

    for (const clinic of this.places()) {
      const pin = this.clinicMarkers.get(clinic.id);
      if (!pin || clinic.distanceKm === null) continue;

      const distance = clinic.distanceKm.toFixed(1) + ' km in a straight line';
      const label = document.createElement('span');
      label.textContent = clinic.name + ' · Demo clinic · ' + clinic.address + ' · ' + distance;
      pin.setPopupContent(label);

      polyline([origin, pin.getLatLng()], {
        className: 'clinic-distance-line',
        color: '#1766c7',
        weight: 3,
        dashArray: '6 8',
      }).bindPopup(label.cloneNode(true) as HTMLElement).addTo(this.distanceLines);
    }

    this.resetMap();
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

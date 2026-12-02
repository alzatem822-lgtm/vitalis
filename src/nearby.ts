import { afterNextRender, Component, computed, DestroyRef, effect, ElementRef, inject, Injectable, input, signal, viewChild } from '@angular/core';
import { divIcon, latLng, latLngBounds, layerGroup, map, Map as LeafletMap, marker, Marker, tileLayer } from 'leaflet';
import { RouterLink } from '@angular/router';
import { clinics } from './catalog';
import { ClinicLocation, Cookies, Coordinates } from './store';

export const searchRadiusKm = 5;
const overpassUrl = 'https://overpass.nextgis.com/api/interpreter';
const tileUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

export interface NearbyPlace extends Coordinates {
  id: string;
  name: string;
  kind: 'Clinic' | 'Hospital';
  distanceKm: number;
}

interface OsmElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: { name?: string; amenity?: string; healthcare?: string; 'name:en'?: string };
}

@Injectable({ providedIn: 'root' })
export class NearbyClinics {
  async find(position: Coordinates): Promise<NearbyPlace[]> {
    // Use a rounded search center and then measure from the actual position locally.
    const area = 'around:6000,' + position.latitude.toFixed(2) + ',' + position.longitude.toFixed(2);
    const query = '[out:json][timeout:12];(' +
      'nwr["amenity"~"^(clinic|hospital)$"](' + area + ');' +
      'nwr["healthcare"~"^(clinic|hospital)$"](' + area + ');' +
      ');out center;';
    try {
      const url = overpassUrl + '?' + new URLSearchParams({ data: query });
      const response = await fetch(url, { signal: AbortSignal.timeout(18000) });
      if (!response.ok) throw new Error('Search failed');

      const data: { elements?: OsmElement[]; remark?: string } = await response.json();
      if (!Array.isArray(data.elements) || data.remark) throw new Error('Incomplete results');

      const origin = latLng(position.latitude, position.longitude);
      return data.elements.flatMap((element): NearbyPlace[] => {
        const latitude = element.lat ?? element.center?.lat;
        const longitude = element.lon ?? element.center?.lon;
        if (typeof latitude !== 'number' || typeof longitude !== 'number') return [];

        const distanceKm = origin.distanceTo([latitude, longitude]) / 1000;
        if (distanceKm > searchRadiusKm) return [];

        const tags = element.tags;
        const kind = tags?.amenity === 'hospital' || tags?.healthcare === 'hospital' ? 'Hospital' : 'Clinic';
        return [{
          id: element.type + '/' + element.id,
          name: tags?.['name:en']?.trim() || tags?.name?.trim() || 'Unnamed ' + kind.toLowerCase(),
          kind, latitude, longitude, distanceKm,
        }];
      }).sort((a, b) => a.distanceKm - b.distanceKm);
    } catch {
      throw new Error('The clinic search is temporarily unavailable. Please try again.');
    }
  }
}

@Component({
  selector: 'vitalis-nearby-map',
  template: '<div #mapCanvas class="nearby-map" role="region" aria-label="Map of nearby clinics and hospitals"></div>',
})
export class NearbyMap {
  readonly position = input.required<Coordinates>();
  readonly places = input.required<NearbyPlace[]>();
  private readonly canvas = viewChild.required<ElementRef<HTMLDivElement>>('mapCanvas');
  private readonly instance = signal<LeafletMap | null>(null);
  private readonly pins = layerGroup();
  private readonly clinicMarkers = new Map<string, Marker>();

  constructor() {
    afterNextRender(() => {
      const position = this.position();
      const instance = map(this.canvas().nativeElement, { scrollWheelZoom: false, zoomAnimation: false })
        .setView([position.latitude, position.longitude], 14);
      tileLayer(tileUrl, {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(instance);
      this.pins.addTo(instance);
      this.instance.set(instance);
    });
    inject(DestroyRef).onDestroy(() => this.instance()?.remove());
    effect(() => {
      const instance = this.instance();
      if (!instance) return;
      this.updateMarkers(instance, this.position(), this.places());
    });
  }

  show(id: string) {
    const pin = this.clinicMarkers.get(id);
    if (!pin) return;
    pin.openPopup();
    this.canvas().nativeElement.scrollIntoView({ block: 'nearest' });
  }

  private updateMarkers(instance: LeafletMap, position: Coordinates, places: NearbyPlace[]) {
    this.pins.clearLayers();
    this.clinicMarkers.clear();
    const origin = latLng(position.latitude, position.longitude);
    const bounds = latLngBounds([origin]);
    const userIcon = divIcon({ className: 'nearby-user-pin', iconSize: [16, 16] });
    const clinicIcon = divIcon({ className: 'nearby-clinic-pin', iconSize: [18, 18] });

    marker(origin, { icon: userIcon, alt: 'Your location', title: 'Your location', zIndexOffset: 100 })
      .bindPopup('Your location').addTo(this.pins);

    for (const place of places) {
      const point = latLng(place.latitude, place.longitude);
      const label = document.createElement('span');
      label.textContent = place.name + ' · ' + place.distanceKm.toFixed(1) + ' km away';
      const pin = marker(point, { icon: clinicIcon, title: place.name, alt: place.name })
        .bindPopup(label).addTo(this.pins);
      this.clinicMarkers.set(place.id, pin);
      bounds.extend(point);
    }

    instance.fitBounds(bounds, { padding: [22, 22], maxZoom: 14, animate: false });
  }
}

@Component({
  selector: 'vitalis-nearby-search',
  imports: [NearbyMap],
  templateUrl: './nearby-search.html',
})
export class NearbySearch {
  private readonly location = inject(ClinicLocation);
  private readonly nearby = inject(NearbyClinics);
  readonly radius = searchRadiusKm;
  readonly busy = signal(false);
  readonly status = signal('');
  readonly position = signal<Coordinates | null>(null);
  readonly places = signal<NearbyPlace[]>([]);

  async findNearby() {
    this.busy.set(true);
    this.position.set(null);
    this.places.set([]);
    this.status.set('Waiting for your location…');
    try {
      const position = await this.location.getPosition();
      this.position.set(position);
      this.status.set('Searching for clinics and hospitals…');
      const places = await this.nearby.find(position);
      this.places.set(places);
      this.status.set(places.length
        ? places.length + (places.length === 1 ? ' facility found' : ' facilities found') + ' within ' + this.radius + ' km.'
        : 'OpenStreetMap has no clinics or hospitals listed within ' + this.radius + ' km of this location.');
    } catch (error) {
      this.status.set(error instanceof Error ? error.message : 'Unable to search for nearby clinics.');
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

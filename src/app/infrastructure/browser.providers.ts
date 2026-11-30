import { Provider } from '@angular/core';
import {
  CatalogPort,
  CookiePort,
  LocationPort,
  SecurityPort,
  StoragePort,
} from '../application/ports';
import { BrowserStorageAdapter } from './browser-storage.adapter';
import { BrowserSecurityAdapter } from './browser-security.adapter';
import { BrowserCookiesAdapter } from './browser-cookies.adapter';
import { BrowserLocationAdapter } from './browser-location.adapter';
import { DemoCatalogAdapter } from './demo-catalog.adapter';

// The composition root is the only place that selects concrete adapters.
export const browserProviders: Provider[] = [
  { provide: StoragePort, useClass: BrowserStorageAdapter },
  { provide: SecurityPort, useClass: BrowserSecurityAdapter },
  { provide: CookiePort, useClass: BrowserCookiesAdapter },
  { provide: LocationPort, useClass: BrowserLocationAdapter },
  { provide: CatalogPort, useClass: DemoCatalogAdapter },
];

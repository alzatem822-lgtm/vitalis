import { Injectable } from '@angular/core';
import { StoragePort } from '../application/ports';

// Keep localStorage and browser locks outside application rules.
@Injectable()
export class BrowserStorageAdapter implements StoragePort {
  readList<T>(key: string, isRecord: (value: unknown) => value is T): T[] {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
      return Array.isArray(value) ? value.filter(isRecord) : [];
    } catch {
      return [];
    }
  }

  readText(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  writeText(key: string, value: string): void {
    localStorage.setItem(key, value);
  }
  writeList<T>(key: string, values: T[]): void {
    this.writeText(key, JSON.stringify(values));
  }
  remove(key: string): void {
    localStorage.removeItem(key);
  }

  // Recheck saved records inside the lock to prevent simultaneous overwrites.
  async runExclusive<T>(key: string, operation: () => T): Promise<T> {
    return navigator.locks ? navigator.locks.request(key, operation) : operation();
  }
}

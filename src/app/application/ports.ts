import { Clinic, Coordinates, Doctor, Specialty } from '../domain/models';

// Ports describe what the application needs without choosing browser APIs.
export abstract class StoragePort {
  abstract readList<T>(key: string, isRecord: (value: unknown) => value is T): T[];
  abstract readText(key: string): string | null;
  abstract writeText(key: string, value: string): void;
  abstract writeList<T>(key: string, values: T[]): void;
  abstract remove(key: string): void;
  abstract runExclusive<T>(key: string, operation: () => T): Promise<T>;
}

export abstract class SecurityPort {
  abstract createId(): string;
  abstract createSalt(): string;
  abstract passwordDigest(password: string, salt: string): Promise<string>;
}

export abstract class CookiePort {
  abstract set(name: string, value: string, days: number): void;
  abstract get(name: string): string | null;
  abstract delete(name: string): void;
}

export abstract class LocationPort {
  abstract getPosition(): Promise<Coordinates>;
}

export abstract class CatalogPort {
  abstract getDoctors(): Doctor[];
  abstract getSpecialties(): Specialty[];
  abstract getClinics(): Clinic[];
}

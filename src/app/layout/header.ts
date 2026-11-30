import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { Icon } from '../shared/icon';

@Component({
  selector: 'v-header',
  imports: [RouterLink, RouterLinkActive, Icon],
  template: `
    <header class="header">
      <div class="container header-inner">
        <a class="brand" routerLink="/home" (click)="close()" aria-label="Vitalis home">
          <span class="brand-mark"><v-icon name="cross" [size]="20" /></span> Vitalis
        </a>
        <button
          type="button"
          class="icon-button menu-toggle"
          [attr.aria-expanded]="open()"
          aria-label="Toggle navigation"
          aria-controls="site-nav"
          (click)="open.update(toggle)"
        >
          <v-icon [name]="open() ? 'close' : 'menu'" />
        </button>
        <nav
          id="site-nav"
          aria-label="Main navigation"
          [class.open]="open()"
          (keydown.escape)="close()"
        >
          <div class="nav-links">
            @for (link of links; track link.path) {
              <a
                [routerLink]="link.path"
                routerLinkActive="active"
                ariaCurrentWhenActive="page"
                (click)="close()"
                >{{ link.text }}</a
              >
            }
          </div>
          <div class="header-actions">
            @if (auth.currentUser()) {
              <a class="button button-outline" routerLink="/account" (click)="close()"
                >My account</a
              >
              <button type="button" class="button" (click)="logout()">Sign out</button>
            } @else {
              <a class="button button-outline" routerLink="/auth/login" (click)="close()"
                >Sign in</a
              >
              <a class="button" routerLink="/auth/register" (click)="close()">Create account</a>
            }
          </div>
        </nav>
      </div>
    </header>
  `,
})
export class Header {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly open = signal(false);
  readonly toggle = (open: boolean) => !open;
  readonly links = [
    { path: '/specialties', text: 'Specialties' },
    { path: '/about', text: 'About us' },
    { path: '/doctors', text: 'Doctors' },
    { path: '/contact', text: 'Contact' },
  ];

  close(): void {
    this.open.set(false);
  }
  logout(): void {
    this.auth.logout();
    this.close();
    void this.router.navigateByUrl('/home');
  }
}

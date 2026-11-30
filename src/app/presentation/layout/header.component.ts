import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../application/auth.service';
import { IconComponent } from '../components/icon.component';

@Component({
  selector: 'v-header',
  imports: [RouterLink, RouterLinkActive, IconComponent],
  templateUrl: './header.component.html',
})
export class HeaderComponent {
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

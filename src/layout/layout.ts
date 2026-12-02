import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Cookies, DemoStore } from '../shared/store';

const links = [
  { label: 'Specialties', path: '/specialties' },
  { label: 'About us', path: '/about' },
  { label: 'Doctors', path: '/doctors' },
  { label: 'Contact', path: '/contact' },
];

@Component({
  selector: 'vitalis-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
})
export class Header {
  readonly store = inject(DemoStore);
  private readonly router = inject(Router);
  readonly links = links;
  menuOpen = false;

  closeMenu() {
    this.menuOpen = false;
  }

  signOut() {
    this.store.logout();
    this.closeMenu();
    void this.router.navigateByUrl('/home');
  }
}

@Component({
  selector: 'vitalis-footer',
  imports: [RouterLink, FormsModule],
  templateUrl: './footer.html',
})
export class Footer {
  readonly cookies = inject(Cookies);
  readonly links = links;
  readonly message = signal('');
  email = '';

  subscribe() {
    const email = this.email.trim().toLowerCase();
    try {
      localStorage.setItem('vitalis-simple.newsletter', email);
      this.message.set('Demo subscription saved on this device.');
      this.email = '';
    } catch {
      this.message.set('The subscription could not be saved on this device.');
    }
  }
}

@Component({
  selector: 'vitalis-app',
  imports: [Header, Footer, RouterOutlet],
  templateUrl: './layout.html',
})
export class App {
  readonly cookies = inject(Cookies);
}

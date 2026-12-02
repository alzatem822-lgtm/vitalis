import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ServicioCookies, ServicioDatos } from '../compartido/datos';

const enlaces = [
  { etiqueta: 'Especialidades', ruta: '/especialidades' },
  { etiqueta: 'Nosotros', ruta: '/nosotros' },
  { etiqueta: 'Médicos', ruta: '/medicos' },
  { etiqueta: 'Contacto', ruta: '/contacto' },
];

@Component({
  selector: 'vitalis-encabezado',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './encabezado.html',
})
export class Encabezado {
  readonly datos = inject(ServicioDatos);
  private readonly navegadorRutas = inject(Router);
  readonly enlaces = enlaces;
  menuAbierto = false;

  cerrarMenu() {
    this.menuAbierto = false;
  }

  cerrarSesion() {
    this.datos.cerrarSesion();
    this.cerrarMenu();
    void this.navegadorRutas.navigateByUrl('/inicio');
  }
}

@Component({
  selector: 'vitalis-pie-pagina',
  imports: [RouterLink, FormsModule],
  templateUrl: './pie-pagina.html',
})
export class PiePagina {
  readonly preferencias = inject(ServicioCookies);
  readonly enlaces = enlaces;
  readonly mensaje = signal('');
  correo = '';

  suscribirse() {
    const correo = this.correo.trim().toLowerCase();
    try {
      localStorage.setItem('vitalis.boletin', correo);
      this.mensaje.set('Suscripción de demostración guardada en este dispositivo.');
      this.correo = '';
    } catch {
      this.mensaje.set('No fue posible guardar la suscripción en este dispositivo.');
    }
  }
}

@Component({
  selector: 'vitalis-aplicacion',
  imports: [Encabezado, PiePagina, RouterOutlet],
  templateUrl: './estructura.html',
})
export class Aplicacion {
  readonly preferencias = inject(ServicioCookies);
}

import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { ServicioDatos } from './compartido/datos';
import {
  PaginaInicio,
  PaginaEspecialidades,
  PaginaNosotros,
  PaginaMedicos,
  PaginaNoEncontrada,
} from './paginas/paginas';
import { PaginaIngreso, PaginaRegistro } from './cuenta/acceso';

const requiereSesion: CanActivateFn = (_, estadoRuta) => {
  // Si no hay sesión, se conserva el destino para volver después de ingresar.
  if (inject(ServicioDatos).usuario()) return true;
  return inject(Router).createUrlTree(['/acceso/ingresar'], {
    queryParams: { regresarA: estadoRuta.url },
  });
};

export const rutas: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  { path: 'inicio', component: PaginaInicio, title: 'Vitalis | Inicio' },
  { path: 'especialidades', component: PaginaEspecialidades, title: 'Vitalis | Especialidades' },
  { path: 'nosotros', component: PaginaNosotros, title: 'Vitalis | Nosotros' },
  { path: 'medicos', component: PaginaMedicos, title: 'Vitalis | Médicos' },
  {
    path: 'contacto',
    title: 'Vitalis | Contacto',
    loadComponent: () => import('./sedes/buscador').then((pagina) => pagina.PaginaContacto),
  },
  { path: 'acceso/ingresar', component: PaginaIngreso, title: 'Vitalis | Ingresar' },
  { path: 'acceso/registrarse', component: PaginaRegistro, title: 'Vitalis | Crear cuenta' },
  {
    path: 'citas/reservar',
    canActivate: [requiereSesion],
    title: 'Vitalis | Reservar cita',
    loadComponent: () => import('./cuenta/cuenta').then((pagina) => pagina.PaginaReserva),
  },
  {
    path: 'cuenta',
    canActivate: [requiereSesion],
    title: 'Vitalis | Mi cuenta',
    loadComponent: () => import('./cuenta/cuenta').then((pagina) => pagina.PaginaCuenta),
  },
  { path: '**', component: PaginaNoEncontrada, title: 'Vitalis | Página no encontrada' },
];

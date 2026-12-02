import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { Aplicacion } from './estructura/estructura';
import { rutas } from './rutas';

bootstrapApplication(Aplicacion, {
  providers: [provideRouter(rutas, withInMemoryScrolling({ scrollPositionRestoration: 'top' }))],
}).catch((mensajeError) => console.error(mensajeError));

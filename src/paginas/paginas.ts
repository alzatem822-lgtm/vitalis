import { Component, computed, inject, input, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Medico, medicos, especialidades, Especialidad } from '../compartido/catalogo';
import { ServicioDatos } from '../compartido/datos';
import { BuscadorSedes } from '../sedes/buscador';

@Component({
  selector: 'vitalis-especialidades',
  imports: [RouterLink],
  templateUrl: './tarjetas-especialidades.html',
})
export class TarjetasEspecialidades {
  readonly especialidades = especialidades;
}

@Component({
  selector: 'vitalis-medicos',
  imports: [RouterLink],
  templateUrl: './tarjetas-medicos.html',
})
export class TarjetasMedicos {
  readonly medicos = input.required<Medico[]>();
  readonly datos = inject(ServicioDatos);
  readonly favoritos = signal(this.datos.favoritos());

  cambiarFavorito(id: string) {
    this.datos.alternarFavorito(id);
    this.favoritos.set(this.datos.favoritos());
  }
}

@Component({ selector: 'vitalis-nosotros', templateUrl: './nosotros.html' })
export class PresentacionClinica {}

@Component({
  imports: [
    RouterLink,
    TarjetasEspecialidades,
    TarjetasMedicos,
    PresentacionClinica,
    BuscadorSedes,
  ],
  templateUrl: './inicio.html',
})
export class PaginaInicio {
  readonly medicos = medicos.slice(0, 3);
  readonly diapositivas = [
    {
      titulo: 'Atención experta.',
      destacado: 'Más cerca de ti.',
      etiqueta: 'Cuidamos tu salud',
      imagen: 'portada.jpg',
      textoAlternativo: 'Médico consultando una tableta',
      rutaActual: '/citas/reservar',
      accion: 'Reservar una cita',
      descripcion:
        'Encuentra al especialista adecuado y reserva tu cita en minutos. Elige la sede y el horario que más te convengan.',
    },
    {
      titulo: 'Conoce a las personas',
      destacado: 'que cuidan de ti.',
      etiqueta: 'Nuestro equipo médico',
      imagen: 'equipo.jpg',
      textoAlternativo: 'Integrantes del equipo médico',
      rutaActual: '/medicos',
      accion: 'Conoce a nuestros médicos',
      descripcion:
        'Conoce a nuestros médicos por especialidad y elige al profesional para tu próxima consulta.',
    },
    {
      titulo: 'Encuentra una sede',
      destacado: 'cerca de ti.',
      etiqueta: 'Atención cerca de ti',
      imagen: 'olivia.jpg',
      textoAlternativo: 'Una especialista de Vitalis',
      rutaActual: '/contacto',
      accion: 'Conoce nuestras sedes en Caldas',
      descripcion:
        'Explora nuestras sedes de demostración en Caldas y usa tu ubicación para ver la distancia a cada una.',
    },
  ];
  readonly diapositivaActiva = signal(0);
  readonly diapositiva = computed(() => this.diapositivas[this.diapositivaActiva()]);
}

@Component({
  imports: [TarjetasEspecialidades],
  template: `<section class="contenedor seccion">
    <header class="titulo-seccion">
      <h1>Especialidades</h1>
      <p>Encuentra la atención adecuada para tu próxima consulta.</p>
    </header>
    <vitalis-especialidades />
  </section>`,
})
export class PaginaEspecialidades {}

@Component({
  imports: [PresentacionClinica, RouterLink],
  template: `<section class="contenedor seccion">
    <header class="titulo-seccion"><h1>Nosotros</h1></header>
    <vitalis-nosotros />
    <div class="centrado"><a class="boton" routerLink="/medicos">Conoce a nuestros médicos</a></div>
  </section>`,
})
export class PaginaNosotros {}

@Component({ imports: [TarjetasMedicos], templateUrl: './medicos.html' })
export class PaginaMedicos {
  private readonly rutaActual = inject(ActivatedRoute);
  private readonly navegadorRutas = inject(Router);
  readonly especialidades: Especialidad[] = especialidades;
  readonly filtroEspecialidad = signal('');
  readonly medicosFiltrados = computed(() =>
    medicos.filter(
      (medico) => !this.filtroEspecialidad() || medico.especialidadId === this.filtroEspecialidad(),
    ),
  );

  constructor() {
    this.rutaActual.queryParamMap.subscribe((parametros) => {
      const id = parametros.get('especialidadId');
      this.filtroEspecialidad.set(
        especialidades.find((especialidad) => especialidad.id === id)?.id ?? '',
      );
    });
  }

  cambiarFiltro(id: string) {
    void this.navegadorRutas.navigate([], {
      relativeTo: this.rutaActual,
      queryParams: { especialidadId: id || null },
    });
  }
}

@Component({
  imports: [RouterLink],
  template: `<section class="contenedor seccion centrado">
    <h1>Página no encontrada</h1>
    <p>La página que buscas no está disponible.</p>
    <a class="boton" routerLink="/inicio">Volver al inicio</a>
  </section>`,
})
export class PaginaNoEncontrada {}

import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { nombreSede, sedes, medicos } from '../compartido/catalogo';
import {
  ServicioCookies,
  ServicioDatos,
  DatosCita,
  fechaActual,
  horarios,
} from '../compartido/datos';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './reserva.html',
})
export class PaginaReserva {
  private readonly datos = inject(ServicioDatos);
  private readonly parametros = inject(ActivatedRoute).snapshot.queryParamMap;
  private readonly sedePreferida = this.parametros.get('sedeId') || inject(ServicioCookies).sede();
  private readonly medicoInicial =
    medicos.find((medico) => medico.id === this.parametros.get('medicoId')) ??
    medicos.find((medico) => medico.especialidadId === this.parametros.get('especialidadId')) ??
    medicos.find((medico) => medico.sedesIds.includes(this.sedePreferida));
  readonly medicos = medicos;
  readonly hoy = fechaActual();
  readonly formulario = inject(FormBuilder).nonNullable.group({
    medicoId: [this.medicoInicial?.id ?? '', Validators.required],
    sedeId: [
      this.medicoInicial?.sedesIds.includes(this.sedePreferida) ? this.sedePreferida : '',
      Validators.required,
    ],
    fecha: ['', Validators.required],
    hora: ['', Validators.required],
  });
  private readonly campos = signal(this.formulario.value);
  readonly sedesDisponibles = computed(() => {
    const medico = medicos.find((elemento) => elemento.id === this.campos().medicoId);
    return sedes.filter((sede) => medico?.sedesIds.includes(sede.id));
  });
  readonly horariosDisponibles = computed(() => {
    const { medicoId = '', sedeId = '', fecha = '' } = this.campos();
    if (!medicoId || !fecha) return [];
    return horarios.filter(
      (hora) =>
        new Date(fecha + 'T' + hora) > new Date() &&
        this.datos.horarioDisponible({ medicoId, sedeId, fecha, hora }),
    );
  });
  readonly resumenReserva = signal<DatosCita | null>(null);
  readonly reservaConfirmada = signal<DatosCita | null>(null);
  readonly mensajeError = signal('');
  nombreMedico = (id: string) => medicos.find((medico) => medico.id === id)?.nombreCompleto;
  readonly nombreSede = nombreSede;

  constructor() {
    const suscripcionFormulario = this.formulario.valueChanges.subscribe((valor) =>
      this.campos.set(valor),
    );
    inject(DestroyRef).onDestroy(() => suscripcionFormulario.unsubscribe());
  }

  cambiarMedico(medicoId: string) {
    const medico = medicos.find((elemento) => elemento.id === medicoId);
    const sedeId = this.formulario.controls.sedeId.value || this.sedePreferida;
    this.formulario.patchValue({
      sedeId: medico?.sedesIds.includes(sedeId) ? sedeId : '',
      hora: '',
    });
  }

  revisarReserva() {
    // Revisar muestra un resumen; la cita se guarda al confirmar.
    this.mensajeError.set('');
    if (this.formulario.valid) this.resumenReserva.set(this.formulario.getRawValue());
  }

  confirmar(datosCita: DatosCita) {
    try {
      this.datos.reservarCita(datosCita);
      this.resumenReserva.set(null);
      this.reservaConfirmada.set(datosCita);
    } catch (mensajeError) {
      this.mensajeError.set((mensajeError as Error).message);
      this.resumenReserva.set(null);
      this.formulario.controls.hora.reset();
    }
  }
}

@Component({ imports: [RouterLink], templateUrl: './cuenta.html' })
export class PaginaCuenta {
  readonly datos = inject(ServicioDatos);
  readonly citas = signal(this.datos.obtenerMisCitas());
  readonly medicosFavoritosIds = signal(this.datos.favoritos());
  readonly medicosPorAgregar = computed(() =>
    medicos.filter((medico) => !this.medicosFavoritosIds().includes(medico.id)),
  );
  readonly medicosFavoritos = computed(() =>
    this.medicosFavoritosIds().flatMap((id) => medicos.filter((medico) => medico.id === id)),
  );
  readonly indiceArrastrado = signal<number | null>(null);
  readonly indiceDestino = signal<number | null>(null);
  readonly mensajeFavoritos = signal('');
  readonly citaPorCancelar = signal<string | null>(null);
  nombreMedico = (id: string) => medicos.find((medico) => medico.id === id)?.nombreCompleto;
  readonly nombreSede = nombreSede;

  cancelarCita(id: string) {
    this.datos.cancelarCita(id);
    this.citas.set(this.datos.obtenerMisCitas());
    this.citaPorCancelar.set(null);
  }

  agregarFavorito(id: string) {
    if (!id) return;
    this.datos.alternarFavorito(id);
    this.medicosFavoritosIds.set(this.datos.favoritos());
    this.mensajeFavoritos.set(this.nombreMedico(id) + ' se agregó a favoritos.');
  }

  quitarFavorito(id: string) {
    this.datos.alternarFavorito(id);
    this.medicosFavoritosIds.set(this.datos.favoritos());
    this.mensajeFavoritos.set(this.nombreMedico(id) + ' se quitó de favoritos.');
  }

  moverFavorito(indiceOrigen: number, indiceDestino: number) {
    // El arrastre y los botones usan este mismo cambio de posición.
    const identificadores = [...this.medicosFavoritosIds()];
    if (
      indiceOrigen === indiceDestino ||
      indiceDestino < 0 ||
      indiceDestino >= identificadores.length
    )
      return;
    const [id] = identificadores.splice(indiceOrigen, 1);
    identificadores.splice(indiceDestino, 0, id);
    this.datos.guardarFavoritos(identificadores);
    this.medicosFavoritosIds.set(identificadores);
    this.mensajeFavoritos.set(
      this.nombreMedico(id) + ' se movió a la posición ' + (indiceDestino + 1) + '.',
    );
  }

  iniciarArrastre(evento: DragEvent, indice: number) {
    if (!evento.dataTransfer) return;
    evento.dataTransfer.effectAllowed = 'move';
    evento.dataTransfer.setData('text/plain', this.medicosFavoritosIds()[indice]);
    this.indiceArrastrado.set(indice);
  }

  marcarDestino(evento: DragEvent, indice: number) {
    if (this.indiceArrastrado() === null) return;
    evento.preventDefault();
    this.indiceDestino.set(indice);
  }

  soltarMedico(evento: DragEvent, indice: number) {
    evento.preventDefault();
    const indiceOrigen = this.indiceArrastrado();
    if (indiceOrigen !== null) this.moverFavorito(indiceOrigen, indice);
    this.terminarArrastre();
  }

  terminarArrastre() {
    this.indiceArrastrado.set(null);
    this.indiceDestino.set(null);
  }
}

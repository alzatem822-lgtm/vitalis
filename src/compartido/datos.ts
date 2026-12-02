import { Injectable, signal } from '@angular/core';
import { medicos } from './catalogo';

interface Usuario {
  id: string;
  nombreCompleto: string;
  correo: string;
}

interface Credenciales extends Usuario {
  sal: string;
  huellaContrasena: string;
}

export interface DatosCita {
  medicoId: string;
  sedeId: string;
  fecha: string;
  hora: string;
}

export interface Cita extends DatosCita {
  id: string;
  estado: 'confirmada' | 'cancelada';
  usuarioId: string;
}

export const horarios = ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];

export function fechaActual() {
  const ahora = new Date();
  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return [anio, mes, dia].join('-');
}

@Injectable({ providedIn: 'root' })
export class ServicioDatos {
  private readonly claveUsuarios = 'vitalis.usuarios';
  private readonly claveSesion = 'vitalis.sesion';
  private readonly claveCitas = 'vitalis.citas';
  private readonly sesion = signal(this.restaurarSesion());
  readonly usuario = this.sesion.asReadonly();

  private leerDato<T>(clave: string, valorInicial: T): T {
    try {
      return JSON.parse(localStorage.getItem(clave) ?? 'null') ?? valorInicial;
    } catch {
      return valorInicial;
    }
  }

  private leerLista<T>(clave: string): T[] {
    const valor = this.leerDato<T[]>(clave, []);
    return Array.isArray(valor) ? valor.filter((elemento) => elemento != null) : [];
  }

  private guardarDato(clave: string, valor: unknown) {
    localStorage.setItem(clave, JSON.stringify(valor));
  }

  private restaurarSesion(): Usuario | null {
    // Solo se restaura la sesión si el usuario guardado todavía existe.
    const id = this.leerDato(this.claveSesion, '');
    const guardado = this.leerLista<Credenciales>(this.claveUsuarios).find(
      (usuario) => usuario.id === id,
    );
    return guardado
      ? { id: guardado.id, nombreCompleto: guardado.nombreCompleto, correo: guardado.correo }
      : null;
  }

  private guardarSesion({ id, nombreCompleto, correo }: Usuario) {
    this.guardarDato(this.claveSesion, id);
    this.sesion.set({ id, nombreCompleto, correo });
  }

  private async crearHuellaContrasena(contrasena: string, sal: string) {
    // Se guarda una huella de la contraseña, nunca la contraseña original.
    const codificador = new TextEncoder();
    const clave = await crypto.subtle.importKey(
      'raw',
      codificador.encode(contrasena),
      'PBKDF2',
      false,
      ['deriveBits'],
    );
    const resultado = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: codificador.encode(sal),
        iterations: 600000,
        hash: 'SHA-256',
      },
      clave,
      256,
    );
    return Array.from(new Uint8Array(resultado), (numero) =>
      numero.toString(16).padStart(2, '0'),
    ).join('');
  }

  async registrarUsuario(nombreCompleto: string, correo: string, contrasena: string) {
    correo = correo.trim().toLowerCase();
    const sal = crypto.randomUUID();
    const huellaContrasena = await this.crearHuellaContrasena(contrasena, sal);
    const usuarios = this.leerLista<Credenciales>(this.claveUsuarios);
    if (usuarios.some((usuario) => usuario.correo === correo))
      throw new Error('Este correo ya tiene una cuenta.');
    const usuario = {
      id: crypto.randomUUID(),
      nombreCompleto: nombreCompleto.trim(),
      correo,
      sal,
      huellaContrasena,
    };
    this.guardarDato(this.claveUsuarios, [...usuarios, usuario]);
    this.guardarSesion(usuario);
  }

  async iniciarSesion(correo: string, contrasena: string) {
    const usuario = this.leerLista<Credenciales>(this.claveUsuarios).find(
      (elemento) => elemento.correo === correo.trim().toLowerCase(),
    );
    if (
      !usuario ||
      (await this.crearHuellaContrasena(contrasena, usuario.sal)) !== usuario.huellaContrasena
    ) {
      throw new Error('El correo o la contraseña son incorrectos.');
    }
    this.guardarSesion(usuario);
  }

  cerrarSesion() {
    localStorage.removeItem(this.claveSesion);
    this.sesion.set(null);
  }

  private citas() {
    return this.leerLista<Cita>(this.claveCitas);
  }

  obtenerMisCitas() {
    return this.citas()
      .filter((elemento) => elemento.usuarioId === this.usuario()?.id)
      .sort((primero, segundo) =>
        (primero.fecha + primero.hora).localeCompare(segundo.fecha + segundo.hora),
      );
  }

  horarioDisponible(datosCita: DatosCita) {
    return !this.citas().some(
      (elemento) =>
        elemento.estado === 'confirmada' &&
        elemento.medicoId === datosCita.medicoId &&
        elemento.fecha === datosCita.fecha &&
        elemento.hora === datosCita.hora,
    );
  }

  reservarCita(datosCita: DatosCita) {
    // Antes de guardar se vuelven a comprobar la sede, la fecha y el horario.
    const usuario = this.usuario();
    if (!usuario) throw new Error('Inicia sesión para reservar una cita.');
    const sedeValida = medicos.some(
      (medico) => medico.id === datosCita.medicoId && medico.sedesIds.includes(datosCita.sedeId),
    );
    if (!sedeValida || !horarios.includes(datosCita.hora))
      throw new Error('Elige un médico, una sede y un horario válidos.');
    const fecha = new Date(datosCita.fecha + 'T' + datosCita.hora);
    if (!Number.isFinite(fecha.getTime()) || fecha <= new Date())
      throw new Error('Elige una fecha y una hora futuras.');
    if (!this.horarioDisponible(datosCita))
      throw new Error('Este horario ya está reservado. Elige otro.');
    this.guardarDato(this.claveCitas, [
      ...this.citas(),
      {
        ...datosCita,
        id: crypto.randomUUID(),
        usuarioId: usuario.id,
        estado: 'confirmada',
      },
    ]);
  }

  cancelarCita(id: string) {
    this.guardarDato(
      this.claveCitas,
      this.citas().map((elemento) =>
        elemento.id === id && elemento.usuarioId === this.usuario()?.id
          ? { ...elemento, estado: 'cancelada' }
          : elemento,
      ),
    );
  }

  favoritos() {
    const usuario = this.usuario();
    return usuario
      ? this.leerLista<string>('vitalis.favoritos.' + usuario.id).filter((id) =>
          medicos.some((medico) => medico.id === id),
        )
      : [];
  }

  guardarFavoritos(identificadores: string[]) {
    // Cada paciente guarda su propia lista y el orden de los médicos.
    const usuario = this.usuario();
    if (usuario) this.guardarDato('vitalis.favoritos.' + usuario.id, identificadores);
  }

  alternarFavorito(id: string) {
    const favoritos = this.favoritos();
    this.guardarFavoritos(
      favoritos.includes(id) ? favoritos.filter((elemento) => elemento !== id) : [...favoritos, id],
    );
  }
}

@Injectable({ providedIn: 'root' })
export class ServicioCookies {
  private readonly claveConsentimiento = 'vitalis-consentimiento';
  private readonly claveSede = 'vitalis-sede';
  readonly consentimiento = signal(this.leerCookie(this.claveConsentimiento));
  readonly sede = signal(this.leerCookie(this.claveSede) ?? '');

  private leerCookie(nombre: string): string | null {
    const valor = document.cookie
      .split('; ')
      .find((fragmentoCookie) => fragmentoCookie.startsWith(nombre + '='));
    try {
      return valor ? decodeURIComponent(valor.slice(nombre.length + 1)) : null;
    } catch {
      return null;
    }
  }

  private guardarCookie(nombre: string, valor: string, segundos = 60 * 60 * 24 * 30) {
    document.cookie =
      nombre + '=' + encodeURIComponent(valor) + '; Path=/; SameSite=Lax; Max-Age=' + segundos;
  }

  elegirConsentimiento(permitir: boolean) {
    const seleccion = permitir ? 'aceptadas' : 'rechazadas';
    this.guardarCookie(this.claveConsentimiento, seleccion);
    this.consentimiento.set(seleccion);
    if (permitir && this.sede()) this.guardarCookie(this.claveSede, this.sede());
  }

  recordarSede(id: string) {
    // Sin aceptación, la sede elegida dura solo mientras la aplicación está abierta.
    this.sede.set(id);
    if (this.consentimiento() === 'aceptadas') {
      if (id) this.guardarCookie(this.claveSede, id);
      else this.guardarCookie(this.claveSede, '', 0);
    }
  }

  restablecerPreferencias() {
    this.guardarCookie(this.claveConsentimiento, '', 0);
    this.guardarCookie(this.claveSede, '', 0);
    this.consentimiento.set(null);
    this.sede.set('');
  }
}

export interface Coordenadas {
  latitud: number;
  longitud: number;
}

@Injectable({ providedIn: 'root' })
export class ServicioUbicacion {
  obtenerPosicion() {
    return new Promise<Coordenadas>((resolver, rechazar) => {
      if (!navigator.geolocation) {
        rechazar(new Error('La ubicación no está disponible en este navegador.'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        ({ coords: { latitude: latitud, longitude: longitud } }) => {
          resolver({ latitud, longitud });
        },
        (mensajeError) => {
          const mensaje =
            mensajeError.code === 1
              ? 'No se concedió permiso para acceder a tu ubicación.'
              : mensajeError.code === 3
                ? 'Se agotó el tiempo para obtener tu ubicación.'
                : 'No fue posible determinar tu ubicación.';
          rechazar(new Error(mensaje));
        },
        { timeout: 9000 },
      );
    });
  }
}

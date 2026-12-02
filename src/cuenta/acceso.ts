import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ServicioDatos } from '../compartido/datos';

class FormularioAcceso {
  protected readonly constructorFormularios = inject(FormBuilder).nonNullable;
  protected readonly datos = inject(ServicioDatos);
  private readonly navegadorRutas = inject(Router);
  readonly regresarA = inject(ActivatedRoute).snapshot.queryParamMap.get('regresarA');
  readonly cargando = signal(false);
  readonly mensajeError = signal('');

  protected async enviar(accion: () => Promise<void>) {
    this.cargando.set(true);
    this.mensajeError.set('');
    try {
      await accion();
      // Después de ingresar solo se permite volver a las pantallas protegidas.
      const ruta = this.regresarA?.split('?')[0];
      const destino =
        ruta === '/cuenta' || ruta === '/citas/reservar' ? this.regresarA! : '/cuenta';
      await this.navegadorRutas.navigateByUrl(destino);
    } catch (mensajeError) {
      this.mensajeError.set(
        mensajeError instanceof Error ? mensajeError.message : 'Inténtalo de nuevo.',
      );
    } finally {
      this.cargando.set(false);
    }
  }
}

@Component({ imports: [ReactiveFormsModule, RouterLink], templateUrl: './ingreso.html' })
export class PaginaIngreso extends FormularioAcceso {
  readonly formulario = this.constructorFormularios.group({
    correo: ['', [Validators.required, Validators.email]],
    contrasena: ['', Validators.required],
  });

  iniciarSesion() {
    if (this.formulario.invalid || this.cargando()) return;
    const { correo, contrasena } = this.formulario.getRawValue();
    void this.enviar(() => this.datos.iniciarSesion(correo, contrasena));
  }
}

function contrasenasCoinciden(formulario: AbstractControl) {
  return formulario.get('contrasena')?.value === formulario.get('confirmar')?.value
    ? null
    : { contrasenasDistintas: true };
}

@Component({ imports: [ReactiveFormsModule, RouterLink], templateUrl: './registro.html' })
export class PaginaRegistro extends FormularioAcceso {
  readonly formulario = this.constructorFormularios.group(
    {
      nombreCompleto: ['', [Validators.required, Validators.pattern(/.*\S.*/)]],
      correo: ['', [Validators.required, Validators.email]],
      contrasena: ['', [Validators.required, Validators.minLength(8)]],
      confirmar: ['', Validators.required],
    },
    { validators: contrasenasCoinciden },
  );

  registrarUsuario() {
    if (this.formulario.invalid || this.cargando()) return;
    const { nombreCompleto, correo, contrasena } = this.formulario.getRawValue();
    void this.enviar(() => this.datos.registrarUsuario(nombreCompleto, correo, contrasena));
  }
}

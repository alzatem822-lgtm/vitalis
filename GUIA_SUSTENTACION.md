# Guía de sustentación de Vitalis

La forma más sencilla de explicar el proyecto es seguir una acción visible: buscar su botón en el HTML, abrir el método del componente y continuar al servicio que guarda o consulta los datos.

## Recorrido para demostrar el proyecto

1. Ejecutar `npm run iniciar` y abrir Inicio.
2. Cambiar el carrusel y recorrer Especialidades, Nosotros, Médicos y Contacto.
3. Elegir una especialidad y pulsar Reservar cita en una tarjeta.
4. Sin sesión, comprobar la redirección a Ingresar. Crear una cuenta y revisar que se conserve el médico elegido.
5. Elegir sede, fecha y hora futuras. Mostrar el resumen y confirmar.
6. Abrir Mi cuenta, recargar y comprobar el historial. Cancelar la cita.
7. Agregar dos médicos favoritos. Arrastrar uno a otra posición y usar los botones para moverlo. Recargar.
8. Aceptar las cookies, elegir una sede en Contacto y recargar. Restablecer las preferencias y rechazar.
9. Usar la ubicación para ordenar sedes y mostrar distancias. Explicar también el mensaje de permiso denegado y la selección manual.
10. Abrir la vista móvil de 360 píxeles, usar el menú y mostrar los formularios. Comprobar también 768 y 1280 píxeles.
11. Cerrar sesión y demostrar que Mi cuenta está protegida. Abrir una dirección inexistente para mostrar el 404.

## Qué explicar en cada archivo

| Archivo                        | Explicación breve                                                                                                     |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `src/principal.ts`             | Arranca Angular, carga el componente principal y configura el enrutador.                                              |
| `src/rutas.ts`                 | Asocia cada dirección con una pantalla. `requiereSesion` comprueba el usuario antes de entrar a la cuenta o reservar. |
| `src/estructura/estructura.ts` | Agrupa el encabezado, el pie y el contenedor común. El menú se abre y se cierra con `menuAbierto`.                    |
| `src/paginas/paginas.ts`       | Define las pantallas públicas y las tarjetas reutilizables. El filtro compara `especialidadId`.                       |
| `src/compartido/catalogo.ts`   | Contiene interfaces y listas de médicos, especialidades y sedes. Los identificadores relacionan las listas.           |
| `src/compartido/datos.ts`      | Contiene tres servicios: datos de la aplicación, cookies y ubicación.                                                 |
| `src/cuenta/acceso.ts`         | Construye los formularios, valida sus campos y llama al servicio de datos.                                            |
| `src/cuenta/cuenta.ts`         | Controla la reserva, el historial y el orden de los favoritos.                                                        |
| `src/sedes/buscador.ts`        | Crea y libera el mapa, pide coordenadas y dibuja las líneas hacia las sedes.                                          |
| `src/estilos.css`              | Define colores, tamaños, clases reutilizables y cambios según el ancho de pantalla.                                   |

## Registro e ingreso

`PaginaRegistro` crea un `formulario` con nombre, correo, contraseña y confirmación. `Validators.required`, `Validators.email` y `Validators.minLength(8)` revisan los campos. `contrasenasCoinciden` compara las dos contraseñas. El HTML muestra el error junto al campo y deshabilita el botón mientras el formulario es inválido.

Al enviar, `ServicioDatos.registrarUsuario` normaliza el correo, revisa duplicados, crea una huella de la contraseña y guarda el usuario. `iniciarSesion` busca al usuario y compara esa huella. `guardarSesion` guarda su identificador y actualiza la señal `usuario`. `restaurarSesion` permite recargar sin volver a ingresar; `cerrarSesion` elimina la sesión.

La huella no es la contraseña original. La sal distingue los resultados de usuarios que escriban la misma contraseña. Esas operaciones están concentradas en `crearHuellaContrasena`.

## Reservas y favoritos

`PaginaReserva` guarda las selecciones en un formulario reactivo. `sedesDisponibles` depende del médico, y `horariosDisponibles` excluye horas pasadas y ya reservadas. La suscripción a `valueChanges` actualiza la señal `campos`; se libera al destruir el componente.

`revisarReserva` muestra el resumen. `confirmar` llama a `reservarCita`, que comprueba sesión, sede, fecha y disponibilidad antes de guardar. `obtenerMisCitas` filtra por el usuario actual. `cancelarCita` conserva el registro y cambia su estado a cancelada.

En los favoritos, `iniciarArrastre` recuerda el índice del médico. `marcarDestino` permite soltar y resalta la fila. `soltarMedico` llama a `moverFavorito`. Los botones usan ese mismo método. Se quita el elemento con `splice`, se inserta en la nueva posición y se guarda la lista del usuario.

## Cookies y ubicación

`ServicioCookies` lee, guarda y elimina cookies mediante `document.cookie`. Aceptar permite recordar la sede. Sin aceptación, la selección solo dura mientras la aplicación permanece abierta. Restablecer elimina el consentimiento y la sede recordada.

`ServicioUbicacion.obtenerPosicion` utiliza la API del navegador y devuelve una promesa con latitud y longitud. Maneja permiso denegado, ubicación no disponible y tiempo agotado.

`BuscadorSedes` espera a que Angular dibuje el contenedor mediante `afterNextRender`. Después crea el mapa con Leaflet. `sedesOrdenadas` calcula la distancia y ordena las sedes. `dibujarDistancias` añade el marcador del usuario y una línea hacia cada sede. `DestroyRef` libera el mapa al salir.

## Cambios pequeños para practicar

| Petición del docente                     | Dónde hacer el cambio                                                                                                       |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Exigir diez caracteres de contraseña     | Cambiar `Validators.minLength(8)` en `cuenta/acceso.ts` y el texto de ayuda en `cuenta/registro.html`.                      |
| Agregar un horario                       | Editar la lista `horarios` de `compartido/datos.ts`.                                                                        |
| Agregar un médico                        | Añadirlo a `medicos` en `compartido/catalogo.ts` con identificadores existentes y su fotografía en `imagenes/`.             |
| Cambiar la duración de las cookies       | Editar el valor predeterminado `segundos` de `guardarCookie`.                                                               |
| Cambiar el tiempo de espera de ubicación | Modificar `timeout: 9000` en `ServicioUbicacion`.                                                                           |
| Cambiar un mensaje al mover favoritos    | Editar `mensajeFavoritos.set(...)` en `cuenta/cuenta.ts`.                                                                   |
| Cambiar el color principal               | Editar `--color-principal` en `src/estilos.css`.                                                                            |
| Agregar una sede al mapa                 | Añadirla a `sedes` en `compartido/catalogo.ts` con latitud y longitud; relacionarla con un médico si debe aceptar reservas. |

Después de cambiar lógica o plantillas, ejecutar `npm run compilar` y repetir el recorrido afectado en el navegador. No hace falta instalar un sistema de pruebas para estos ejercicios.

## Conceptos en pocas palabras

- **Componente:** conecta una plantilla con los datos y las acciones de una pantalla o sección.
- **Servicio:** concentra una operación compartida y se obtiene con `inject`.
- **Interfaz:** describe la forma que deben tener los datos, como `Medico`, `Sede` o `Cita`.
- **Señal:** guarda un valor que Angular puede observar. `computed` calcula otro valor a partir de señales.
- **Enlace de datos:** `{{ valor }}` muestra datos; `[disabled]` cambia una propiedad; `(click)` ejecuta una acción.
- **Formulario reactivo:** sus controles y validadores se definen en TypeScript y se conectan al HTML.
- **Observable:** emite valores a lo largo del tiempo; `valueChanges` informa de los cambios del formulario.
- **Guard:** decide si una ruta puede abrirse o si se debe redirigir a otra.
- **Carga diferida:** `loadComponent` o `@defer` posponen la carga de una pantalla o sección.
- **Diseño adaptable:** una misma interfaz cambia su distribución con reglas de `@media` según el ancho disponible.

Cada integrante debe poder explicar todo el proyecto y realizar un cambio pequeño en vivo.

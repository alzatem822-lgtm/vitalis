# Vitalis en español

Proyecto de Angular para una red ficticia de sedes médicas en Manizales y Caldas. Permite buscar médicos, registrarse, ingresar, reservar citas y ordenar médicos favoritos.

**Integrantes:** Mariana y Santiago Castro Marlés (Kallst).

Esta edición está en la rama `master`. Parte del mismo proyecto de `main`, con interfaz, rutas, nombres propios del código, carpetas, comentarios y documentación en español.

## Ejecutar el proyecto

Utiliza Node.js 24 y npm 11. Abre una terminal en la carpeta del proyecto:

```sh
npm ci
npm run iniciar
```

Abre [http://localhost:4200](http://localhost:4200). Para compilar:

```sh
npm run compilar
```

También funcionan `npm start` y `npm run build`. El resultado de la compilación queda en `dist/vitalis/browser`. Las versiones exactas de las dependencias están en `package-lock.json`.

## Dónde está cada cosa

```text
src/
  principal.ts              Arranque de Angular
  rutas.ts                  Direcciones y protección de pantallas
  estilos.css               Diseño y adaptación a móvil
  index.html                Página que carga la aplicación
  compartido/
    catalogo.ts             Médicos, especialidades y sedes
    datos.ts                Usuarios, sesión, citas, favoritos, cookies y ubicación
  estructura/
    estructura.ts           Aplicación, encabezado y pie de página
    estructura.html         Contenedor común y aviso de cookies
    encabezado.html         Menú y acceso a la cuenta
    pie-pagina.html         Enlaces y suscripción de demostración
  paginas/
    paginas.ts              Pantallas públicas y tarjetas reutilizables
    inicio.html             Portada, carrusel y secciones principales
    medicos.html            Filtro de especialidades
    nosotros.html           Presentación de la clínica
    tarjetas-medicos.html   Médicos y favoritos
    tarjetas-especialidades.html
  cuenta/
    acceso.ts               Formularios de ingreso y registro
    ingreso.html
    registro.html
    cuenta.ts               Reserva, historial y orden de favoritos
    reserva.html
    cuenta.html
  sedes/
    buscador.ts             Mapa, ubicación y pantalla de contacto
    buscador.html
    contacto.html
imagenes/                   Fotografías e icono locales
```

El recorrido habitual es **evento en el HTML → método del componente → servicio → almacenamiento del navegador**. Se mantienen nueve archivos TypeScript y no se añade una estructura de pruebas unitarias.

## Nombres para entender el código

- `ServicioDatos`: registra usuarios, inicia y cierra sesión, reserva y cancela citas y guarda favoritos.
- `ServicioCookies`: guarda, lee y elimina las preferencias.
- `ServicioUbicacion`: obtiene coordenadas y maneja errores de permiso o tiempo de espera.
- `PaginaReserva`: maneja el formulario, el resumen y la confirmación de una cita.
- `PaginaCuenta`: muestra el historial y permite ordenar los favoritos.
- `BuscadorSedes`: dibuja el mapa, los marcadores y las distancias.
- Clases CSS como `contenedor`, `tarjeta-formulario`, `lista-favoritos` y `marcador-sede` describen su función.

Se conservan las palabras reservadas y API exigidas por las herramientas: `Component`, `signal`, `FormBuilder`, `Validators`, `routerLink`, `localStorage` y las opciones de Leaflet. Los nombres de configuración, atributos HTML, propiedades CSS y archivos como `package.json` también forman parte de esos contratos. Los nombres propios de personas, bibliotecas y lugares no se traducen.

## Rutas de la aplicación

| Dirección                       | Pantalla                               |
| ------------------------------- | -------------------------------------- |
| `/inicio`                       | Inicio                                 |
| `/especialidades`               | Especialidades                         |
| `/nosotros`                     | Nosotros                               |
| `/medicos`                      | Médicos                                |
| `/contacto`                     | Contacto y sedes                       |
| `/acceso/registrarse`           | Crear cuenta                           |
| `/acceso/ingresar`              | Ingresar                               |
| `/citas/reservar`               | Reservar una cita; requiere sesión     |
| `/cuenta`                       | Historial y favoritos; requiere sesión |
| Cualquier dirección inexistente | Página no encontrada                   |

Los enlaces de reserva usan parámetros como `medicoId`, `sedeId` y `especialidadId`. Si es necesario ingresar primero, `regresarA` conserva el destino.

## Relación con la rúbrica

| Requisito                                | Dónde se encuentra                                                | Cómo demostrarlo                                                                                             |
| ---------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Fidelidad al prototipo                   | `src/paginas/inicio.html`, `src/estilos.css` e `imagenes/`        | Comparar con los prototipos originales que se adjuntan a la entrega.                                         |
| Cuatro menús, rutas, enlace activo y 404 | `src/rutas.ts`, `src/estructura/encabezado.html`                  | Recorrer Especialidades, Nosotros, Médicos y Contacto; abrir una dirección inexistente.                      |
| Registro con formularios reactivos       | `src/cuenta/acceso.ts`, `registro.html`                           | Probar campos vacíos, correo inválido, contraseña corta y confirmación distinta; corregir y crear la cuenta. |
| Ingreso, sesión, cierre y guard          | `src/cuenta/acceso.ts`, `src/compartido/datos.ts`, `src/rutas.ts` | Probar contraseña incorrecta, ingresar, recargar, cerrar sesión y abrir Mi cuenta.                           |
| Buenas prácticas                         | Componentes, servicios e interfaces de `src/`                     | Explicar tipado, reutilización, carga diferida, nombres claros, variables CSS y controles accesibles.        |
| Cookies                                  | `ServicioCookies`, aviso y Contacto                               | Aceptar, seleccionar una sede, recargar y restablecer preferencias para eliminar las cookies.                |
| Geolocalización                          | `ServicioUbicacion` y `BuscadorSedes`                             | Usar la ubicación, ver distancias y manejar permiso denegado; las sedes también se eligen manualmente.       |
| Adaptación a pantallas                   | `src/estilos.css`, encabezado y formularios                       | Comprobar 360, 768 y 1280 píxeles, menú móvil y ausencia de desplazamiento horizontal.                       |
| Arrastrar y soltar                       | `src/cuenta/cuenta.ts` y `cuenta.html`                            | Agregar dos favoritos, arrastrarlos, usar los botones y recargar para comprobar el orden.                    |

Se conservan el mapa de Caldas con distancias, la reserva con resumen, la confirmación y la cancelación. Los prototipos originales siguen siendo parte de la entrega académica y deben adjuntarse por el canal indicado por el docente.

## Preparar la sustentación

La [guía de sustentación](GUIA_SUSTENTACION.md) explica los recorridos y dónde hacer los cambios habituales. Cada integrante debe poder recorrer y explicar todo el proyecto.

## Datos de demostración

Usa información ficticia. Esta edición guarda sus datos con claves en español, como `vitalis.usuarios`, `vitalis.sesion`, `vitalis.citas` y `vitalis.favoritos.<id>`. Las cookies se llaman `vitalis-consentimiento` y `vitalis-sede`.

La edición inglesa utiliza otras claves; sus cuentas de demostración se mantienen separadas y no aparecen automáticamente en esta edición. Las contraseñas se guardan como huellas PBKDF2 con sal. La aplicación no tiene servidor de autenticación, agenda compartida ni envío real de correos.

La ubicación y la criptografía requieren localhost o HTTPS. El mapa base utiliza OpenStreetMap y necesita conexión para cargar sus imágenes. Las sedes y los perfiles son ficticios; las distancias se calculan en línea recta.

## Créditos de fotografías

| Imagen         | Fuente                                                  |
| -------------- | ------------------------------------------------------- |
| Portada y Noah | [Pexels 5452293](https://www.pexels.com/photo/5452293/) |
| Equipo médico  | [Pexels 6129507](https://www.pexels.com/photo/6129507/) |
| Elina          | [Pexels 5215024](https://www.pexels.com/photo/5215024/) |
| Adam           | [Pexels 5452268](https://www.pexels.com/photo/5452268/) |
| Mia            | [Pexels 4173251](https://www.pexels.com/photo/4173251/) |
| Olivia         | [Pexels 8376277](https://www.pexels.com/photo/8376277/) |
| Liam           | [Pexels 5327656](https://www.pexels.com/photo/5327656/) |

## Historial de Git

`master` conserva los commits anteriores de Mariana y Santiago. La traducción se publica en esta rama sin integrar sus cambios en `main`. Los mensajes históricos mantienen su contenido y autoría originales.

import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  control,
  divIcon,
  LatLng,
  latLng,
  latLngBounds,
  layerGroup,
  map,
  Map as LeafletMap,
  marker,
  Marker,
  polyline,
  tileLayer,
} from 'leaflet';
import { RouterLink } from '@angular/router';
import { sedes } from '../compartido/catalogo';
import { ServicioUbicacion, ServicioCookies } from '../compartido/datos';

const limitesSedes = latLngBounds(sedes.map((sede) => latLng(sede.latitud, sede.longitud)));

@Component({
  selector: 'vitalis-buscador-sedes',
  templateUrl: './buscador.html',
})
export class BuscadorSedes {
  private readonly ubicacion = inject(ServicioUbicacion);
  private readonly contenedorMapa = viewChild.required<ElementRef<HTMLDivElement>>('areaMapa');
  private readonly marcadoresSedes = new Map<string, Marker>();
  private readonly lineasDistancia = layerGroup();
  private mapa?: LeafletMap;
  private marcadorUsuario?: Marker;
  private readonly posicionUsuario = signal<LatLng | null>(null);
  readonly cargando = signal(false);
  readonly estado = signal('');
  readonly ubicacionVisible = computed(() => this.posicionUsuario() !== null);
  readonly sedesOrdenadas = computed(() => {
    const posicionUsuario = this.posicionUsuario();
    const sedesOrdenadas = sedes.map((sede) => ({
      ...sede,
      distanciaKm: posicionUsuario
        ? posicionUsuario.distanceTo([sede.latitud, sede.longitud]) / 1000
        : null,
    }));
    return posicionUsuario
      ? sedesOrdenadas.sort(
          (primero, segundo) => (primero.distanciaKm ?? 0) - (segundo.distanciaKm ?? 0),
        )
      : sedesOrdenadas;
  });

  constructor() {
    afterNextRender(() => {
      // El mapa se crea cuando Angular ya ha dibujado su contenedor.
      const mapa = map(this.contenedorMapa().nativeElement, {
        scrollWheelZoom: false,
        zoomAnimation: false,
        zoomControl: false,
      });
      this.mapa = mapa;
      control.zoom({ zoomInTitle: 'Acercar', zoomOutTitle: 'Alejar' }).addTo(mapa);
      mapa.attributionControl.setPrefix(
        '<a href="https://leafletjs.com" title="Biblioteca de mapas interactivos">Leaflet</a>',
      );
      mapa.on('popupopen', (evento) => {
        const botonCerrar = evento.popup.getElement()?.querySelector('.leaflet-popup-close-button');
        botonCerrar?.setAttribute('aria-label', 'Cerrar información');
        botonCerrar?.setAttribute('title', 'Cerrar información');
      });
      this.mostrarTodasLasSedes();
      this.lineasDistancia.addTo(mapa);

      tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution:
          '&copy; colaboradores de <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(mapa);

      const icono = divIcon({ className: 'marcador-sede', iconSize: [18, 18] });
      for (const sede of sedes) {
        const etiqueta = document.createElement('span');
        etiqueta.textContent = sede.nombre + ' · Sede de demostración · ' + sede.direccion;
        const marcador = marker([sede.latitud, sede.longitud], { icon: icono, title: sede.nombre })
          .bindPopup(etiqueta)
          .addTo(mapa);
        this.marcadoresSedes.set(sede.id, marcador);
      }
    });
    // Se libera el mapa al salir para no acumular eventos ni marcadores.
    inject(DestroyRef).onDestroy(() => {
      this.mapa?.remove();
      this.mapa = undefined;
    });
  }

  mostrarTodasLasSedes() {
    this.mapa?.closePopup();
    const limites = latLngBounds(limitesSedes.getSouthWest(), limitesSedes.getNorthEast());
    if (this.marcadorUsuario) limites.extend(this.marcadorUsuario.getLatLng());
    this.mapa?.fitBounds(limites, { padding: [24, 24], animate: false });
  }

  mostrarSede(id: string) {
    const marcador = this.marcadoresSedes.get(id);
    if (!marcador) return;

    this.mapa?.setView(marcador.getLatLng(), 14, { animate: false });
    marcador.openPopup();
    this.contenedorMapa().nativeElement.scrollIntoView({ block: 'nearest' });
  }

  async buscarUbicacion() {
    this.cargando.set(true);
    this.estado.set('Esperando tu ubicación…');
    try {
      const { latitud, longitud } = await this.ubicacion.obtenerPosicion();
      const posicionUsuario = latLng(latitud, longitud);
      this.posicionUsuario.set(posicionUsuario);
      this.dibujarDistancias(posicionUsuario);
      this.estado.set('Las sedes están ordenadas por distancia en línea recta desde tu ubicación.');
    } catch (mensajeError) {
      this.estado.set(
        mensajeError instanceof Error
          ? mensajeError.message
          : 'No fue posible obtener tu ubicación.',
      );
    } finally {
      this.cargando.set(false);
    }
  }

  private dibujarDistancias(posicionUsuario: LatLng) {
    if (!this.mapa) return;

    this.lineasDistancia.clearLayers();
    this.marcadorUsuario?.remove();
    const icono = divIcon({ className: 'marcador-usuario', iconSize: [16, 16] });
    this.marcadorUsuario = marker(posicionUsuario, {
      icon: icono,
      title: 'Tu ubicación',
      zIndexOffset: 100,
    })
      .bindPopup('Tu ubicación aproximada')
      .addTo(this.mapa);

    // Cada línea une la posición del usuario con una sede del catálogo.
    for (const sede of this.sedesOrdenadas()) {
      const marcador = this.marcadoresSedes.get(sede.id);
      if (!marcador || sede.distanciaKm === null) continue;

      const distancia = sede.distanciaKm.toFixed(1) + ' km en línea recta';
      const etiqueta = document.createElement('span');
      etiqueta.textContent =
        sede.nombre + ' · Sede de demostración · ' + sede.direccion + ' · ' + distancia;
      marcador.setPopupContent(etiqueta);

      polyline([posicionUsuario, marcador.getLatLng()], {
        className: 'linea-distancia',
        color: '#1766c7',
        weight: 3,
        dashArray: '6 8',
      })
        .bindPopup(etiqueta.cloneNode(true) as HTMLElement)
        .addTo(this.lineasDistancia);
    }

    this.mostrarTodasLasSedes();
  }
}

@Component({ imports: [RouterLink, BuscadorSedes], templateUrl: './contacto.html' })
export class PaginaContacto {
  private readonly preferencias = inject(ServicioCookies);
  readonly sedes = sedes;
  readonly sedeSeleccionada = computed(() =>
    sedes.find((sede) => sede.id === this.preferencias.sede()),
  );

  seleccionarSede(id: string) {
    this.preferencias.recordarSede(id);
  }
}

export interface Especialidad {
  id: string;
  nombre: string;
  descripcion: string;
  icono: string;
}

export interface Sede {
  id: string;
  nombre: string;
  direccion: string;
  latitud: number;
  longitud: number;
}

export interface Medico {
  id: string;
  nombreCompleto: string;
  especialidad: string;
  especialidadId: string;
  sedesIds: string[];
}

export const especialidades: Especialidad[] = [
  {
    id: 'cardiologia',
    nombre: 'Cardiología',
    descripcion: 'Evaluación personalizada y cuidado continuo de tu corazón.',
    icono: '♥',
  },
  {
    id: 'diagnostico',
    nombre: 'Diagnóstico',
    descripcion: 'Exámenes precisos para orientarte en el siguiente paso.',
    icono: '◎',
  },
  {
    id: 'cirugia',
    nombre: 'Cirugía',
    descripcion: 'Atención quirúrgica especializada desde la consulta hasta la recuperación.',
    icono: '✦',
  },
  {
    id: 'atencion-primaria',
    nombre: 'Atención primaria y primeros auxilios',
    descripcion: 'Cuidado diario para tu familia y atención oportuna de lesiones leves.',
    icono: '✚',
  },
];

// Ambos mapas usan las mismas coordenadas de las sedes de demostración.
export const sedes: Sede[] = [
  {
    id: 'manizales',
    nombre: 'Vitalis Manizales',
    direccion: 'Manizales, Caldas',
    latitud: 5.06854,
    longitud: -75.51836,
  },
  {
    id: 'bajo-tablazo',
    nombre: 'Vitalis Bajo Tablazo',
    direccion: 'Bajo Tablazo, Manizales',
    latitud: 5.02839,
    longitud: -75.53699,
  },
  {
    id: 'villamaria',
    nombre: 'Vitalis Villamaría',
    direccion: 'Villamaría, Caldas',
    latitud: 5.04459,
    longitud: -75.51543,
  },
  {
    id: 'chinchina',
    nombre: 'Vitalis Chinchiná',
    direccion: 'Chinchiná, Caldas',
    latitud: 4.98327,
    longitud: -75.60288,
  },
  {
    id: 'salamina',
    nombre: 'Vitalis Salamina',
    direccion: 'Salamina, Caldas',
    latitud: 5.40676,
    longitud: -75.48634,
  },
  {
    id: 'riosucio',
    nombre: 'Vitalis Riosucio',
    direccion: 'Riosucio, Caldas',
    latitud: 5.42106,
    longitud: -75.70277,
  },
  {
    id: 'manzanares',
    nombre: 'Vitalis Manzanares',
    direccion: 'Manzanares, Caldas',
    latitud: 5.25282,
    longitud: -75.15542,
  },
];

const nombresSedesAnteriores: Record<string, string> = {
  chico: 'Sede Chicó',
  usaquen: 'Sede Usaquén',
  teusaquillo: 'Sede Teusaquillo',
};

export function nombreSede(id: string) {
  return sedes.find((sede) => sede.id === id)?.nombre ?? nombresSedesAnteriores[id];
}

export const medicos: Medico[] = [
  {
    id: 'elina',
    nombreCompleto: 'Dr. Elina Josh',
    especialidad: 'Cardióloga',
    especialidadId: 'cardiologia',
    sedesIds: ['manizales', 'bajo-tablazo', 'salamina'],
  },
  {
    id: 'adam',
    nombreCompleto: 'Dr. Adam View',
    especialidad: 'Cirujano',
    especialidadId: 'cirugia',
    sedesIds: ['manizales', 'villamaria', 'riosucio'],
  },
  {
    id: 'mia',
    nombreCompleto: 'Dr. Mia Mike',
    especialidad: 'Pediatra',
    especialidadId: 'atencion-primaria',
    sedesIds: ['bajo-tablazo', 'villamaria', 'chinchina'],
  },
  {
    id: 'noah',
    nombreCompleto: 'Dr. Noah Ellis',
    especialidad: 'Radiólogo',
    especialidadId: 'diagnostico',
    sedesIds: ['manizales', 'chinchina', 'manzanares'],
  },
  {
    id: 'olivia',
    nombreCompleto: 'Dr. Olivia Reed',
    especialidad: 'Cardióloga',
    especialidadId: 'cardiologia',
    sedesIds: ['manizales', 'salamina', 'riosucio'],
  },
  {
    id: 'liam',
    nombreCompleto: 'Dr. Liam Stone',
    especialidad: 'Médico familiar',
    especialidadId: 'atencion-primaria',
    sedesIds: [
      'manizales',
      'bajo-tablazo',
      'villamaria',
      'chinchina',
      'salamina',
      'riosucio',
      'manzanares',
    ],
  },
];

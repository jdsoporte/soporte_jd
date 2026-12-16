// Tipos de cámara de la página de seguridad electrónica. Los dibujos (viewBox 64) los usan la página y la ilustración de los grabadores.
export const glifos: Record<string, string> = {
  domo: '<path d="M8 46h48"/><path d="M16 46a16 16 0 0 1 32 0"/><circle cx="32" cy="41" r="5"/><circle cx="32" cy="41" r="1.6"/><path d="M32 22v-6"/>',
  anti: '<path d="M32 5 51 12v16c0 13-8.5 22-19 27C21.5 50 13 41 13 28V12z"/><path d="M21 36h22"/><path d="M23 36a9 9 0 0 1 18 0"/><circle cx="32" cy="32.5" r="2.6"/>',
  bala: '<path d="M10 12v40"/><path d="M10 28h11"/><rect x="21" y="22" width="30" height="15" rx="5"/><path d="M19 19h27"/><circle cx="51" cy="29.5" r="3"/>',
  ptz: '<path d="M32 10v8"/><path d="M18 42a14 14 0 0 1 28 0"/><path d="M16 42h32"/><circle cx="32" cy="37" r="4"/><path d="M8 54c12 6 36 6 48 0"/><path d="M8 54l1-6M8 54l6 1M56 54l-1-6M56 54l-6 1"/>',
  pez: '<circle cx="32" cy="32" r="21"/><circle cx="32" cy="32" r="12"/><circle cx="32" cy="32" r="4"/><path d="M13 22c10 6 28 6 38 0"/><path d="M13 42c10-6 28-6 38 0"/>',
  wifi: '<rect x="13" y="36" width="38" height="16" rx="7"/><circle cx="32" cy="44" r="4"/><path d="M32 36v-5"/><path d="M22 24a14 14 0 0 1 20 0"/><path d="M26 28a8 8 0 0 1 12 0"/>',
};

export interface TipoCamara { id: string; n: string; g: string; d: string; ideal: string; pts?: string[] }
export const tipos: TipoCamara[] = [
  { id: 'domo', n: 'Domo', g: 'domo', d: 'Discreta: no se nota hacia dónde apunta. Se instala en techos y aleros, en interiores y exteriores.', ideal: 'tiendas, oficinas, pasillos y fachadas donde quieres discreción.' },
  {
    id: 'anti', n: 'Antivandálica', g: 'anti',
    d: 'Un domo con carcasa reforzada para los lugares donde pueden golpearla o intentar moverla. Se elige cuando la cámara queda expuesta.',
    ideal: 'calles, fachadas, parqueaderos, escaleras y entradas donde pueden golpearla.',
    pts: [
      'Resistencia al impacto: el índice IK10 equivale a un golpe de 20 julios, como una masa de 5 kg que cae desde 40 cm.',
      'Protección contra polvo y agua: IP66 resiste polvo y chorros fuertes de agua; IP67 aguanta una inmersión temporal.',
      'Se instala fuera del alcance de la mano, con la base bien fijada y el cable protegido por tubo o canaleta.',
    ],
  },
  { id: 'bala', n: 'Bala', g: 'bala', d: 'Forma alargada y buen alcance. Muy común en fachadas, patios y parqueaderos.', ideal: 'fachadas, patios y parqueaderos, para ver lejos en una dirección.' },
  { id: 'ptz', n: 'PTZ', g: 'ptz', d: 'Gira, se inclina y acerca la imagen (pan, tilt y zoom) y se controla desde el grabador o la aplicación. Cubre áreas amplias con una sola cámara.', ideal: 'parqueaderos, patios y áreas abiertas donde alguien sigue lo que pasa.' },
  { id: 'pez', n: 'Ojo de pez', g: 'pez', d: 'Lente panorámico que ve todo un espacio con una sola cámara. La aplicación endereza la imagen para que se vea natural.', ideal: 'salones, bodegas, oficinas y locales de un solo ambiente.' },
  { id: 'wifi', n: 'WiFi', g: 'wifi', d: 'Se conecta a tu red inalámbrica y se maneja desde la aplicación. Práctica para casas y negocios pequeños; necesita corriente eléctrica cerca.', ideal: 'casas y negocios pequeños, con buena señal de WiFi.' },
];

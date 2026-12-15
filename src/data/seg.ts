// Datos de la página de seguridad electrónica y redes (se usan en el HTML visible y en los datos estructurados).
export const SITE = 'https://soportejd.com';
export const URL_SEG = `${SITE}/seguridad-electronica/`;
export const WA_NUM = '573016537553';
export const wa = (t: string) => `https://wa.me/${WA_NUM}?text=${encodeURIComponent(t)}`;

// Los 30 municipios del departamento de Córdoba (Montería es la capital).
export const municipios = [
  'Montería', 'Ayapel', 'Buenavista', 'Canalete', 'Cereté', 'Chimá', 'Chinú', 'Ciénaga de Oro', 'Cotorra',
  'La Apartada', 'Lorica', 'Los Córdobas', 'Momil', 'Montelíbano', 'Moñitos', 'Planeta Rica', 'Pueblo Nuevo',
  'Puerto Escondido', 'Puerto Libertador', 'Purísima', 'Sahagún', 'San Andrés de Sotavento', 'San Antero',
  'San Bernardo del Viento', 'San Carlos', 'San José de Uré', 'San Pelayo', 'Tierralta', 'Tuchín', 'Valencia',
];

export interface Servicio { id: string; href: string; icon: string; t: string; d: string; tipo: string; desc: string }
export const servicios: Servicio[] = [
  { id: 'camaras', href: '#camaras', icon: 'cctv', t: 'Cámaras de seguridad', d: 'Hikvision, Dahua y EZVIZ. Sistemas con DVR, NVR o XVR y cámaras WiFi, con acceso desde el celular.', tipo: 'Instalación de cámaras de seguridad (CCTV e IP)', desc: 'Diseño, instalación, configuración y reparación de circuitos de cámaras Hikvision, Dahua y EZVIZ, con grabación y acceso remoto desde el celular.' },
  { id: 'cableado', href: '#cableado', icon: 'cable', t: 'Cableado estructurado', d: 'Puntos de red de datos y voz con patch panel, rack y rotulado, listos para computadores, cámaras, teléfonos y WiFi.', tipo: 'Cableado estructurado de datos y voz', desc: 'Instalación de cableado estructurado de datos y voz: puntos de red, patch panel, rack y switch.' },
  { id: 'videoporteros', href: '#videoporteros', icon: 'door', t: 'Videoporteros', d: 'Ve quién llama, habla y abre la puerta desde el monitor interior o desde el celular.', tipo: 'Instalación de videoporteros', desc: 'Instalación y configuración de videoporteros con monitor interior y con aplicación en el celular.' },
  { id: 'cantoneras', href: '#cantoneras', icon: 'key', t: 'Cantoneras y control de acceso', d: 'Cantoneras eléctricas y cerraduras electromagnéticas que se activan con videoportero, botón, teclado o lector.', tipo: 'Instalación de cantoneras eléctricas y control de acceso', desc: 'Instalación de cantoneras eléctricas, cerraduras electromagnéticas y accesorios de control de acceso para puertas.' },
  { id: 'alarmas', href: '#alarmas', icon: 'siren', t: 'Alarmas', d: 'Sistemas alámbricos, inalámbricos o mixtos con sensores, sirena y batería de respaldo.', tipo: 'Instalación de alarmas alámbricas e inalámbricas', desc: 'Instalación de sistemas de alarma alámbricos, inalámbricos y mixtos para casas, locales y empresas.' },
  { id: 'planta', href: '#telefonia', icon: 'headset', t: 'Plantas telefónicas', d: 'Planta telefónica (PBX) para una sede: extensiones internas y líneas externas en un solo sistema.', tipo: 'Instalación de plantas telefónicas (PBX)', desc: 'Instalación y configuración de plantas telefónicas (PBX) para una sede, con extensiones internas y líneas externas.' },
  { id: 'ip', href: '#telefonia-ip', icon: 'phonecall', t: 'Telefonía IP', d: 'Teléfonos IP y aplicaciones en el celular o el computador, con la voz viajando por tu red de datos.', tipo: 'Instalación de telefonía IP (VoIP)', desc: 'Telefonía IP: teléfonos IP, softphones y troncales SIP sobre la red de datos de la empresa.' },
  { id: 'mas', href: '#mas', icon: 'wrench', t: 'Y mucho más', d: 'Redes WiFi, UPS, servidores, equipos de cómputo y reparación o ampliación de lo que ya tienes instalado.', tipo: 'Redes WiFi, UPS y soporte técnico', desc: 'Redes WiFi, mantenimiento de UPS y servidores, equipos de cómputo, y reparación o ampliación de sistemas instalados.' },
];

export const faqs = [
  { q: '¿Qué marcas de cámaras de seguridad instalan en Montería?', a: 'Trabajamos con Hikvision, Dahua y EZVIZ, en las referencias que cada proyecto necesite: sistemas con grabador (DVR, NVR o XVR) y cámaras WiFi. Te ayudamos a elegir según el lugar, lo que quieres ver y tu presupuesto.' },
  { q: '¿Puedo ver las cámaras desde el celular?', a: 'Sí. Hikvision usa la aplicación Hik-Connect, Dahua usa DMSS y EZVIZ tiene su propia aplicación. Con ellas ves las cámaras en vivo, reproduces grabaciones y recibes notificaciones, siempre que el sistema tenga conexión a Internet.' },
  { q: '¿Qué es el cableado estructurado y para qué sirve?', a: 'Es un sistema ordenado de cableado de datos y voz: cada punto de red llega por un cable UTP a un patch panel en el rack, rotulado y listo para conectarse al switch. Es la base de los computadores, las cámaras IP, los teléfonos IP y el WiFi. La norma limita el cable instalado en la pared a 90 metros por punto, y el canal completo a 100 metros.' },
  { q: '¿Qué diferencia hay entre una alarma alámbrica y una inalámbrica?', a: 'En la alámbrica los sensores se conectan al panel con cable; en la inalámbrica funcionan con baterías y se comunican por radio. La inalámbrica es más fácil de instalar, pero sus baterías se deben cambiar cada cierto tiempo. También hay sistemas mixtos: cable en los puntos críticos e inalámbrico donde pasar cable no es práctico.' },
  { q: '¿Qué es una cantonera eléctrica?', a: 'Es la pieza del marco de la puerta (contrachapa) con un mecanismo eléctrico: cuando recibe un pulso libera el pestillo y la puerta se abre sin llave. Se puede activar desde un videoportero, un botón, un teclado o un lector, y existen versiones que quedan cerradas o abiertas cuando falta la energía.' },
  { q: '¿Cómo funciona un videoportero conectado al celular?', a: 'La placa exterior tiene cámara, micrófono y pulsador. Cuando alguien llama, suena el monitor interior y, en los modelos con aplicación, la llamada también llega al celular para ver, hablar y, según el modelo, abrir la puerta. Las aplicaciones de Hikvision, Dahua y EZVIZ incluyen videoporteros.' },
  { q: '¿Qué es una planta telefónica y en qué se diferencia de la telefonía IP?', a: 'Una planta telefónica (PBX) administra las llamadas internas y externas de una sede entre sus extensiones. Puede ser analógica o IP. La telefonía IP envía la voz por la red de datos: usa teléfonos IP o aplicaciones en el celular o el computador (softphones) y se conecta a la red pública mediante troncales SIP.' },
  { q: '¿Atienden fuera de Montería, en otros municipios de Córdoba?', a: 'Sí. Trabajamos en Montería y en todo Córdoba. Escríbenos por WhatsApp con el municipio y lo que necesitas, y coordinamos la revisión técnica.' },
  { q: '¿Reparan o amplían circuitos de cámaras ya instalados?', a: 'Sí. Revisamos y reparamos circuitos existentes (cámaras, grabadores, cableado y fuentes) y los ampliamos con nuevas cámaras cuando hace falta.' },
  { q: '¿Cómo pido una cotización?', a: 'Escríbenos por WhatsApp al +57 301 653 7553 o usa el armador de esta página: eliges lo que necesitas y tu municipio, y se abre un mensaje listo para enviar. Revisamos tu caso y te enviamos una propuesta con el alcance y el valor antes de empezar.' },
];

// Armador de solución: qué se sugiere según el lugar (son sugerencias, el cliente puede cambiarlas).
export const items = [
  { id: 'camaras', t: 'Cámaras de seguridad' },
  { id: 'cableado', t: 'Cableado estructurado' },
  { id: 'videoportero', t: 'Videoportero' },
  { id: 'cantonera', t: 'Cantonera eléctrica o control de acceso' },
  { id: 'alarma', t: 'Alarma' },
  { id: 'planta', t: 'Planta telefónica' },
  { id: 'ip', t: 'Telefonía IP' },
  { id: 'wifi', t: 'Red WiFi' },
  { id: 'ups', t: 'UPS (respaldo de energía)' },
];
export const casos = [
  { id: 'casa', t: 'Casa o apartamento', icon: 'house', sug: ['camaras', 'videoportero', 'alarma', 'wifi'] },
  { id: 'local', t: 'Local o tienda', icon: 'store', sug: ['camaras', 'alarma', 'cableado', 'cantonera'] },
  { id: 'oficina', t: 'Oficina o empresa', icon: 'building', sug: ['cableado', 'camaras', 'planta', 'wifi', 'ups'] },
  { id: 'conjunto', t: 'Conjunto o edificio', icon: 'door', sug: ['videoportero', 'cantonera', 'camaras', 'cableado'] },
  { id: 'bodega', t: 'Bodega, finca o planta', icon: 'warehouse', sug: ['camaras', 'alarma', 'wifi', 'ups'] },
];

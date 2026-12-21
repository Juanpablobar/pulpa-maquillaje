// Contenido de la marca: tonos, frutas, productos, looks, servicios y tiendas.
export const CATS = [
  { id: 'labios', name: 'Labios', product: 'gajo', shades: [
    ['Pitaya', '#c9114f'], ['Guayaba', '#e0565f'], ['Cereza', '#8f0d22'], ['Mora', '#5a1437'],
    ['Mandarina', '#e2501f'], ['Níspero', '#c97a55'], ['Tamarindo', '#7c3a24'], ['Lichi', '#e58fa0']] },
  { id: 'rubor', name: 'Rubor', product: 'cachete', shades: [
    ['Durazno', '#f58a63'], ['Guayaba', '#ee5f70'], ['Frambuesa', '#cf2458'], ['Ciruela', '#93305f'],
    ['Mamey', '#d9603a'], ['Lichi', '#f295aa']] },
  { id: 'sombra', name: 'Sombra', product: 'cascara', shades: [
    ['Lima', '#8dbb2c'], ['Maracuyá', '#eeb011'], ['Uva', '#6a3a9c'], ['Arándano', '#3550a8'],
    ['Pitaya', '#d21c6a'], ['Kiwi', '#3f7a35'], ['Zapote', '#7d4630'], ['Coco', '#f1e4d6']] },
  { id: 'delineado', name: 'Delineado', product: 'semilla', shades: [
    ['Semilla', '#1c1014'], ['Cacao', '#53291b'], ['Arándano', '#24409e'], ['Hoja', '#0d6b45'],
    ['Pitaya', '#d0125c'], ['Coco', '#fff8f0']] },
  { id: 'luz', name: 'Luz', product: 'rocio', shades: [
    ['Pera', '#fff0c2'], ['Melón', '#ffd0ab'], ['Rosa', '#ffc6d6'], ['Uva blanca', '#e6f0bd']] },
  { id: 'pepitas', name: 'Pepitas', product: 'pepitas', shades: [
    ['Semilla', '#26131a'], ['Granada', '#d3123f'], ['Maracuyá', '#ffc917'], ['Kiwi', '#4c9a3a'], ['Coco', '#ffffff']] },
  { id: 'base', name: 'Base', product: 'piel', shades: [
    ['Coco 01', '#f8dcc8'], ['Coco 02', '#f2cfb4'], ['Pera 03', '#edc3a0'], ['Pera 04', '#e6b68c'],
    ['Melón 05', '#dca67c'], ['Melón 06', '#d1976b'], ['Mango 07', '#c5885a'], ['Mango 08', '#b8794c'],
    ['Mamey 09', '#a96a42'], ['Mamey 10', '#985b38'], ['Dátil 11', '#864d30'], ['Dátil 12', '#744029'],
    ['Zapote 13', '#623423'], ['Zapote 14', '#51291d'], ['Cacao 15', '#422119'], ['Cacao 16', '#341a15']] },
];

export const FINISHES = [['mate', 'Mate'], ['brillo', 'Brillo'], ['tinte', 'Tinte']];
export const LINES = [['fino', 'Fino'], ['gato', 'Gato'], ['doble', 'Doble']];

export const MODELS = [
  { id: 'lia', name: 'Lía', skin: '#c5885a', hair: '#2a1512', style: 'rizos', iris: '#5b3217', top: '#0c5a3d' },
  { id: 'noor', name: 'Noor', skin: '#e6b68c', hair: '#1d1114', style: 'largo', iris: '#3b2414', top: '#ffce2b' },
  { id: 'amara', name: 'Amara', skin: '#623423', hair: '#170d0d', style: 'mono', iris: '#2c1509', top: '#ff7a3d' },
  { id: 'sol', name: 'Sol', skin: '#f2cfb4', hair: '#b4431c', style: 'bob', iris: '#3f7a55', top: '#5a1437' },
  { id: 'teo', name: 'Teo', skin: '#a96a42', hair: '#22130f', style: 'corto', iris: '#4a2a12', top: '#c9114f' },
];

export const FRUITS = [
  { id: 'pitaya', name: 'Pitaya', c: '#d4145a', rind: '#d4145a', flesh: '#fff', kind: 'puntos', a: 'Pita', z: 'taya' },
  { id: 'guayaba', name: 'Guayaba', c: '#f0606c', rind: '#a9c93f', flesh: '#ff8a8f', kind: 'centro', a: 'Guaya', z: 'yaba' },
  { id: 'maracuya', name: 'Maracuyá', c: '#f5a800', rind: '#6b2450', flesh: '#ffc917', kind: 'pulpa', a: 'Mara', z: 'cuyá' },
  { id: 'mandarina', name: 'Mandarina', c: '#ee5a1c', rind: '#f47a1f', flesh: '#ff9838', kind: 'gajos', a: 'Manda', z: 'rina' },
  { id: 'mora', name: 'Mora', c: '#4b1038', rind: '#4b1038', flesh: '#6d1c50', kind: 'bayas', a: 'Mo', z: 'mora' },
  { id: 'tamarindo', name: 'Tamarindo', c: '#6d3018', rind: '#a8683a', flesh: '#6d3018', kind: 'hueso', a: 'Tama', z: 'rindo' },
  { id: 'kiwi', name: 'Kiwi', c: '#5f9a2c', rind: '#7a5230', flesh: '#9ccc3c', kind: 'kiwi', a: 'Ki', z: 'kiwi' },
  { id: 'coco', name: 'Coco', c: '#fff1e6', rind: '#5d3a26', flesh: '#fff', kind: 'coco', a: 'Coco', z: 'coco' },
];

export const PRODUCTS = [
  { id: 'gajo', cat: 'labios', name: 'Gajo', what: 'Labial en barra', price: 16, bg: '#ffb9b6', text: 'Cremoso al pasar, mate a los dos minutos.' },
  { id: 'cachete', cat: 'rubor', name: 'Cachete', what: 'Rubor en crema', price: 18, bg: '#ffce2b', text: 'Se difumina con los dedos, sin brocha.' },
  { id: 'cascara', cat: 'sombra', name: 'Cáscara', what: 'Sombra líquida', price: 14, bg: '#cfe58a', text: 'Una capa para teñir, dos para que se note.' },
  { id: 'semilla', cat: 'delineado', name: 'Semilla', what: 'Delineador de punta fina', price: 12, bg: '#ff9a62', text: 'Punta de fieltro flexible de 0,3 mm.' },
  { id: 'rocio', cat: 'luz', name: 'Rocío', what: 'Iluminador en gotas', price: 19, bg: '#f7a3bd', text: 'Solo, o dos gotas dentro de tu base.' },
  { id: 'piel', cat: 'base', name: 'Piel', what: 'Base ligera, 16 tonos', price: 24, bg: '#ffe3cf', text: 'Cobertura media que deja ver las pecas.' },
  { id: 'pepitas', cat: 'pepitas', name: 'Pepitas', what: 'Semillas adhesivas', price: 8, bg: '#a9d9c0', text: 'Cuarenta por hoja, para pegar bajo los ojos.' },
  { id: 'medida', cat: 'labios', name: 'A medida', what: 'Tu mezcla de la licuadora', price: 22, bg: '#ff7f86', text: 'Hacemos la barra con el color que mezclaste.', blend: true },
];

const L = (labios, f, rubor, sombra, line, d, luz, pep) => ({
  labios: { c: labios, i: .85, on: true, f }, rubor: { c: rubor, i: .6, on: true },
  sombra: { c: sombra || '#7d4630', i: .7, on: !!sombra }, delineado: { c: line || '#1c1014', i: 1, on: !!line, d: d || 'fino' },
  luz: { c: luz || '#fff0c2', i: .6, on: !!luz }, pepitas: { c: pep || '#26131a', i: 1, on: !!pep },
  base: { c: '#dca67c', i: .35, on: false } });
export const LOOKS = [
  { name: 'Puesto de jugos', model: 'lia', note: 'Pitaya, maracuyá y pepitas', look: L('#c9114f', 'brillo', '#ee5f70', '#eeb011', '#1c1014', 'gato', '#fff0c2', '#ffffff') },
  { name: 'Lunes sin café', model: 'noor', note: 'Tinte y rubor, tres minutos', look: L('#e0565f', 'tinte', '#f58a63', null, null, null, '#ffd0ab', null) },
  { name: 'Uva a medianoche', model: 'amara', note: 'Sombra uva, labio mora', look: L('#5a1437', 'brillo', '#93305f', '#6a3a9c', '#1c1014', 'gato', '#ffc6d6', null) },
  { name: 'Huerto', model: 'sol', note: 'Lima con delineado doble', look: L('#e2501f', 'mate', '#f58a63', '#8dbb2c', '#0d6b45', 'doble', null, '#4c9a3a') },
  { name: 'Hueso de mamey', model: 'teo', note: 'Todo en tonos tierra', look: L('#7c3a24', 'mate', '#d9603a', '#7d4630', '#53291b', 'fino', '#ffd0ab', null) },
];

export const SERVICES = [
  { id: 'evento', name: 'Maquillaje para evento', min: 60, price: 45, text: 'Llegas con la cara lavada y sales con todo puesto. Incluye retoque para el bolso.' },
  { id: 'clase', name: 'Clase uno a uno', min: 75, price: 38, text: 'Traes lo que ya tienes en casa y aprendes a usarlo en tu propia cara.' },
  { id: 'novias', name: 'Bodas, con prueba previa', min: 120, price: 160, text: 'Una prueba en tienda y el día de la boda donde nos digas.' },
  { id: 'video', name: 'Asesoría por videollamada', min: 25, price: 0, text: 'Te ayudamos a elegir tono mientras te pruebas el espejo.' },
];

export const STORES = [
  { id: 'cdmx', city: 'Ciudad de México', addr: 'Calle Guayaba 118, Roma Norte', tel: '+52 55 555 0118', tz: 'America/Mexico_City', open: 11, close: 20, extra: 'Barra de mezclas en vivo' },
  { id: 'bog', city: 'Bogotá', addr: 'Carrera Mora 9-40, Chapinero', tel: '+57 1 555 0140', tz: 'America/Bogota', open: 10, close: 19, extra: 'Cabina para clases' },
  { id: 'med', city: 'Medellín', addr: 'Circular Mandarina 73, Laureles', tel: '+57 4 555 0173', tz: 'America/Bogota', open: 10, close: 20, extra: 'Terraza y barra de jugos' },
  { id: 'mad', city: 'Madrid', addr: 'Calle del Níspero 6, Malasaña', tel: '+34 555 010 006', tz: 'Europe/Madrid', open: 11, close: 21, extra: 'Rellenado de envases' },
];

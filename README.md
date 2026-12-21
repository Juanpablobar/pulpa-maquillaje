# Pulpa

Sitio de una marca ficticia de maquillaje con color de fruta. En línea: https://juanpablobar.github.io/pulpa-maquillaje/

- **Espejo en vivo:** labios, rubor, sombra, delineado, luz, pepitas y base sobre una modelo ilustrada, una foto o la cámara. La cara se detecta con [MediaPipe Face Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker) dentro del navegador; la imagen no se envía a ningún servidor.
- **Licuadora:** mezcla frutas y crea un tono propio que se prueba al momento.
- **Productos, looks, bolsa, citas y tiendas** de demostración. No hay cobros ni reservas reales.

## Usarlo en tu equipo

No necesita compilación, solo un servidor local:

```
python -m http.server 8123
```

Abre http://localhost:8123. La cámara solo funciona en `localhost` o con HTTPS.

## Dónde está cada cosa

| Archivo | Contenido |
| --- | --- |
| `js/data.js` | Tonos, productos, precios, looks, servicios y tiendas |
| `js/art.js` | Ilustraciones SVG de caras, frutas y envases |
| `js/mirror.js` | Cámara, detección de la cara y maquillaje en canvas |
| `js/app.js` | Interacción de la página |

## Segunda propuesta

[Casa Grana](https://juanpablobar.github.io/pulpa-maquillaje/casa-grana/), una marca ficticia de lujo, está en la carpeta `casa-grana/`.

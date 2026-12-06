# Catálogos estelares

Subconjuntos generados a partir de los datos públicos de [d3-celestial](https://github.com/ofrohn/d3-celestial/tree/master/data):

- `brightStars.json`: estrellas con magnitud ≤ 4,5 (~920), con RA y declinación en grados (J2000), más una etiqueta opcional.
- `constellationLines.json`: segmentos de las 88 constelaciones, con vértices `[RA (grados), Dec (grados)]` (RA puede ser negativa al cruzar el origen).
- `constellationInfo.json`: identificador IAU de 3 letras, nombre en español, nombre latino y centro aproximado.

Los datos originales son un derivado de catálogos astronómicos de dominio público (Yale Bright Star Catalogue / HIP). Se guardan localmente para que el mapa funcione sin peticiones de red.

Para regenerarlos, descargar los JSON indicados y filtrar por magnitud; las coordenadas se redondean a 4 decimales.

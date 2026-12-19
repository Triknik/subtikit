# SubtiKit

Convierte y ajusta archivos de subtítulos SRT y WebVTT directamente en tu navegador. No se suben archivos ni se necesita una cuenta.

## Usar

Abre `index.html` en un navegador moderno, carga un archivo `.srt` o `.vtt` (o pega el contenido), elige el formato de salida y ajusta el desfase en segundos. Un valor positivo retrasa los subtítulos; uno negativo los adelanta. Después, copia o descarga el resultado.

## Desarrollo

No hay dependencias de terceros ni proceso de compilación. Para ejecutar las pruebas:

```sh
npm test
```

## Privacidad

Todo el procesamiento ocurre localmente en el navegador. Los archivos seleccionados no se transmiten a ningún servidor.

## Licencia

MIT

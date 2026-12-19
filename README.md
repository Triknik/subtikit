# SubtiKit

Convierte y ajusta archivos de subtítulos SRT y WebVTT directamente en tu navegador. No se suben archivos ni se necesita una cuenta.

## Probar localmente

Desde esta carpeta inicia un servidor local:

```sh
python3 -m http.server 8000
```

Después abre `http://localhost:8000` en un navegador moderno. Carga un archivo `.srt` o `.vtt` (o pega el contenido), elige el formato de salida y ajusta el desfase en segundos. Un valor positivo retrasa los subtítulos; uno negativo los adelanta. Después, copia o descarga el resultado.

## Publicar con GitHub Pages

En el repositorio, ve a **Settings → Pages → Build and deployment** y selecciona **GitHub Actions** como origen. El flujo de trabajo de este repositorio publicará el sitio después del siguiente `push`; la URL será `https://triknik.github.io/subtikit/`.

## Desarrollo

No hay dependencias de terceros ni proceso de compilación. Para ejecutar las pruebas:

```sh
npm test
```

## Privacidad

Todo el procesamiento ocurre localmente en el navegador. Los archivos seleccionados no se transmiten a ningún servidor.

## Licencia

MIT

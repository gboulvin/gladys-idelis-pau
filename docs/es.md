# Idelis Pau

Lleva la red urbana de Pau (Idelis) a Gladys. Esta primera versión sigue en tiempo real las estaciones de bicis compartidas **IDEcycle** de Pau, a partir de los datos abiertos del operador (feed GBFS). No hace falta cuenta ni clave API; la integración usa la nube.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Idelis Pau** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración**. El único ajuste es el **intervalo de actualización** (mínimo 60 segundos, 120 por defecto). El botón **Probar el feed de IDEcycle** comprueba que los datos abiertos son accesibles y muestra el número de estaciones y bicis.

## Uso

Inicie una búsqueda desde la pestaña **Descubrimiento**: se ofrecen todas las estaciones de la red. Añada las que quiera. Cada estación es un dispositivo con dos sensores: **Bicis disponibles** y **Plazas libres**, con historial.

## Escenas y paneles

- **Disparadores**: _Estación vacía_, _Bicis disponibles de nuevo_ y _Estación llena_. Se disparan una vez por cambio (no en cada lectura) y se pueden filtrar por estación. Variables: `station`, `bikes`, `docks`.
- **Acción**: _Leer la disponibilidad de una estación_ lee una estación en directo y devuelve `bikes`, `docks` y `renting` (estación abierta) a las siguientes acciones de la escena.
- **Widget**: _Estación de bicis_ muestra las bicis y las plazas libres de la estación elegida y si está abierta.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-idelis-pau/issues). Servicio limitado a Francia (Pau).

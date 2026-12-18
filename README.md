# BrokerTune

Extensión para Chrome, Brave y otros navegadores basados en Chromium que mejora la interfaz de **Quotex** y
**Pocket Option**: vistas sin distracciones, un tema más oscuro, atajos de teclado y avisos. Antes se llamaba Quotex tools.

![Quotex con la vista Solo gráfico y el popup de BrokerTune abierto](store/screenshot-1-quotex-popup.png)

No opera por ti, no da señales y no recopila datos.

## Funciones

Todo está desactivado al instalarla. Cada broker guarda sus propios ajustes.

| Función | Quotex | Pocket Option | Qué hace |
|---|:-:|:-:|---|
| Vista Limpia | ✓ | ✓ | Oculta la barra lateral y el sentimiento del mercado. Se puede seguir operando. |
| Vista Solo gráfico | ✓ | ✓ | Deja solo el gráfico y los activos abiertos. |
| Oscuro profundo | ✓ | ✓ | Un tema más oscuro que el del broker. |
| Ocultar sentimiento | ✓ | ✓ | Oculta la barra con el porcentaje de traders en cada dirección. |
| Cambiar de activo | ✓ | ✓ | Abre los activos con el teclado. |
| Cambiar temporalidad | ✓ | ✓ | Cambia la temporalidad del gráfico con el teclado. |
| Menú de clic derecho | ✓ | ✓ | Copiar el gráfico como imagen, herramientas de dibujo, borrar todos los dibujos y ajustes del broker. |
| Expirar al cierre de vela | ✓ | | Pone la expiración en hora de cierre, para que coincida con el final de la vela de 1 minuto. |
| Bloquear últimos 30 s | ✓ | | Desactiva comprar y vender en los últimos 30 segundos de la vela de 1 minuto. |
| Avisar cambio de payout | ✓ | ✓ | Avisa cuando cambia el porcentaje de pago del activo abierto. |
| Abrir activo desde avisos | ✓ | | Al hacer clic en una notificación de precio, abre su activo. |
| Capturas de operaciones | ✓ | ✓ | Guarda una imagen del gráfico al cerrar cada operación, con su resultado, para copiarla desde el clic derecho. |

### Atajos

| Teclas | Acción |
|---|---|
| `Ctrl` + `1`–`9` | Abre ese activo de la lista |
| `Ctrl` + `←` / `→` | Activo anterior o siguiente |
| `Alt` + `1`–`9` | 5s, 10s, 15s, 30s, 1m, 2m, 3m, 5m y 10m |
| `Alt` + `←` / `→` | Temporalidad anterior o siguiente |

## Uso

- **Popup:** al pulsar el icono de la extensión se abre con el broker de la pestaña actual. Arriba se puede cambiar de
  broker. Al pasar el ratón por una función se explica qué hace.
- **Novedades:** tras una actualización con cambios, el icono muestra un punto y el popup un aviso que abre la página de
  novedades. También se abre pulsando el número de versión del popup.
- **Pantalla completa:** como ahí no se ve la barra del navegador, aparece un botón abajo a la derecha que abre los
  mismos controles.

### Detalles a tener en cuenta

- **Oscuro profundo** se apoya en el tema oscuro del broker. Si tienes otro, la extensión abre los ajustes un momento
  para cambiarlo, y vuelve al tuyo al desactivarlo.
- **Avisar cambio de payout** solo vigila el activo abierto. En Quotex no funciona con la vista Solo gráfico.
- **Capturas de operaciones** solo guarda las de la sesión: se borran al recargar la página. Captura solo el gráfico
  (no el saldo) y solo si la pestaña está visible cuando cierra la operación. En Pocket Option, si cierran varias a la
  vez con el panel de operaciones cerrado, se guarda una sola captura con el resultado conjunto.
- **Copiar gráfico** solo aparece al hacer clic derecho sobre el gráfico. La imagen lleva arriba el activo con sus
  iconos, la temporalidad, el payout, los indicadores y la hora, y deja fuera lo que el broker pone encima del gráfico.
  Las capturas de operaciones usan la misma cabecera, con el resultado.
- **Menú de clic derecho** se abre en cualquier parte de la página de operar, salvo en los campos de texto. En Pocket
  Option, las herramientas se dibujan en el precio actual y luego se pueden arrastrar.
- Los brokers cambian su web a menudo. Si algo deja de funcionar, abre un
  [issue](https://github.com/dagamdev/broker-tune/issues) indicando el broker y la función.

## Instalación para desarrollo

No hay dependencias ni paso de compilación.

1. Clona el repositorio.
2. Abre `chrome://extensions` (o `brave://extensions`) y activa el **modo desarrollador**.
3. Pulsa **Cargar descomprimida** y elige la carpeta del proyecto.

Después de cambiar el código, pulsa recargar en la ficha de la extensión. Las pestañas abiertas de los brokers se
actualizan solas.

Para saber cómo está hecha, arreglarla cuando un broker cambie o añadir otro, consulta la
[guía de desarrollo](docs/development.md). La web de la extensión está en `site/` y se explica en la misma guía.

## Privacidad y permisos

La extensión no envía datos a ningún servidor propio ni de terceros. Los ajustes se guardan solo en el navegador.

| Permiso | Para qué |
|---|---|
| `storage` | Guardar las funciones activas y el tema de cada broker. |
| `scripting` | Activarse en las pestañas que ya estaban abiertas al instalarla o actualizarla. |
| `quotex.com`, `qxbroker.com` y `pocketoption.com` | Modificar la interfaz de esas páginas. `qxbroker.com` es el dominio anterior de Quotex. |

## Aviso

BrokerTune es un proyecto independiente de [Dagamdev](https://github.com/dagamdev). No está afiliado a Quotex ni a Pocket
Option, ni respaldado por ellos. Operar con opciones binarias puede hacerte perder todo el dinero invertido.

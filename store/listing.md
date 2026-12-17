# Ficha de la Chrome Web Store

Se publica como actualización de la ficha de **Quotex tools**.

El paquete se genera como explica la [guía de desarrollo](../docs/development.md#publicar-una-versión).

## Descripción

Sigue el estilo de la ficha de Quotex tools 2.10.13: emoji, nombre de la función y una frase.

```text
BrokerTune es una extensión diseñada para mejorar la experiencia de trading en Quotex y Pocket Option, agregando herramientas que hacen la plataforma más cómoda, rápida y limpia para operar. Antes se llamaba Quotex Tools.

Activa solo las funciones que necesites: cada broker guarda sus propios ajustes.

Características principales (Quotex y Pocket Option)

🧹 Vista Limpia
Oculta la barra lateral y el sentimiento del mercado para reducir distracciones y dejar más espacio para el gráfico. Puedes seguir operando.

🧪 Vista Solo gráfico (Backtesting)
Oculta casi todos los paneles del broker dejando solo el gráfico y los activos abiertos. Ideal para análisis o backtesting visual.

🌙 Oscuro profundo
Aplica un tema aún más oscuro al broker para reducir el brillo y mejorar la concentración durante el trading.

📉 Ocultar sentimiento del mercado
Oculta la barra que muestra el porcentaje de traders en cada dirección.

⌨️ Atajos de teclado para activos
Permite abrir los activos de la lista usando atajos de teclado.

⏳ Atajos para temporalidades
Permite cambiar la temporalidad del gráfico usando atajos de teclado.

🖥️ Panel en pantalla completa
Añade un botón para cambiar las funciones sin salir de la pantalla completa.

Solo en Quotex

⏱️ Expiración al cierre de vela
Ajusta automáticamente el tiempo de expiración a la finalización de la vela de 1m.

🔒 Bloqueo en los últimos 30s de vela
Deshabilita los botones de compra y venta durante los últimos 30 segundos de la vela actual para evitar operar en la siguiente vela, solo para la temporalidad de 1m.

⚠️ Cambio de payout
Notifica cuando cambia el porcentaje de pago del activo abierto.

🔔 Navegar desde notificaciones
Permite hacer clic en las notificaciones de precio para abrir automáticamente el activo donde se generó la alerta.

🖱️ Menú contextual avanzado
Reemplaza el menú de clic derecho del gráfico por uno personalizado con herramientas de dibujo y accesos rápidos.

📸 Capturas de operaciones
Guarda una imagen del gráfico al cerrar cada operación, con el activo, la dirección y el resultado, lista para copiar y compartir.

Beneficios:
- Interfaz de trading más limpia
- Una sola extensión para Quotex y Pocket Option
- Configuración automática de expiración (Quotex)
- Menos distracciones mientras operas
- Mejor enfoque en el gráfico

Privacidad:
BrokerTune no recopila ni envía datos. Tus ajustes se guardan solo en tu navegador.

Nota:
Esta extensión es una herramienta independiente diseñada para mejorar la experiencia de usuario en las plataformas Quotex y Pocket Option. No está afiliada ni es oficial de Quotex ni de Pocket Option. No opera por ti ni da señales o consejos de inversión.
```

## Novedades de la 3.0.0

> Quotex tools ahora es BrokerTune.
> • Funciona en quotex.com, el nuevo dominio de Quotex.
> • Compatible con Pocket Option.
> • Nuevo popup: más pequeño, con las funciones agrupadas y las teclas a la vista.
> • Se conservan los ajustes que ya tenías.
> • Chrome puede pedirte que aceptes el acceso a los nuevos sitios.

## Prácticas de privacidad

**Propósito único**

> Mejorar la interfaz web de los brokers Quotex y Pocket Option: ocultar paneles, aplicar un tema oscuro y añadir atajos de teclado y avisos.

**storage**

> Guarda en el navegador las funciones que el usuario activa en cada broker y el tema que tenía.

**scripting**

> Activa la extensión en las pestañas de Quotex y Pocket Option que ya estaban abiertas al instalarla o actualizarla, para que el usuario no tenga que recargarlas.

**Acceso a quotex.com, qxbroker.com y pocketoption.com**

> La extensión solo funciona en las webs de Quotex (quotex.com y qxbroker.com, su dominio anterior) y Pocket Option (pocketoption.com). Necesita acceso a esas páginas para aplicar las funciones que el usuario activa: ocultar paneles, cambiar el tema, añadir atajos de teclado y mostrar avisos. No accede a ningún otro sitio ni recopila o envía datos.

**Código remoto:** no se usa.

**Uso de datos:** no se recopila ningún tipo de datos.

## Imágenes

La tienda admite cinco capturas como máximo.

| Archivo | Uso |
|---|---|
| `screenshot-1-quotex.png` | Captura, 1280×800 |
| `screenshot-2-pocket-option.png` | Captura, 1280×800 |
| `screenshot-3-functions.png` | Captura, 1280×800 |
| `screenshot-4-pocket-option-clean.png` | Captura, 1280×800 |
| `screenshot-5-fullscreen-panel.png` | Captura, 1280×800 |
| `promo-tile.png` | Imagen promocional pequeña, 440×280 |
| `../icons/icon-128.png` | Icono de la tienda |

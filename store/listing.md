# Ficha de la Chrome Web Store

Se publica como actualización de la ficha de **Quotex tools**.

## Paquete

Con los cambios ya en un commit, desde la carpeta del proyecto:

```powershell
git archive --format=zip -o "..\BrokerTune v3.0.0.zip" HEAD
```

El paquete no incluye `.git` ni esta carpeta. Antes de cada publicación hay que subir `version` en `manifest.json`.

## Descripción

> BrokerTune mejora la interfaz de Quotex y Pocket Option para que te concentres en el gráfico. Activa solo las funciones que necesites: cada broker guarda sus propios ajustes.
>
> EN LOS DOS BROKERS
> • Vista Limpia: oculta la barra lateral y el sentimiento del mercado. Puedes seguir operando.
> • Vista Solo gráfico: deja solo el gráfico y los activos abiertos. Ideal para análisis o backtesting.
> • Oscuro profundo: un tema más oscuro que el del broker.
> • Ocultar el sentimiento del mercado.
> • Atajos de teclado para cambiar de activo y de temporalidad.
>
> SOLO EN QUOTEX
> • Expiración al cierre de vela.
> • Bloqueo de compra y venta en los últimos 30 segundos de la vela de 1 minuto.
> • Aviso cuando cambia el payout del activo abierto.
> • Abrir el activo desde las notificaciones de precio.
> • Menú de clic derecho con herramientas de dibujo.
>
> PRIVACIDAD
> BrokerTune no recopila ni envía datos. Tus ajustes se guardan solo en tu navegador.
>
> BrokerTune es un proyecto independiente de Dagamdev. No está afiliado a Quotex ni a Pocket Option, ni respaldado por ellos. No opera por ti ni da señales o consejos de inversión.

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

> La extensión modifica la interfaz de estas páginas. qxbroker.com es el dominio anterior de Quotex.

**Código remoto:** no se usa.

**Uso de datos:** no se recopila ningún tipo de datos.

## Imágenes

| Archivo | Uso |
|---|---|
| `screenshot-1-quotex.png` | Captura, 1280×800 |
| `screenshot-2-pocket-option.png` | Captura, 1280×800 |
| `screenshot-3-functions.png` | Captura, 1280×800 |
| `promo-tile.png` | Imagen promocional pequeña, 440×280 |
| `../icons/icon-128.png` | Icono de la tienda |

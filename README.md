# espacio-cohete

Tema espacial animado para la app de escritorio de Claude (pestaña Code), de [xPcLoL](https://github.com/xPcLoL).

![Vista previa del fondo](docs/preview.png)

- La Tierra bajo el cuadro de texto, la Luna con su halo y el espacio detrás del chat.
- Estrellas que titilan y estrellas fugaces.
- Un cohete pixel-art con humo que despega cada vez que envías un mensaje.
- Tus mensajes en una burbuja azul y las respuestas como texto, sin recuadro.

## Instalar

En la app de escritorio: pulsa **+** junto al cuadro de texto, luego **Plugins**, **Add marketplace** con `xPcLoL/espacio-cohete` y después **Add plugin**.

En una sesión de terminal (responde `y` para añadir el catálogo y elige el ámbito):

```
/plugin install espacio-cohete --marketplace xPcLoL/espacio-cohete
```

Desde una consola:

```
claude plugin install espacio-cohete --marketplace xPcLoL/espacio-cohete
```

Después, cierra la app del todo y vuelve a abrirla. El tema aparece unos segundos después de abrir un chat.

## Ten en cuenta

- Solo se ve dentro de los chats de Code, no en la pantalla de «Nueva sesión».
- En Windows hace falta tener activados los efectos de transparencia.
- Con «Reducir movimiento», o si la gráfica no puede con la animación, se ve un dibujo fijo sin cohete.
- Probado en Windows 11.
- El mod no envía nada fuera ni lee tus mensajes: al enviar solo lanza el cohete.

## Licencia

MIT, salvo `hooks/make-colors.js` y `hooks/make-colors.d.ts`: son archivos auxiliares que Claude Code proporciona para copiar en los mods, incluidos sin cambios, y pertenecen a sus autores.

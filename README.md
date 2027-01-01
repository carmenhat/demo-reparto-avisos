# Demo: reparto de avisos

Cada aviso va a la persona que lleva a ese cliente. Y cuando no está claro de quién es, el sistema no adivina: lo aparta y dice por qué.

**[Abrir la demo](https://carmenhat.github.io/demo-reparto-avisos/#es)** · [README in English](README.en.md)

![Ocho avisos se reparten: cinco llegan a su persona y tres pasan a revisión](docs/img/recorrido.gif)

> Hecha desde cero, con una gestoría y unos clientes inventados. No contiene código, datos ni nombres de ninguna empresa.

## El problema

Repartir avisos es fácil cuando traen el número fiscal. Pero unos traen el nombre a medias, otros un nombre que nadie ha apuntado y otros no dicen ni de quién son. Equivocarse de persona es peor que no repartirlo.

## Qué se puede hacer

- **Repartir la bandeja** y ver por qué cada aviso acaba donde acaba.
- **Cambiar el directorio**: apuntar otro nombre de un cliente o quitar a quien lo lleva.
- **Ver esperar a un aviso** que no dice de quién es, hasta que llega otro que sí lo dice.
- **Probar dos fallos** que me han pasado, con la regla de antes y la de ahora.

## Cómo decide

```mermaid
flowchart TD
    A[Aviso] --> B{¿De quién es?<br/>número fiscal, nombre,<br/>otros nombres, nombre corto}
    B -->|un cliente| C{¿Quién lo lleva?}
    B -->|dos clientes| R[A mano,<br/>con el motivo]
    B -->|ninguno| R
    C -->|alguien| D[A esa persona]
    C -->|nadie, pero alguien coordina| E[A quien coordina]
    C -->|nadie| R
```

Prueba de lo más seguro a lo menos seguro y se para en lo primero que encuentra. Si encajan dos clientes, no elige.

El que solo trae un número de expediente espera hasta 48 horas a otro con el mismo número. Si no llega, pasa a una persona.

## Lo que falló

| Fallo | Qué lo para |
|---|---|
| Quien envía los correos añade un número al asunto | La regla ya no exige que el asunto acabe justo ahí |
| El mismo documento llega varias veces, cada una con su identificador | Se compara el número de la factura, no el del correo |

Cada caso ejecuta las dos versiones de la regla; el resultado no está escrito de antemano.

## Qué hay aquí

| Archivo | Qué hace |
|---|---|
| [`src/route.js`](src/route.js) | Las reglas: de quién es, a quién va y cuándo se espera. **Es lo que merece la pena leer** |
| [`src/office.js`](src/office.js) | La gestoría inventada, sus clientes y los avisos |
| [`src/failures.js`](src/failures.js) | Los dos fallos, con la regla de antes y la de ahora |
| [`src/app.js`](src/app.js) | La pantalla |
| [`src/texts.js`](src/texts.js) | Los textos, en español e inglés |
| [`tests/route.test.js`](tests/route.test.js) | Doce pruebas |
| [`docs/DECISIONES.md`](docs/DECISIONES.md) | Por qué está hecho así, y en qué se diferencia del de verdad |

## Stack

HTML, CSS y JavaScript, sin dependencias ni compilación. Se publica con GitHub Pages.

Para verla en local, abre `index.html`. Para ejecutar las pruebas hace falta Node.js 18 o posterior:

```
node --test
```

## Qué no es

No envía correos ni lee ninguna bandeja. Enseña cómo se decide, no cómo se conecta.

Última actualización: 01/01/2027

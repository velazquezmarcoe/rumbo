# Rumbo

App creada por velazquezmarcoe con asistencia de IA.

Dos juegos gratis para compartir la Biblia en familia o con amigos. Autor: Marco E. Velazquez.

- **Rumbo al arca:** trivia bíblica por temas y niveles, de 1 a 10 jugadores (`sitio/arca`).
- **Rumbo y Propósito:** viaje familiar de 21 días (`sitio/viaje`).

`sitio/` es la web completa. `android/` arma las apps para celular y Google TV con esos mismos archivos. Cada cambio en `main` publica la web (`publicar.yml`). `tienda.yml` arma los archivos para Google Play.

El correo de contacto se carga en la variable `RUMBO_CORREO` del repositorio.

Las preguntas están en `sitio/arca/preguntas.js` y las usan los dos juegos.

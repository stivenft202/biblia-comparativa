# Biblia Comparativa (piloto v0.1.0)

App de escritorio para leer la Biblia en español y, en la versión completa,
comparar cada versículo en el renglón de abajo con inglés (King James),
griego (Textus Receptus, Nuevo Testamento) y hebreo (Westminster Leningrad,
Antiguo Testamento).

## Piloto actual

- 4 libros en español Reina-Valera 1909 (dominio público): Génesis, Salmos,
  Juan y Romanos. Texto embebido, funciona sin internet.
- Buscador por palabra y por referencia (ej. `Juan 3:16`).
- Tocar un versículo: favorito, nota personal, resaltado de colores,
  copiar con referencia y escuchar con la voz del sistema.
- Tema claro/oscuro, tamaño de letra ajustable, versículo del día.
- Comparación en otros idiomas: interfaz preparada, llega en la versión completa.
- Botón **ACTUALIZACIONES**: descarga la nueva versión desde GitHub Releases,
  se cierra, instala y reabre sola. Solo se descarga una vez.

## Desarrollo

```bash
npm install
npm start
npm test
npm run package:win
```

Las releases se publican con etiquetas `v*` (GitHub Actions compila el ZIP
portable de Windows y lo adjunta a la release).

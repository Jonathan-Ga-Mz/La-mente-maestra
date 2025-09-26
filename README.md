
# La Mente Maestra (VS Code/Web)

Juego digital para 7 jugadores enfocado en habilidades de pensamiento. Incluye:
- Carátula / portada integrada
- Tablero digital (42 casillas) con casillas especiales
- Dado y ruleta digitales
- Cartas de 4 categorías fáciles (Lógico, Memoria, Creatividad, Estrategia)
- Marcadores y fin de juego automático (50 puntos o 15 rondas)

## Cómo ejecutar
1. Abre la carpeta `La_Mente_Maestra` en VS Code.
2. Instala la extensión **Live Server** (Ritwick Dey) o usa cualquier servidor estático.
3. Clic derecho en `index.html` → **Open with Live Server** (o abre `index.html` en tu navegador).

## Cómo jugar
- Configura los 7 nombres.
- En cada turno: Lanza el dado → si caes en casilla especial, gira la ruleta → responde carta.
- Aciertos suman 10 puntos automáticamente.
- Gana quien alcance 50 puntos o al terminar la ronda 15, el mayor puntaje.

## Personalización
- Edita `cards.json` para agregar más preguntas o cambiar puntos.
- Cambia colores en `style.css` (variables :root).
- Ajusta el tamaño del tablero y casillas especiales en `app.js` (BOARD_SIZE, SPECIAL_CELLS).

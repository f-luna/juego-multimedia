# Catcher Game - Juego de Atrapar Objetos

Un juego 2D desarrollado con Phaser donde debes atrapar objetos buenos y evitar los malos.

## Características

- **Movimiento horizontal del jugador**: Controla el personaje con las flechas del teclado o A/D
- **Objetos buenos (verdes)**: Suman +10 puntos
- **Objetos malos (rojos)**: Restan -1 vida
- **Sistema de vidas**: Empiezas con 3 vidas
- **Sistema de puntaje**: Acumula la mayor cantidad de puntos posible
- **Dificultad progresiva**: Cada 15 segundos aumenta la velocidad y frecuencia de los objetos
- **Efectos visuales**: Animaciones y feedback visual al atrapar objetos

## Cómo ejecutar el juego

1. Asegúrate de estar en la carpeta del proyecto:
   ```bash
   cd catcher-game
   ```

2. Inicia el servidor local:
   ```bash
   npm start
   ```

3. El juego se abrirá automáticamente en tu navegador en `http://localhost:8080`

## Controles

- **Flechas Izquierda/Derecha** o **A/D**: Mover el jugador
- **ESPACIO**: Reiniciar el juego (cuando termina)

## Objetivo

Atrapa la mayor cantidad de objetos verdes posible mientras evitas los objetos rojos. El juego termina cuando pierdes todas tus vidas.

## Tecnologías

- Phaser 3.80.1
- JavaScript ES6
- HTML5/CSS3

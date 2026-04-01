// Configuración del juego
const configuracion = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game',
    backgroundColor: '#2d2d44',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: {
        preload: precargar,
        create: crear,
        update: actualizar
    }
};

// Variables globales del juego
let jugador;
let objetosBuenos;
let objetosMalos;
let puntuacion = 0;
let vidas = 3;
let textoPuntuacion;
let textoVidas;
let textoFinJuego;
let textoDificultad;
let juegoTerminado = false;
let tiempoGeneracion = 0;
let tasaGeneracion = 1500; // milisegundos
let velocidadCaida = 150;
let dificultad = 1;
let teclasFlechas;
let teclaA;
let teclaD;

const juego = new Phaser.Game(configuracion);

/**
 * Precarga recursos del juego - Se ejecuta una vez al inicio
 * Crea todas las texturas gráficas que necesitamos
 */
function precargar() {
    // Crear gráficos proceduralmente (no necesitamos imágenes externas)
    crearGraficoJugador(this);
    crearGraficoObjetoBueno(this);
    crearGraficoObjetoMalo(this);
}

/**
 * Crea el gráfico del jugador (cesta azul)
 * @param {Phaser.Scene} escena - La escena actual del juego
 */
function crearGraficoJugador(escena) {
    const graficos = escena.add.graphics();

    // Dibujar un personaje (cesta/jugador)
    graficos.fillStyle(0x4a90e2, 1);
    graficos.fillRect(0, 0, 60, 10);
    graficos.fillStyle(0x357abd, 1);
    graficos.fillTriangle(0, 10, 30, 40, 60, 10);

    graficos.generateTexture('jugador', 60, 40);
    graficos.destroy();
}

/**
 * Crea el gráfico del objeto bueno (círculo verde)
 * @param {Phaser.Scene} escena - La escena actual del juego
 */
function crearGraficoObjetoBueno(escena) {
    const graficos = escena.add.graphics();

    // Objeto bueno (estrella verde)
    graficos.fillStyle(0x2ecc71, 1);
    graficos.fillCircle(15, 15, 15);
    graficos.fillStyle(0x27ae60, 1);
    graficos.fillCircle(15, 15, 10);

    graficos.generateTexture('objetoBueno', 30, 30);
    graficos.destroy();
}

/**
 * Crea el gráfico del objeto malo (bomba roja)
 * @param {Phaser.Scene} escena - La escena actual del juego
 */
function crearGraficoObjetoMalo(escena) {
    const graficos = escena.add.graphics();

    // Objeto malo (bomba roja)
    graficos.fillStyle(0xe74c3c, 1);
    graficos.fillCircle(15, 15, 15);
    graficos.fillStyle(0xc0392b, 1);
    graficos.fillRect(12, 0, 6, 10);

    graficos.generateTexture('objetoMalo', 30, 30);
    graficos.destroy();
}

/**
 * Crea todos los elementos iniciales del juego - Se ejecuta una vez después de precargar
 * Inicializa el jugador, objetos, controles, textos y configuraciones
 */
function crear() {
    // Crear el jugador
    jugador = this.physics.add.sprite(400, 550, 'jugador');
    jugador.setCollideWorldBounds(true);
    jugador.body.setSize(60, 30);

    // Crear grupos de objetos
    objetosBuenos = this.physics.add.group();
    objetosMalos = this.physics.add.group();

    // Configurar controles
    teclasFlechas = this.input.keyboard.createCursorKeys();
    teclaA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    teclaD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);

    // Texto de puntuación
    textoPuntuacion = this.add.text(16, 16, 'PUNTOS: 0', {
        fontSize: '24px',
        fill: '#fff',
        fontFamily: 'Arial',
        fontStyle: 'bold'
    });

    // Texto de vidas
    textoVidas = this.add.text(16, 50, 'VIDAS: 3', {
        fontSize: '24px',
        fill: '#fff',
        fontFamily: 'Arial',
        fontStyle: 'bold'
    });

    // Texto de dificultad
    textoDificultad = this.add.text(650, 16, 'NIVEL: 1', {
        fontSize: '20px',
        fill: '#ffd700',
        fontFamily: 'Arial',
        fontStyle: 'bold'
    });

    // Colisiones
    this.physics.add.overlap(jugador, objetosBuenos, recogerObjetoBueno, null, this);
    this.physics.add.overlap(jugador, objetosMalos, recogerObjetoMalo, null, this);

    // Timer para aumentar dificultad
    this.time.addEvent({
        delay: 15000, // cada 15 segundos
        callback: aumentarDificultad,
        callbackScope: this,
        loop: true
    });
}

/**
 * Actualiza el juego en cada frame - Se ejecuta constantemente (60 veces por segundo)
 * Controla el movimiento del jugador, genera objetos y limpia objetos fuera de pantalla
 * @param {number} tiempo - Tiempo transcurrido desde que inició el juego
 */
function actualizar(tiempo) {
    if (juegoTerminado) {
        return;
    }

    // Movimiento del jugador
    if (teclasFlechas.left.isDown || teclaA.isDown) {
        jugador.setVelocityX(-350);
    } else if (teclasFlechas.right.isDown || teclaD.isDown) {
        jugador.setVelocityX(350);
    } else {
        jugador.setVelocityX(0);
    }

    // Generar objetos
    if (tiempo > tiempoGeneracion) {
        generarObjeto(this);
        tiempoGeneracion = tiempo + tasaGeneracion;
    }

    // Eliminar objetos fuera de pantalla
    objetosBuenos.children.entries.forEach(objeto => {
        if (objeto.y > 620) {
            objeto.destroy();
        }
    });

    objetosMalos.children.entries.forEach(objeto => {
        if (objeto.y > 620) {
            objeto.destroy();
        }
    });
}

/**
 * Genera un objeto aleatorio (bueno o malo) en una posición aleatoria
 * 70% de probabilidad de ser bueno, 30% de ser malo
 * @param {Phaser.Scene} escena - La escena actual del juego
 */
function generarObjeto(escena) {
    const x = Phaser.Math.Between(30, 770);
    const esBueno = Math.random() > 0.3; // 70% buenos, 30% malos

    if (esBueno) {
        const bueno = objetosBuenos.create(x, -30, 'objetoBueno');
        bueno.setVelocityY(velocidadCaida);
    } else {
        const malo = objetosMalos.create(x, -30, 'objetoMalo');
        malo.setVelocityY(velocidadCaida);
    }
}

/**
 * Se ejecuta cuando el jugador atrapa un objeto bueno
 * Suma 10 puntos y muestra un efecto visual verde
 * @param {Phaser.Physics.Arcade.Sprite} jugador - El sprite del jugador
 * @param {Phaser.Physics.Arcade.Sprite} objeto - El objeto bueno atrapado
 */
function recogerObjetoBueno(jugador, objeto) {
    objeto.destroy();
    puntuacion += 10;
    textoPuntuacion.setText('PUNTOS: ' + puntuacion);

    // Efecto visual
    const destello = this.add.circle(objeto.x, objeto.y, 20, 0x2ecc71, 0.8);
    this.tweens.add({
        targets: destello,
        alpha: 0,
        scale: 2,
        duration: 300,
        onComplete: () => destello.destroy()
    });
}

/**
 * Se ejecuta cuando el jugador toca un objeto malo
 * Resta 1 vida, muestra efecto visual rojo y termina el juego si no quedan vidas
 * @param {Phaser.Physics.Arcade.Sprite} jugador - El sprite del jugador
 * @param {Phaser.Physics.Arcade.Sprite} objeto - El objeto malo tocado
 */
function recogerObjetoMalo(jugador, objeto) {
    objeto.destroy();
    vidas--;
    textoVidas.setText('VIDAS: ' + vidas);

    // Efecto visual de daño
    const destello = this.add.circle(objeto.x, objeto.y, 20, 0xe74c3c, 0.8);
    this.tweens.add({
        targets: destello,
        alpha: 0,
        scale: 2,
        duration: 300,
        onComplete: () => destello.destroy()
    });

    // Flash rojo en el jugador
    this.tweens.add({
        targets: jugador,
        alpha: 0.3,
        duration: 100,
        yoyo: true,
        repeat: 2
    });

    if (vidas <= 0) {
        finDelJuego(this);
    }
}

/**
 * Aumenta la dificultad del juego cada 15 segundos
 * Incrementa la velocidad de caída y la frecuencia de aparición de objetos
 * Muestra un mensaje visual en pantalla
 */
function aumentarDificultad() {
    dificultad++;
    textoDificultad.setText('NIVEL: ' + dificultad);

    // Aumentar velocidad de caída
    velocidadCaida += 25;

    // Reducir tiempo entre objetos (mínimo 500ms)
    tasaGeneracion = Math.max(500, tasaGeneracion - 100);

    // Efecto visual de nivel
    const subirNivel = this.add.text(400, 300, 'NIVEL ' + dificultad, {
        fontSize: '48px',
        fill: '#ffd700',
        fontFamily: 'Arial',
        fontStyle: 'bold'
    });
    subirNivel.setOrigin(0.5);

    this.tweens.add({
        targets: subirNivel,
        scale: 1.5,
        alpha: 0,
        duration: 2000,
        onComplete: () => subirNivel.destroy()
    });
}

/**
 * Termina el juego cuando el jugador pierde todas sus vidas
 * Pausa la física, muestra mensaje de Game Over y permite reiniciar con ESPACIO
 * @param {Phaser.Scene} escena - La escena actual del juego
 */
function finDelJuego(escena) {
    juegoTerminado = true;

    // Detener física
    escena.physics.pause();

    // Cambiar color del jugador a rojo
    jugador.setTint(0xff0000);

    // Mensaje de Game Over
    textoFinJuego = escena.add.text(400, 250, 'GAME OVER', {
        fontSize: '64px',
        fill: '#ff0000',
        fontFamily: 'Arial',
        fontStyle: 'bold'
    });
    textoFinJuego.setOrigin(0.5);

    const textoPuntuacionFinal = escena.add.text(400, 320, 'Puntuación Final: ' + puntuacion, {
        fontSize: '32px',
        fill: '#fff',
        fontFamily: 'Arial'
    });
    textoPuntuacionFinal.setOrigin(0.5);

    const textoReiniciar = escena.add.text(400, 380, 'Presiona ESPACIO para reiniciar', {
        fontSize: '24px',
        fill: '#ffd700',
        fontFamily: 'Arial'
    });
    textoReiniciar.setOrigin(0.5);

    // Animación de parpadeo
    escena.tweens.add({
        targets: textoReiniciar,
        alpha: 0.3,
        duration: 500,
        yoyo: true,
        repeat: -1
    });

    // Reiniciar con ESPACIO
    escena.input.keyboard.once('keydown-SPACE', () => {
        escena.scene.restart();
        reiniciarJuego();
    });
}

/**
 * Reinicia todas las variables del juego a sus valores iniciales
 * Se ejecuta cuando el jugador presiona ESPACIO después de Game Over
 */
function reiniciarJuego() {
    puntuacion = 0;
    vidas = 3;
    dificultad = 1;
    tasaGeneracion = 1500;
    velocidadCaida = 150;
    juegoTerminado = false;
    tiempoGeneracion = 0;
}

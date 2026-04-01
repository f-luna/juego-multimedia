// Configuración del juego
const config = {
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
        preload: preload,
        create: create,
        update: update
    }
};

// Variables globales del juego
let player;
let goodObjects;
let badObjects;
let score = 0;
let lives = 3;
let scoreText;
let livesText;
let gameOverText;
let difficultyText;
let isGameOver = false;
let spawnTimer = 0;
let spawnRate = 1500; // milisegundos
let fallSpeed = 150;
let difficulty = 1;
let cursors;
let keyA;
let keyD;

const game = new Phaser.Game(config);

function preload() {
    // Crear gráficos proceduralmente (no necesitamos imágenes externas)
    createPlayerGraphic(this);
    createGoodObjectGraphic(this);
    createBadObjectGraphic(this);
}

function createPlayerGraphic(scene) {
    const graphics = scene.add.graphics();

    // Dibujar un personaje (cesta/jugador)
    graphics.fillStyle(0x4a90e2, 1);
    graphics.fillRect(0, 0, 60, 10);
    graphics.fillStyle(0x357abd, 1);
    graphics.fillTriangle(0, 10, 30, 40, 60, 10);

    graphics.generateTexture('player', 60, 40);
    graphics.destroy();
}

function createGoodObjectGraphic(scene) {
    const graphics = scene.add.graphics();

    // Objeto bueno (estrella verde)
    graphics.fillStyle(0x2ecc71, 1);
    graphics.fillCircle(15, 15, 15);
    graphics.fillStyle(0x27ae60, 1);
    graphics.fillCircle(15, 15, 10);

    graphics.generateTexture('goodObject', 30, 30);
    graphics.destroy();
}

function createBadObjectGraphic(scene) {
    const graphics = scene.add.graphics();

    // Objeto malo (bomba roja)
    graphics.fillStyle(0xe74c3c, 1);
    graphics.fillCircle(15, 15, 15);
    graphics.fillStyle(0xc0392b, 1);
    graphics.fillRect(12, 0, 6, 10);

    graphics.generateTexture('badObject', 30, 30);
    graphics.destroy();
}

function create() {
    // Crear el jugador
    player = this.physics.add.sprite(400, 550, 'player');
    player.setCollideWorldBounds(true);
    player.body.setSize(60, 30);

    // Crear grupos de objetos
    goodObjects = this.physics.add.group();
    badObjects = this.physics.add.group();

    // Configurar controles
    cursors = this.input.keyboard.createCursorKeys();
    keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);

    // Texto de puntuación
    scoreText = this.add.text(16, 16, 'PUNTOS: 0', {
        fontSize: '24px',
        fill: '#fff',
        fontFamily: 'Arial',
        fontStyle: 'bold'
    });

    // Texto de vidas
    livesText = this.add.text(16, 50, 'VIDAS: 3', {
        fontSize: '24px',
        fill: '#fff',
        fontFamily: 'Arial',
        fontStyle: 'bold'
    });

    // Texto de dificultad
    difficultyText = this.add.text(650, 16, 'NIVEL: 1', {
        fontSize: '20px',
        fill: '#ffd700',
        fontFamily: 'Arial',
        fontStyle: 'bold'
    });

    // Colisiones
    this.physics.add.overlap(player, goodObjects, collectGoodObject, null, this);
    this.physics.add.overlap(player, badObjects, collectBadObject, null, this);

    // Timer para aumentar dificultad
    this.time.addEvent({
        delay: 15000, // cada 15 segundos
        callback: increaseDifficulty,
        callbackScope: this,
        loop: true
    });
}

function update(time) {
    if (isGameOver) {
        return;
    }

    // Movimiento del jugador
    if (cursors.left.isDown || keyA.isDown) {
        player.setVelocityX(-350);
    } else if (cursors.right.isDown || keyD.isDown) {
        player.setVelocityX(350);
    } else {
        player.setVelocityX(0);
    }

    // Generar objetos
    if (time > spawnTimer) {
        spawnObject(this);
        spawnTimer = time + spawnRate;
    }

    // Eliminar objetos fuera de pantalla
    goodObjects.children.entries.forEach(obj => {
        if (obj.y > 620) {
            obj.destroy();
        }
    });

    badObjects.children.entries.forEach(obj => {
        if (obj.y > 620) {
            obj.destroy();
        }
    });
}

function spawnObject(scene) {
    const x = Phaser.Math.Between(30, 770);
    const isGood = Math.random() > 0.3; // 70% buenos, 30% malos

    if (isGood) {
        const good = goodObjects.create(x, -30, 'goodObject');
        good.setVelocityY(fallSpeed);
    } else {
        const bad = badObjects.create(x, -30, 'badObject');
        bad.setVelocityY(fallSpeed);
    }
}

function collectGoodObject(player, object) {
    object.destroy();
    score += 10;
    scoreText.setText('PUNTOS: ' + score);

    // Efecto visual
    const flash = this.add.circle(object.x, object.y, 20, 0x2ecc71, 0.8);
    this.tweens.add({
        targets: flash,
        alpha: 0,
        scale: 2,
        duration: 300,
        onComplete: () => flash.destroy()
    });
}

function collectBadObject(player, object) {
    object.destroy();
    lives--;
    livesText.setText('VIDAS: ' + lives);

    // Efecto visual de daño
    const flash = this.add.circle(object.x, object.y, 20, 0xe74c3c, 0.8);
    this.tweens.add({
        targets: flash,
        alpha: 0,
        scale: 2,
        duration: 300,
        onComplete: () => flash.destroy()
    });

    // Flash rojo en el jugador
    this.tweens.add({
        targets: player,
        alpha: 0.3,
        duration: 100,
        yoyo: true,
        repeat: 2
    });

    if (lives <= 0) {
        gameOver(this);
    }
}

function increaseDifficulty() {
    difficulty++;
    difficultyText.setText('NIVEL: ' + difficulty);

    // Aumentar velocidad de caída
    fallSpeed += 25;

    // Reducir tiempo entre objetos
    spawnRate = Math.max(500, spawnRate - 100);

    // Efecto visual de nivel
    const levelUp = this.add.text(400, 300, 'NIVEL ' + difficulty, {
        fontSize: '48px',
        fill: '#ffd700',
        fontFamily: 'Arial',
        fontStyle: 'bold'
    });
    levelUp.setOrigin(0.5);

    this.tweens.add({
        targets: levelUp,
        scale: 1.5,
        alpha: 0,
        duration: 2000,
        onComplete: () => levelUp.destroy()
    });
}

function gameOver(scene) {
    isGameOver = true;

    // Detener física
    scene.physics.pause();

    // Cambiar color del jugador
    player.setTint(0xff0000);

    // Mensaje de Game Over
    gameOverText = scene.add.text(400, 250, 'GAME OVER', {
        fontSize: '64px',
        fill: '#ff0000',
        fontFamily: 'Arial',
        fontStyle: 'bold'
    });
    gameOverText.setOrigin(0.5);

    const finalScoreText = scene.add.text(400, 320, 'Puntuación Final: ' + score, {
        fontSize: '32px',
        fill: '#fff',
        fontFamily: 'Arial'
    });
    finalScoreText.setOrigin(0.5);

    const restartText = scene.add.text(400, 380, 'Presiona ESPACIO para reiniciar', {
        fontSize: '24px',
        fill: '#ffd700',
        fontFamily: 'Arial'
    });
    restartText.setOrigin(0.5);

    // Animación de parpadeo
    scene.tweens.add({
        targets: restartText,
        alpha: 0.3,
        duration: 500,
        yoyo: true,
        repeat: -1
    });

    // Reiniciar con ESPACIO
    scene.input.keyboard.once('keydown-SPACE', () => {
        scene.scene.restart();
        resetGame();
    });
}

function resetGame() {
    score = 0;
    lives = 3;
    difficulty = 1;
    spawnRate = 1500;
    fallSpeed = 150;
    isGameOver = false;
    spawnTimer = 0;
}

  // Elementos del DOM
        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        const scoreElement = document.getElementById('score');
        const levelElement = document.getElementById('level');
        const highScoreElement = document.getElementById('high-score');
        const startBtn = document.getElementById('startBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const resetBtn = document.getElementById('resetBtn');
        const restartBtn = document.getElementById('restartBtn');
        const gameOverScreen = document.getElementById('gameOver');
        const finalScoreElement = document.getElementById('finalScore');
        const levelButtons = document.querySelectorAll('.level-btn');
        const colorOptions = document.querySelectorAll('.color-option');
        const bgImageUrlInput = document.getElementById('bgImageUrl');
        const applyBgBtn = document.getElementById('applyBgBtn');
        const upBtn = document.getElementById('upBtn');
        const leftBtn = document.getElementById('leftBtn');
        const rightBtn = document.getElementById('rightBtn');
        const downBtn = document.getElementById('downBtn');

        // Configuración del juego
        const gridSize = 20;
        let snake = [];
        let food = {};
        let direction = 'right';
        let nextDirection = 'right';
        let gameSpeed = 150;
        let score = 0;
        let level = 1;
        let highScore = localStorage.getItem('snakeHighScore') || 0;
        let gameRunning = false;
        let gameLoop;
        let bgImage = null;

        // Inicializar el juego
        function init() {
            // Establecer tamaño del canvas
            const size = Math.min(canvas.parentElement.offsetWidth, 500);
            canvas.width = size;
            canvas.height = size;
            
            // Inicializar serpiente
            snake = [
                {x: 5, y: 10},
                {x: 4, y: 10},
                {x: 3, y: 10}
            ];
            
            // Generar primera comida
            generateFood();
            
            // Actualizar puntuación alta
            highScoreElement.textContent = highScore;
            
            // Dibujar estado inicial
            draw();
        }

        // Generar comida en posición aleatoria
        function generateFood() {
            const maxX = Math.floor(canvas.width / gridSize) - 1;
            const maxY = Math.floor(canvas.height / gridSize) - 1;
            
            food = {
                x: Math.floor(Math.random() * maxX),
                y: Math.floor(Math.random() * maxY)
            };
            
            // Asegurarse de que la comida no aparece en la serpiente
            for (let segment of snake) {
                if (segment.x === food.x && segment.y === food.y) {
                    return generateFood();
                }
            }
        }

        // Dibujar el juego
        function draw() {
            // Limpiar canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Dibujar fondo si existe
            if (bgImage) {
                ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);
            } else {
                // Dibujar fondo por defecto
                ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
            
            // Dibujar serpiente
            const snakeColor = document.querySelector('.color-option.active').getAttribute('data-color');
            ctx.fillStyle = snakeColor;
            for (let i = 0; i < snake.length; i++) {
                ctx.fillRect(
                    snake[i].x * gridSize, 
                    snake[i].y * gridSize, 
                    gridSize - 1, 
                    gridSize - 1
                );
                
                // Dibujar ojos en la cabeza
                if (i === 0) {
                    ctx.fillStyle = 'white';
                    // Ojo izquierdo
                    ctx.fillRect(
                        snake[i].x * gridSize + 4, 
                        snake[i].y * gridSize + 4, 
                        3, 3
                    );
                    // Ojo derecho
                    ctx.fillRect(
                        snake[i].x * gridSize + gridSize - 7, 
                        snake[i].y * gridSize + 4, 
                        3, 3
                    );
                    ctx.fillStyle = snakeColor;
                }
            }
            
            // Dibujar comida (manzana)
            ctx.fillStyle = '#f44336';
            ctx.beginPath();
            ctx.arc(
                food.x * gridSize + gridSize/2,
                food.y * gridSize + gridSize/2,
                gridSize/2 - 1,
                0,
                Math.PI * 2
            );
            ctx.fill();
            
            // Dibujar tallo de la manzana
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(
                food.x * gridSize + gridSize/2 - 1,
                food.y * gridSize - 2,
                2,
                4
            );
        }

        // Actualizar estado del juego
        function update() {
            // Actualizar dirección
            direction = nextDirection;
            
            // Calcular nueva posición de la cabeza
            const head = {x: snake[0].x, y: snake[0].y};
            
            switch(direction) {
                case 'up': head.y--; break;
                case 'down': head.y++; break;
                case 'left': head.x--; break;
                case 'right': head.x++; break;
            }
            
            // Detectar colisiones con las paredes
            if (
                head.x < 0 || 
                head.y < 0 || 
                head.x >= canvas.width / gridSize || 
                head.y >= canvas.height / gridSize
            ) {
                gameOver();
                return;
            }
            
            // Detectar colisiones con el cuerpo
            for (let i = 0; i < snake.length; i++) {
                if (snake[i].x === head.x && snake[i].y === head.y) {
                    gameOver();
                    return;
                }
            }
            
            // Añadir nueva cabeza
            snake.unshift(head);
            
            // Comprobar si come la comida
            if (head.x === food.x && head.y === food.y) {
                // Aumentar puntuación
                score += 10;
                scoreElement.textContent = score;
                
                // Generar nueva comida
                generateFood();
                
                // Comprobar si sube de nivel
                if (score % 50 === 0) {
                    levelUp();
                }
            } else {
                // Quitar cola si no come
                snake.pop();
            }
            
            // Dibujar el estado actual
            draw();
        }

        // Subir de nivel
        function levelUp() {
            level++;
            levelElement.textContent = level;
            
            // Aumentar velocidad
            clearInterval(gameLoop);
            gameSpeed = Math.max(50, 150 - (level - 1) * 20);
            
            if (gameRunning) {
                gameLoop = setInterval(update, gameSpeed);
            }
        }

        // Game over
        function gameOver() {
            gameRunning = false;
            clearInterval(gameLoop);
            
            // Actualizar puntuación alta
            if (score > highScore) {
                highScore = score;
                localStorage.setItem('snakeHighScore', highScore);
                highScoreElement.textContent = highScore;
            }
            
            // Mostrar pantalla de game over
            finalScoreElement.textContent = `Puntuación: ${score}`;
            gameOverScreen.classList.add('show');
        }

        // Reiniciar juego
        function resetGame() {
            clearInterval(gameLoop);
            score = 0;
            level = 1;
            direction = 'right';
            nextDirection = 'right';
            gameSpeed = 150;
            scoreElement.textContent = score;
            levelElement.textContent = level;
            gameOverScreen.classList.remove('show');
            init();
        }

        // Cambiar dirección
        function changeDirection(newDirection) {
            // Evitar movimiento inverso
            if (
                (newDirection === 'up' && direction !== 'down') ||
                (newDirection === 'down' && direction !== 'up') ||
                (newDirection === 'left' && direction !== 'right') ||
                (newDirection === 'right' && direction !== 'left')
            ) {
                nextDirection = newDirection;
            }
        }

        // Controladores de eventos
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'ArrowUp': changeDirection('up'); break;
                case 'ArrowDown': changeDirection('down'); break;
                case 'ArrowLeft': changeDirection('left'); break;
                case 'ArrowRight': changeDirection('right'); break;
                case ' ': // Espacio para pausar/reanudar
                    if (gameRunning) {
                        pauseGame();
                    } else {
                        startGame();
                    }
                    break;
            }
        });

        startBtn.addEventListener('click', startGame);
        
        function startGame() {
            if (!gameRunning) {
                gameRunning = true;
                gameLoop = setInterval(update, gameSpeed);
                startBtn.textContent = 'Reanudar';
            }
        }

        pauseBtn.addEventListener('click', pauseGame);
        
        function pauseGame() {
            if (gameRunning) {
                gameRunning = false;
                clearInterval(gameLoop);
                startBtn.textContent = 'Reanudar';
            }
        }

        resetBtn.addEventListener('click', resetGame);
        restartBtn.addEventListener('click', resetGame);

        // Cambiar nivel de dificultad
        levelButtons.forEach(button => {
            button.addEventListener('click', () => {
                levelButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                const newLevel = parseInt(button.getAttribute('data-level'));
                
                // Ajustar velocidad según nivel
                switch(newLevel) {
                    case 1: gameSpeed = 150; break;
                    case 2: gameSpeed = 100; break;
                    case 3: gameSpeed = 70; break;
                }
                
                // Reiniciar juego si está en ejecución
                if (gameRunning) {
                    clearInterval(gameLoop);
                    gameLoop = setInterval(update, gameSpeed);
                }
            });
        });

        // Cambiar color de la serpiente
        colorOptions.forEach(option => {
            option.addEventListener('click', () => {
                colorOptions.forEach(opt => opt.classList.remove('active'));
                option.classList.add('active');
                draw();
            });
        });

        // Cambiar imagen de fondo
        applyBgBtn.addEventListener('click', () => {
            const url = bgImageUrlInput.value.trim();
            if (url) {
                bgImage = new Image();
                bgImage.onload = function() {
                    draw();
                };
                bgImage.onerror = function() {
                    alert('No se pudo cargar la imagen. Verifica la URL.');
                    bgImage = null;
                };
                bgImage.src = url;
            } else {
                bgImage = null;
                draw();
            }
        });

        // Controles táctiles
        upBtn.addEventListener('click', () => changeDirection('up'));
        leftBtn.addEventListener('click', () => changeDirection('left'));
        rightBtn.addEventListener('click', () => changeDirection('right'));
        downBtn.addEventListener('click', () => changeDirection('down'));

        // Inicializar el juego cuando se carga la página
        window.addEventListener('load', init);
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const startMenu = document.getElementById('start-menu');
const startButton = document.getElementById('start-button');
let gameStarted = false;

canvas.width = 1400
canvas.height = 650

const player = {
    x: 100,
    y: 300,
    width: 40,
    height: 70,
    vx: 0,
    vy: 0,
    speed: 6.5,
    jumpPower: 18,
    grounded: false
}

let gravity = 1
let cameraX = 0
let gameOver = false

const platforms = [
    { x: 0, y: 450, width: 2000, height: 50 },
    { x: 300, y: 350, width: 150, height: 20 },
    { x: 600, y: 300, width: 150, height: 20 },
    { x: 900, y: 380, width: 150, height: 20 },
    { x: 1200, y: 320, width: 150, height: 20 },
    { x: 1500, y: 300, width: 150, height: 20 },
    { x: 1800, y: 380, width: 150, height: 20 },
]

const enemies = [
    { x: 500, y: 420, width: 40, height: 30, vx: 2, patrolMin: 400, patrolMax: 1500 },
    { x: 1100, y: 420, width: 40, height: 30, vx: 2, patrolMin: 400, patrolMax: 1500 }
]

function getRandomInteger(min, max) {
    min = Math.ceil(min)
    max = Math.floor(max)
    return Math.floor(Math.random() * (max - min + 1)) + min
}

function spawnPlatform() {
    let lastPlatformX = platforms[platforms.length - 1].x
    let groundPlatform = Number.isInteger(platforms.length / 7)

    platforms.push(
        groundPlatform ?
            { x: lastPlatformX + 300, y: 450, width: 2000, height: 50 }
            : {
                x: getRandomInteger(lastPlatformX + 100, lastPlatformX + 400),
                y: getRandomInteger(200, 350),
                width: 150,
                height: 20
            }
    )
}

let lastEnemySpawnX = 1100

function spawnEnemies() {
    let spawnAreaEnd = platforms[platforms.length - 1].x + platforms[platforms.length - 1].width

    while (lastEnemySpawnX + 600 < spawnAreaEnd) {
        let enemyX = getRandomInteger(lastEnemySpawnX + 400, lastEnemySpawnX + 800)

        let groundPlatform = null
        for (let i = platforms.length - 1; i >= 0; i--) {
            let p = platforms[i]
            if (p.height === 50 && enemyX >= p.x && enemyX + 40 <= p.x + p.width) {
                groundPlatform = p
                break
            }
        }

        if (groundPlatform) {
            let patrolMin = Math.max(groundPlatform.x + 20, enemyX - getRandomInteger(100, 250))
            let patrolMax = Math.min(groundPlatform.x + groundPlatform.width - 60, enemyX + getRandomInteger(100, 250))

            enemies.push({
                x: enemyX,
                y: groundPlatform.y - 30,
                width: 40,
                height: 30,
                vx: (Math.random() < 0.5 ? -1 : 1) * getRandomInteger(1, 3),
                patrolMin: patrolMin,
                patrolMax: patrolMax
            })

            lastEnemySpawnX = enemyX
        } else {
            lastEnemySpawnX += 400
        }
    }
}

function isColliding(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    )
}

const keys = {}

document.addEventListener("keydown", e => {
    keys[e.key.toLocaleLowerCase()] = true

    if (
        (e.key === " " || e.key === "ArrowUp" || e.key.toLocaleLowerCase() === "w") && player.grounded
    ) {
        player.vy = -player.jumpPower
        player.grounded = false
    }

    if (e.key.toLocaleLowerCase() === "r" && gameOver) {
        location.reload()
    }

    keys[e.key.toLocaleLowerCase()] = true
})

document.addEventListener("keyup", e => {
    keys[e.key.toLocaleLowerCase()] = false
})

function update() {
    if (gameOver) return

    if (player.x > platforms[platforms.length - 1].x + platforms[platforms.length - 1].width - 1000) {
        spawnPlatform()
        spawnPlatform()
        spawnPlatform()
        spawnPlatform()
        spawnPlatform()
        spawnPlatform()
        spawnEnemies()
    }

    player.vx = 0
    if (keys["arrowleft"] || keys["a"]) {
        player.vx = -player.speed
    }

    if (keys["arrowright"] || keys["d"]) {
        player.vx = player.speed
    }

    player.x += player.vx
    player.vy += gravity
    player.y += player.vy

    player.grounded = false

    platforms.forEach(platform => {
        if (
            player.x + player.width > platform.x &&
            player.x < platform.x + platform.width &&
            player.y + player.height > platform.y &&
            player.y + player.height < platform.y + platform.height + player.vy
        ) {
            player.y = platform.y - player.height
            player.vy = 0
            player.grounded = true
        }
    })

    enemies.forEach(enemy => {
        enemy.x += enemy.vx

        if (enemy.x < enemy.patrolMin || enemy.x > enemy.patrolMax) {
            enemy.vx *= -1
        }

        if (isColliding(player, enemy)) {
            if (player.vy > 0 && player.y + player.height - enemy.y < 20) {
                enemy.x = -1500
                player.vy = -10
            } else {
                gameOver = true
            }
        }

    })

    cameraX = player.x - 200

    if (player.y > canvas.height) {
        gameOver = true
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    ctx.save()
    ctx.translate(-cameraX, 0)

    ctx.fillStyle = "green"
    platforms.forEach(p => {
        ctx.fillRect(p.x, p.y, p.width, p.height)
    })

    ctx.fillStyle = "red"
    enemies.forEach(enemy => {
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height)
    })

    ctx.fillStyle = "blue"
    ctx.fillRect(player.x, player.y, player.width, player.height)

    ctx.restore()

    if (gameOver) {
        ctx.fillStyle = "black"
        ctx.font = "48px Arial"
        ctx.textAlign = "center"
        ctx.fillText("GAME OVER: " + player.score, canvas.width / 2, canvas.height / 2)
        ctx.font = "24px Arial"
        ctx.fillText("Press R to Restart!", canvas.width / 2, canvas.height / 2 + 50)
    }
}

function gameLoop() {
    if (gameStarted) {
        update()
        draw()
    }
    requestAnimationFrame(gameLoop)
}

gameLoop()

startButton.addEventListener('click', () => {
    startMenu.style.display = 'none'
    gameStarted = true
})
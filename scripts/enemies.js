/*
 * ============================================================================
 * ИНСТРУКЦИЯ ДЛЯ Артема (ВЫПОЛНЕНО)
 * ============================================================================
 *
 * Реализовано:
 * 1. Анимация вращения (свойства angle, angleSpeed).
 * 2. След от монеты (массив trail).
 * 3. Случайный разброс по X при старте.
 * 4. Интеграция с getCoinTossCount().
 *
 * ============================================================================
 */

(function () {
  "use strict";

  var cfg = window.GAME_CONFIG;

  // Инициализируем массив, если его нет
  if (!window.coins) {
    window.coins = [];
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  /**
   * Создает монеты для подброса.
   * Количество зависит от апгрейда getCoinTossCount().
   */
  window.tossCoins = function () {
    var count = typeof window.getCoinTossCount === "function" ? window.getCoinTossCount() : 1;
    
    // Базовая точка броска (например, слева от центра или от игрока)
    var startX = cfg.canvasWidth * 0.2; 

    for (var c = 0; c < count; c++) {
      window.coins.push({
        // Случайный разброс по стартовой позиции X и Y
        x: startX + rand(-20, 40) + (c * 10), 
        y: cfg.canvasHeight - 140 + rand(-10, 10),
        
        // Скорость полета
        vx: rand(100, 250), // Летят вправо
        vy: rand(cfg.coinTossMinVy || -400, cfg.coinTossMaxVy || -600), // Летят вверх
        
        // Параметры для отрисовки
        r: 18,
        active: true,
        
        // Параметры анимации
        angle: 0,
        angleSpeed: rand(5, 15) * (Math.random() > 0.5 ? 1 : -1), // Случайное направление вращения
        trail: [] // Массив для хранения следа
      });
    }
  };

  window.updateEnemies = function () {
    var dt = typeof window.frameDt === "number" ? window.frameDt : 0.016;
    if (typeof gameState !== "undefined" && gameState !== "playing") return;

    for (var i = window.coins.length - 1; i >= 0; i--) {
      var coin = window.coins[i];
      if (!coin.active) continue;

      // Физика
      coin.vy += cfg.gravity * dt;
      coin.x += coin.vx * dt;
      coin.y += coin.vy * dt;

      // Вращение
      coin.angle += coin.angleSpeed * dt;

      // Логика следа (Trail)
      // Добавляем текущую позицию в начало массива
      coin.trail.unshift({ x: coin.x, y: coin.y });
      // Оставляем только последние 8 точек, чтобы след не был бесконечным
      if (coin.trail.length > 8) {
        coin.trail.pop();
      }

      // Удаление, если улетела за экран
      if (coin.y > cfg.canvasHeight + 50 || coin.x > cfg.canvasWidth + 50) {
        window.coins.splice(i, 1);
      }
    }
  };

  window.drawEnemies = function () {
    if (typeof ctx === "undefined" || !ctx) return;
    
    ctx.save();
    
    for (var i = 0; i < window.coins.length; i++) {
      var coin = window.coins[i];
      if (!coin.active) continue;

      // 1. Рисуем след (Trail)
      if (coin.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(coin.trail[0].x, coin.trail[0].y);
        for (var t = 1; t < coin.trail.length; t++) {
          ctx.lineTo(coin.trail[t].x, coin.trail[t].y);
        }
        ctx.strokeStyle = "rgba(255, 215, 0, 0.4)"; // Полупрозрачный золотой
        ctx.lineWidth = coin.r * 0.8;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      // 2. Рисуем саму монету с вращением
      ctx.save();
      ctx.translate(coin.x, coin.y);
      ctx.rotate(coin.angle);

      // Рисуем как эллипс, чтобы имитировать 3D вращение диска
      ctx.scale(1, 0.6); 

      // Основной круг монеты
      ctx.beginPath();
      ctx.arc(0, 0, coin.r, 0, Math.PI * 2);
      ctx.fillStyle = "#FFD700"; // Золотой
      ctx.fill();
      
      // Обводка (ребро монеты)
      ctx.strokeStyle = "#DAA520";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Блик внутри для объема
      ctx.beginPath();
      ctx.arc(-4, -4, coin.r * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
      ctx.fill();

      ctx.restore();
    }
    
    ctx.restore();
  };
})();
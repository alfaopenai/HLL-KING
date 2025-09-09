// src/lib/game/index.js
export function createGame({ canvas, mapId = "default", mode = "solo" }) {
  if (!canvas) throw new Error("canvas element is required");
  const ctx = canvas.getContext("2d");

  // מערכת סקינים מתקדמת
  const SNAKE_SKINS = {
    classic: {
      name: "Classic",
      headColor: "#4a90e2",
      bodyColor: "#4a90e2",
      tailColor: "#4a90e2",
      headType: "classic",
      special: false
    },
    rainbow: {
      name: "Rainbow",
      headColor: "#ff6b6b",
      bodyColor: "#4ecdc4",
      tailColor: "#45b7d1",
      headType: "rainbow",
      special: true
    },
    tiger: {
      name: "Tiger",
      headColor: "#ffa502",
      bodyColor: "#ff6347",
      tailColor: "#ff4757",
      headType: "tiger",
      special: false
    },
    flame: {
      name: "Flame",
      headColor: "#ff4500",
      bodyColor: "#ff6347",
      tailColor: "#ff8c00",
      headType: "flame",
      special: true
    },
    ice: {
      name: "Ice",
      headColor: "#00d4ff",
      bodyColor: "#87ceeb",
      tailColor: "#b0e0e6",
      headType: "ice",
      special: false
    },
    dark: {
      name: "Dark",
      headColor: "#2c2c2c",
      bodyColor: "#4a4a4a",
      tailColor: "#696969",
      headType: "dark",
      special: false
    }
  };

  const state = {
    me: null,
    players: new Map(),
    food: [],
    camera: { x: 0, y: 0 },
    radius: 15,
    running: false,
    score: 0,
    worldSize: 2000,
    mousePos: { x: 0, y: 0 },
    mousePressed: false,
    aiSnakes: [],
    walls: [],
    gameOver: false,
    selectedSkin: "classic",
    showBattlePass: false,
    // Challenge modifiers
    speedMultiplier: 1,
    scoreMultiplier: 1,
    magnetRadius: 0,
    shieldUses: 0,
    // Battle Pass model (seasonal)
    battlePass: {
      seasonId: 'S1',
      seasonEndsAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
      medals: 0, // cumulative; not consumed
      premium: false,
      tiers: Array.from({ length: 10 }).map((_, i) => ({
        index: i,
        required: (i + 1) * 100,
        freeReward: { type: 'coins', amount: 50 * (i + 1) },
        premiumReward: { type: 'gems', amount: 5 * (i + 1) },
        freeClaimed: false,
        premiumClaimed: false,
      })),
    }
  };

  // Load challenges from localStorage (persisted in userPreferences.active_challenges)
  try {
    const raw = localStorage.getItem('userPreferences');
    if (raw) {
      const prefs = JSON.parse(raw);
      const active = prefs.active_challenges || [];
      if (active.includes('speed')) state.speedMultiplier = 1.5;
      if (active.includes('double_points')) state.scoreMultiplier = 2;
      if (active.includes('magnet')) state.magnetRadius = 25; // easier pickup
      if (active.includes('shield')) state.shieldUses = 1;   // one save
    }
  } catch (_) {}

  // אזור כפתור סגירת Battle Pass (לבדיקת פגיעה)
  let battlePassCloseArea = null;

  function resize() {
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  function generateFood() {
    const foods = [];
    for (let i = 0; i < 50; i++) {
      foods.push({
        x: Math.random() * state.worldSize,
        y: Math.random() * state.worldSize,
        color: `hsl(${Math.random() * 360}, 70%, 60%)`,
        size: 8 + Math.random() * 6,
        pulse: 0,
        type: Math.random() > 0.8 ? 'special' : 'normal'
      });
    }
    return foods;
  }

  function drawBattlePass(dpr) {
    // שכבת רקע
    ctx.fillStyle = 'rgba(15, 10, 35, 0.95)';
    ctx.fillRect(0, 0, canvas.width / dpr, canvas.height / dpr);

    // כותרת
    ctx.fillStyle = '#ffd700';
    ctx.font = `bold ${28 / dpr}px Arial`;
    ctx.textAlign = 'center';
    ctx.fillText('BATTLE PASS', canvas.width / dpr / 2, 60 / dpr);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = `${14 / dpr}px Arial`;
    const daysLeft = Math.ceil((state.battlePass.seasonEndsAt - Date.now()) / (24*60*60*1000));
    ctx.fillText(`Season ${state.battlePass.seasonId} · ${Math.max(0, daysLeft)} days left · Medals: ${state.battlePass.medals}`, canvas.width / dpr / 2, 84 / dpr);

    // מסילות: Free (עליון) + Premium (תחתון)
    const trackYFree = canvas.height / dpr / 2 - 40 / dpr;
    const trackYPremium = canvas.height / dpr / 2 + 40 / dpr;
    const trackMargin = 60 / dpr;
    const trackW = canvas.width / dpr - trackMargin * 2;
    // Free
    ctx.strokeStyle = '#ff8c33';
    ctx.lineWidth = 6 / dpr;
    ctx.beginPath(); ctx.moveTo(trackMargin, trackYFree); ctx.lineTo(trackMargin + trackW, trackYFree); ctx.stroke();
    // Premium
    ctx.strokeStyle = '#33b5ff';
    ctx.beginPath(); ctx.moveTo(trackMargin, trackYPremium); ctx.lineTo(trackMargin + trackW, trackYPremium); ctx.stroke();

    // שלבים (tiers) לשני המסלולים
    const tiers = state.battlePass.tiers;
    const gap = trackW / (tiers.length - 1);
    tiers.forEach((t, idx) => {
      const x = trackMargin + idx * gap;
      // FREE card (top)
      const w = 110 / dpr, h = 70 / dpr, r = 10 / dpr;
      const yFree = trackYFree - h - 20 / dpr;
      ctx.fillStyle = '#6a5acd';
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 2 / dpr;
      roundRect(ctx, x - w / 2, yFree, w, h, r); ctx.fill(); ctx.stroke();
      // reward preview
      ctx.fillStyle = '#fff'; ctx.font = `${12 / dpr}px Arial`; ctx.textAlign = 'center';
      ctx.fillText(`${t.freeReward.amount} ${t.freeReward.type}`, x, yFree + h / 2);
      // claim button
      const canClaimFree = state.battlePass.medals >= t.required && !t.freeClaimed;
      const btnFW = 70 / dpr, btnFH = 22 / dpr; const btnFY = yFree + h + 6 / dpr;
      ctx.fillStyle = canClaimFree ? '#00d084' : 'rgba(255,255,255,0.2)';
      roundRect(ctx, x - btnFW / 2, btnFY, btnFW, btnFH, 6 / dpr); ctx.fill();
      ctx.fillStyle = '#000'; ctx.font = `${12 / dpr}px Arial`; ctx.fillText(canClaimFree ? 'קבל' : `${t.required}`, x, btnFY + btnFH * 0.7);

      // PREMIUM card (bottom)
      const yPr = trackYPremium + 20 / dpr;
      ctx.fillStyle = '#00bcd4';
      roundRect(ctx, x - w / 2, yPr, w, h, r); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = `${12 / dpr}px Arial`; ctx.fillText(`${t.premiumReward.amount} ${t.premiumReward.type}`, x, yPr + h / 2);
      const canClaimPremium = state.battlePass.premium && state.battlePass.medals >= t.required && !t.premiumClaimed;
      const btnPW = 70 / dpr, btnPH = 22 / dpr; const btnPY = yPr + h + 6 / dpr;
      ctx.fillStyle = canClaimPremium ? '#00d084' : 'rgba(255,255,255,0.2)';
      roundRect(ctx, x - btnPW / 2, btnPY, btnPW, btnPH, 6 / dpr); ctx.fill();
      ctx.fillStyle = '#000'; ctx.font = `${12 / dpr}px Arial`; ctx.fillText(canClaimPremium ? 'קבל' : (state.battlePass.premium ? `${t.required}` : 'פרימיום'), x, btnPY + btnPH * 0.7);
      // שמירת אזורי פגיעה
      if (!bpHit.claimAreas) bpHit.claimAreas = [];
      bpHit.claimAreas.push({ idx, type: 'free', x: x - btnFW / 2, y: btnFY, w: btnFW, h: btnFH });
      bpHit.claimAreas.push({ idx, type: 'premium', x: x - btnPW / 2, y: btnPY, w: btnPW, h: btnPH });
    });

    // כפתור סגירה
    const closeW = 120 / dpr, closeH = 40 / dpr;
    const closeX = canvas.width / dpr / 2 - closeW / 2;
    const closeY = canvas.height / dpr - closeH - 24 / dpr;
    ctx.fillStyle = '#ff3b3b';
    roundRect(ctx, closeX, closeY, closeW, closeH, 10 / dpr);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${16 / dpr}px Arial`;
    ctx.textAlign = 'center';
    ctx.fillText('סגור', closeX + closeW / 2, closeY + closeH / 1.6);

    // שמירת אזור הכפתור
    battlePassCloseArea = { x: closeX, y: closeY, w: closeW, h: closeH };
  }

  // כלי לציור מלבן עם פינות מעוגלות
  function roundRect(ctx2, x, y, w, h, r) {
    ctx2.beginPath();
    ctx2.moveTo(x + r, y);
    ctx2.arcTo(x + w, y, x + w, y + h, r);
    ctx2.arcTo(x + w, y + h, x, y + h, r);
    ctx2.arcTo(x, y + h, x, y, r);
    ctx2.arcTo(x, y, x + w, y, r);
    ctx2.closePath();
  }

  // מלבן כפתור Battle Pass בהתאם ל-DPR ולגודל הקנבס
  function getBattlePassButtonRect() {
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    // הגדלה קלה של הכפתור
    const w = 200 / dpr, h = 64 / dpr;
    // מיקום בפינה הימנית-עליונה, מרווח אנכי גדול כדי לא להתכסות ע"י נביגציה
    const x = canvas.width / dpr - w - 20 / dpr;
    const y = 80 / dpr;
    return { x, y, w, h };
  }

  // Hit areas for battle pass when open
  const bpHit = { claimAreas: [] };

  // Server-authoritative stubs (client requests)
  async function serverClaimReward({ seasonId, tierIndex, track }) {
    // כאן אמור להיות fetch לשרת; כרגע סימולציה מקומית בלבד
    const t = state.battlePass.tiers[tierIndex];
    if (!t) return { ok: false, reason: 'invalid_tier' };
    if (track === 'free') {
      if (state.battlePass.medals < t.required || t.freeClaimed) return { ok: false };
      t.freeClaimed = true; return { ok: true };
    }
    if (track === 'premium') {
      if (!state.battlePass.premium) return { ok: false, reason: 'no_premium' };
      if (state.battlePass.medals < t.required || t.premiumClaimed) return { ok: false };
      t.premiumClaimed = true; return { ok: true };
    }
    return { ok: false };
  }

  async function serverBuyPremium({ seasonId }) {
    // סימולציה: קנייה תמיד מצליחה
    state.battlePass.premium = true;
    return { ok: true };
  }

  async function serverAddMedals({ amount }) {
    state.battlePass.medals += Math.max(0, amount | 0);
    return { ok: true, medals: state.battlePass.medals };
  }

  async function handleBattlePassClick(area) {
    if (area.type === 'free') {
      await serverClaimReward({ seasonId: state.battlePass.seasonId, tierIndex: area.idx, track: 'free' });
      return;
    }
    if (area.type === 'premium') {
      if (!state.battlePass.premium) {
        await serverBuyPremium({ seasonId: state.battlePass.seasonId });
      } else {
        await serverClaimReward({ seasonId: state.battlePass.seasonId, tierIndex: area.idx, track: 'premium' });
      }
    }
  }
  function generateWalls() {
    const walls = [];
    // קירות חיצוניים בלבד
    walls.push({ x: 0, y: 0, width: state.worldSize, height: 50 }); // עליון
    walls.push({ x: 0, y: state.worldSize - 50, width: state.worldSize, height: 50 }); // תחתון
    walls.push({ x: 0, y: 0, width: 50, height: state.worldSize }); // שמאלי
    walls.push({ x: state.worldSize - 50, y: 0, width: 50, height: state.worldSize }); // ימני
    
    return walls;
  }

  function createAISnake(id, x, y, color, name) {
    return {
      id: id,
      name: name,
      color: color,
      dir: { x: Math.random() - 0.5, y: Math.random() - 0.5 },
      speed: 100 + Math.random() * 50,
      segments: [
        { x: x, y: y },
        { x: x - 35, y: y },
        { x: x - 70, y: y },
        { x: x - 105, y: y },
      ],
      glow: 0,
      targetFood: null,
      lastDirectionChange: 0,
      score: 0
    };
  }

  function spawnLocalPlayer() {
    if (state.me) return state.me;
    const selectedSkin = SNAKE_SKINS[state.selectedSkin];
    const me = {
      id: "me",
      name: "Player",
      skin: state.selectedSkin,
      headColor: selectedSkin.headColor,
      bodyColor: selectedSkin.bodyColor,
      tailColor: selectedSkin.tailColor,
      headType: selectedSkin.headType,
      special: selectedSkin.special,
      dir: { x: 1, y: 0 },
      speed: 150,
      segments: [
        { x: state.worldSize / 2, y: state.worldSize / 2 },
        { x: state.worldSize / 2 - 35, y: state.worldSize / 2 },
        { x: state.worldSize / 2 - 70, y: state.worldSize / 2 },
        { x: state.worldSize / 2 - 105, y: state.worldSize / 2 },
      ],
      glow: 0,
      trail: [],
      score: 0
    };
    state.me = me;
    state.players.set(me.id, me);
    state.camera.x = me.segments[0].x;
    state.camera.y = me.segments[0].y;
    state.food = generateFood();
    state.walls = generateWalls();

    // יצירת נחשים AI
    const aiColors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3', '#54a0ff', '#5f27cd'];
    const aiNames = ['AyyeAyye', 'Foxy', 'Robo', 'Dragon', 'Shadow', 'Flame', 'Ice', 'Thunder'];
    for (let i = 0; i < 8; i++) {
      const aiSnake = createAISnake(
        `ai-${i}`,
        Math.random() * state.worldSize,
        Math.random() * state.worldSize,
        aiColors[i % aiColors.length],
        aiNames[i]
      );
      state.aiSnakes.push(aiSnake);
      state.players.set(aiSnake.id, aiSnake);
    }

    return me;
  }

  function checkWallCollision(head) {
    // שמרנו את הפונקציה לשימוש אפשרי – אך כבר לא מאפסים מצב כשיש פגיעה
    for (const wall of state.walls) {
      if (
        head.x + state.radius > wall.x &&
        head.x - state.radius < wall.x + wall.width &&
        head.y + state.radius > wall.y &&
        head.y - state.radius < wall.y + wall.height
      ) {
        return true;
      }
    }
    return false;
  }

  // החזרה (bounce) מהקירות במקום איפוס/מוות – שומר על ניקוד ומצב
  function applyWallBounceToHead(head, dir) {
    const wallThickness = 50;
    const minX = wallThickness + state.radius;
    const maxX = state.worldSize - wallThickness - state.radius;
    const minY = wallThickness + state.radius;
    const maxY = state.worldSize - wallThickness - state.radius;

    let bounced = false;
    if (head.x < minX) {
      head.x = minX;
      dir.x = Math.abs(dir.x);
      bounced = true;
    } else if (head.x > maxX) {
      head.x = maxX;
      dir.x = -Math.abs(dir.x);
      bounced = true;
    }

    if (head.y < minY) {
      head.y = minY;
      dir.y = Math.abs(dir.y);
      bounced = true;
    } else if (head.y > maxY) {
      head.y = maxY;
      dir.y = -Math.abs(dir.y);
      bounced = true;
    }

    return bounced;
  }

  function createFoodFromSnake(snake) {
    // יצירת אוכל מכל קטע של הנחש שמת
    snake.segments.forEach((segment, index) => {
      // כל 3 קטעים יוצרים אוכל אחד (לא יותר מדי אוכל)
      if (index % 3 === 0) {
        const foodColor = snake.color;
        const foodSize = 8 + Math.random() * 6;
        
        state.food.push({
          x: segment.x + (Math.random() - 0.5) * 20, // פיזור קטן
          y: segment.y + (Math.random() - 0.5) * 20,
          color: foodColor,
          size: foodSize,
          pulse: 0,
          type: 'snake_food', // סוג מיוחד של אוכל
          glow: 1 // זוהר חזק יותר
        });
      }
    });
  }

  function checkCollision(head, snake) {
    // בדיקת התנגשות עם נחשים אחרים בלבד
    for (const otherSnake of state.players.values()) {
      if (otherSnake.id === snake.id) continue;
      
      for (let i = 0; i < otherSnake.segments.length; i++) {
        const segment = otherSnake.segments[i];
        const distance = Math.sqrt(
          Math.pow(head.x - segment.x, 2) + Math.pow(head.y - segment.y, 2)
        );
        if (distance < state.radius + state.radius) {
          return true;
        }
      }
    }
    
    return false;
  }

  function updateAI(aiSnake, dt) {
    if (!aiSnake.segments.length || state.gameOver) return;

    const head = aiSnake.segments[0];
    
    // חיפוש אוכל קרוב
    let closestFood = null;
    let closestDistance = Infinity;
    
    state.food.forEach(food => {
      const distance = Math.sqrt(
        Math.pow(head.x - food.x, 2) + Math.pow(head.y - food.y, 2)
      );
      if (distance < closestDistance) {
        closestDistance = distance;
        closestFood = food;
      }
    });

    // עדכון כיוון לכיוון האוכל
    if (closestFood && closestDistance < 300) {
      const dx = closestFood.x - head.x;
      const dy = closestFood.y - head.y;
      const length = Math.sqrt(dx * dx + dy * dy);
      if (length > 0) {
        aiSnake.dir.x = dx / length;
        aiSnake.dir.y = dy / length;
      }
    } else {
      // תנועה אקראית
      aiSnake.lastDirectionChange += dt;
      if (aiSnake.lastDirectionChange > 2) {
        aiSnake.dir.x = Math.random() - 0.5;
        aiSnake.dir.y = Math.random() - 0.5;
        aiSnake.lastDirectionChange = 0;
      }
    }

    // נרמול כיוון
    const dirLength = Math.sqrt(aiSnake.dir.x * aiSnake.dir.x + aiSnake.dir.y * aiSnake.dir.y);
    if (dirLength > 0) {
      aiSnake.dir.x /= dirLength;
      aiSnake.dir.y /= dirLength;
    }

    // עדכון מיקום
    const newHead = { ...head };
    newHead.x += aiSnake.dir.x * aiSnake.speed * dt;
    newHead.y += aiSnake.dir.y * aiSnake.speed * dt;

    // בדיקת התנגשות עם נחשים
    if (checkCollision(newHead, aiSnake)) {
      // הנחש מת - יצירת אוכל מהנחש שמת
      createFoodFromSnake(aiSnake);
      // הסר אותו
      state.players.delete(aiSnake.id);
      state.aiSnakes = state.aiSnakes.filter(s => s.id !== aiSnake.id);
      return;
    }

    // קפיצה מהקיר (bounce) במקום עטיפה
    applyWallBounceToHead(newHead, aiSnake.dir);

    aiSnake.segments.unshift(newHead);

    // בדיקת אוכל
    let ateFood = false;
    for (let i = state.food.length - 1; i >= 0; i--) {
      const food = state.food[i];
      const distance = Math.sqrt(
        Math.pow(newHead.x - food.x, 2) + Math.pow(newHead.y - food.y, 2)
      );
      
      if (distance < state.radius + food.size + state.magnetRadius) {
        state.food.splice(i, 1);
        aiSnake.score += food.type === 'special' ? 10 : 1;
        ateFood = true;
        
        // הוספת אוכל חדש
        state.food.push({
          x: Math.random() * state.worldSize,
          y: Math.random() * state.worldSize,
          color: `hsl(${Math.random() * 360}, 70%, 60%)`,
          size: 8 + Math.random() * 6,
          pulse: 0,
          type: Math.random() > 0.8 ? 'special' : 'normal'
        });
        break;
      }
    }

    if (!ateFood) {
      aiSnake.segments.pop();
    }
    
    // שמירה על מרווחים קבועים בין הקטעים
    for (let i = 1; i < aiSnake.segments.length; i++) {
      const prev = aiSnake.segments[i - 1];
      const curr = aiSnake.segments[i];
      const dx = prev.x - curr.x;
      const dy = prev.y - curr.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const targetDistance = 35; // מרווח קבוע כמו בתמונה
      
      if (distance > targetDistance) {
        const ratio = targetDistance / distance;
        curr.x = prev.x - dx * ratio;
        curr.y = prev.y - dy * ratio;
      }
    }
  }

  function update(dt) {
    if (!state.me || state.gameOver) return;
    
    // עדכון נחש השחקן
    const head = { ...state.me.segments[0] };
    
    // שליטה בעכבר - הנחש הולך לכיוון העכבר
    const canvasRect = canvas.getBoundingClientRect();
    const mouseX = state.mousePos.x - canvasRect.width / 2;
    const mouseY = state.mousePos.y - canvasRect.height / 2;
    
    if (Math.abs(mouseX) > 10 || Math.abs(mouseY) > 10) {
      const length = Math.sqrt(mouseX * mouseX + mouseY * mouseY);
      state.me.dir.x = mouseX / length;
      state.me.dir.y = mouseY / length;
    }

    // האצה כשלוחצים על העכבר
    const currentSpeed = (state.mousePressed ? state.me.speed * 2 : state.me.speed) * state.speedMultiplier;
    head.x += state.me.dir.x * currentSpeed * dt;
    head.y += state.me.dir.y * currentSpeed * dt;

    // קפיצה מהקיר (bounce) במקום איפוס/עטיפה – שומר על ניקוד
    applyWallBounceToHead(head, state.me.dir);

    // בדיקת התנגשות עם נחשים אחרים - עדיין מוות
        if (checkCollision(head, state.me)) {
      if (state.shieldUses > 0) {
        state.shieldUses -= 1;
        state.me.segments = state.me.segments.slice(0, Math.max(4, Math.floor(state.me.segments.length * 0.7)));
      } else {
        createFoodFromSnake(state.me);
        state.gameOver = true;
        return;
      }
    }

    // ביטול עטיפה – הטיפול נעשה בבאונס מול הקירות

    // הוספת ראש חדש
    state.me.segments.unshift(head);
    
    // בדיקת אוכל
    let ateFood = false;
    for (let i = state.food.length - 1; i >= 0; i--) {
      const food = state.food[i];
      const distance = Math.sqrt(
        Math.pow(head.x - food.x, 2) + Math.pow(head.y - food.y, 2)
      );
      
      if (distance < state.radius + food.size + state.magnetRadius) {
        state.food.splice(i, 1);
        state.score += (food.type === 'special' ? 10 : 1) * state.scoreMultiplier;
        ateFood = true;
        
        // הוספת אוכל חדש
        state.food.push({
          x: Math.random() * state.worldSize,
          y: Math.random() * state.worldSize,
          color: `hsl(${Math.random() * 360}, 70%, 60%)`,
          size: 8 + Math.random() * 6,
          pulse: 0,
          type: Math.random() > 0.8 ? 'special' : 'normal'
        });
        
        // אפקט זוהר
        state.me.glow = 1;
        break;
      }
    }

    // אם לא אכל - הסר זנב
    if (!ateFood) {
      state.me.segments.pop();
    }
    
    // שמירה על מרווחים קבועים בין הקטעים
    for (let i = 1; i < state.me.segments.length; i++) {
      const prev = state.me.segments[i - 1];
      const curr = state.me.segments[i];
      const dx = prev.x - curr.x;
      const dy = prev.y - curr.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const targetDistance = 35; // מרווח קבוע כמו בתמונה
      
      if (distance > targetDistance) {
        const ratio = targetDistance / distance;
        curr.x = prev.x - dx * ratio;
        curr.y = prev.y - dy * ratio;
      }
    }

    // עדכון מצלמה חלק
    const targetX = head.x;
    const targetY = head.y;
    state.camera.x += (targetX - state.camera.x) * 0.1;
    state.camera.y += (targetY - state.camera.y) * 0.1;

    // עדכון אוכל
    state.food.forEach(food => {
      food.pulse += dt * 3;
    });

    // עדכון זוהר
    if (state.me.glow > 0) {
      state.me.glow -= dt * 2;
    }

    // עדכון נחשים AI
    state.aiSnakes.forEach(aiSnake => {
      updateAI(aiSnake, dt);
    });
  }

  function drawBackground() {
    // רקע כהה כמו Snake.io
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#0a0a0a');
    gradient.addColorStop(0.5, '#1a1a1a');
    gradient.addColorStop(1, '#0f0f0f');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // רשת משושה כהה
    ctx.strokeStyle = 'rgba(0, 255, 0, 0.1)';
    ctx.lineWidth = 1;
    const hexSize = 25;
    const hexWidth = hexSize * 2;
    const hexHeight = hexSize * Math.sqrt(3);
    
    for (let y = -hexHeight; y < canvas.height + hexHeight; y += hexHeight * 0.9) {
      for (let x = -hexWidth; x < canvas.width + hexWidth; x += hexWidth * 0.8) {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3;
          const hx = x + hexSize * Math.cos(angle);
          const hy = y + hexSize * Math.sin(angle);
          if (i === 0) {
            ctx.moveTo(hx, hy);
          } else {
            ctx.lineTo(hx, hy);
          }
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
  }

  function draw() {
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBackground();

    // מעבר למערכת צירים של העולם
    ctx.save();
    ctx.translate(
      Math.floor(canvas.width / dpr / 2 - state.camera.x),
      Math.floor(canvas.height / dpr / 2 - state.camera.y)
    );

    // ציור קירות - שקופים כמו ב-Snake.io
    state.walls.forEach(wall => {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
      ctx.strokeRect(wall.x, wall.y, wall.width, wall.height);
    });

    // ציור אוכל
    state.food.forEach(food => {
      const pulseSize = food.size + Math.sin(food.pulse) * 2;
      
      // זוהר
      ctx.shadowColor = food.color;
      ctx.shadowBlur = 15;
      
      // גרדיאנט
      const gradient = ctx.createRadialGradient(
        food.x, food.y, 0,
        food.x, food.y, pulseSize
      );
      gradient.addColorStop(0, food.color);
      gradient.addColorStop(0.7, food.color);
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0.3)');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(food.x, food.y, pulseSize, 0, Math.PI * 2);
      ctx.fill();
      
              // הילה
        if (food.type === 'special') {
          ctx.strokeStyle = '#ffd700';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(food.x, food.y, pulseSize + 5, 0, Math.PI * 2);
          ctx.stroke();
        }
        
        // הילה מיוחדת לאוכל מנחשים מתים
        if (food.type === 'snake_food') {
          ctx.strokeStyle = food.color;
          ctx.lineWidth = 2;
          ctx.shadowColor = food.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(food.x, food.y, pulseSize + 8, 0, Math.PI * 2);
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      
      ctx.shadowBlur = 0;
    });

    // ציור נחשים עם סקינים מתקדמים - כדורים נפרדים כמו בתמונה
    for (const p of state.players.values()) {
      // זנב זוהר
      p.segments.forEach((seg, index) => {
        const alpha = 1 - (index / p.segments.length) * 0.3; // פחות שקיפות
        const size = 12; // גודל קבוע לכל הקטעים כמו בתמונה
        
        // בחירת צבע לפי מיקום - סקין מיוחד
        let segmentColor = p.bodyColor || p.color;
        if (p.special && p.skin === 'rainbow') {
          const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3'];
          segmentColor = colors[index % colors.length];
        }
        
        // זוהר
        ctx.shadowColor = segmentColor;
        ctx.shadowBlur = 10 + (p === state.me ? state.me.glow * 20 : 0);
        
        // גרדיאנט פלסטיק מבריק מתקדם עם אפקטים
        const gradient = ctx.createRadialGradient(
          seg.x - size * 0.3, seg.y - size * 0.3, 0, // היילייט למעלה-שמאל
          seg.x, seg.y, size
        );
        
        // אפקטים מיוחדים לכל סקין
        if (p.special && p.skin === 'flame') {
          // אפקט להבה - גרדיאנט צהוב-כתום-אדום
          gradient.addColorStop(0, '#ffffff'); // היילייט לבן
          gradient.addColorStop(0.2, '#ffff00'); // צהוב
          gradient.addColorStop(0.5, '#ff8c00'); // כתום
          gradient.addColorStop(0.8, '#ff4500'); // אדום
          gradient.addColorStop(1, 'rgba(139, 0, 0, 0.3)'); // רימלייט כהה
        } else if (p.special && p.skin === 'rainbow') {
          // אפקט קשת - גרדיאנט צבעוני
          gradient.addColorStop(0, '#ffffff'); // היילייט לבן
          gradient.addColorStop(0.3, segmentColor);
          gradient.addColorStop(0.7, segmentColor);
          gradient.addColorStop(1, 'rgba(0, 0, 0, 0.15)'); // רימלייט דק
        } else if (p.skin === 'tiger') {
          // אפקט טיגריס - פסים כתום-שחור
          if (index % 2 === 0) {
            // פס כתום
            gradient.addColorStop(0, '#ffffff'); // היילייט לבן
            gradient.addColorStop(0.3, '#ffa502'); // כתום בהיר
            gradient.addColorStop(0.7, '#ff8c00'); // כתום
            gradient.addColorStop(1, 'rgba(255, 140, 0, 0.2)'); // רימלייט כתום
          } else {
            // פס שחור
            gradient.addColorStop(0, '#ffffff'); // היילייט לבן
            gradient.addColorStop(0.3, '#696969'); // אפור בהיר
            gradient.addColorStop(0.7, '#2c2c2c'); // שחור
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0.4)'); // רימלייט שחור
          }
        } else if (p.skin === 'ice') {
          // אפקט קרח - גרדיאנט תכלת-כחול
          gradient.addColorStop(0, '#ffffff'); // היילייט לבן
          gradient.addColorStop(0.3, '#87ceeb'); // תכלת
          gradient.addColorStop(0.7, '#00d4ff'); // כחול בהיר
          gradient.addColorStop(1, 'rgba(0, 100, 200, 0.2)'); // רימלייט כחול
        } else if (p.skin === 'dark') {
          // אפקט כהה - גרדיאנט שחור-אפור
          gradient.addColorStop(0, '#ffffff'); // היילייט לבן
          gradient.addColorStop(0.3, '#696969'); // אפור בהיר
          gradient.addColorStop(0.7, '#4a4a4a'); // אפור כהה
          gradient.addColorStop(1, 'rgba(0, 0, 0, 0.4)'); // רימלייט שחור
        } else {
          // סגנון קלאסי
          gradient.addColorStop(0, '#ffffff'); // היילייט לבן
          gradient.addColorStop(0.3, segmentColor);
          gradient.addColorStop(0.8, segmentColor);
          gradient.addColorStop(1, 'rgba(0, 0, 0, 0.1)'); // רימלייט דק
        }
        
        ctx.fillStyle = gradient;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(seg.x, seg.y, size, 0, Math.PI * 2);
        ctx.fill();
        
        // קו מתאר עדין
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });
      
      // ראש מיוחד - גדול יותר כמו בתמונה
      if (p.segments.length > 0) {
        const head = p.segments[0];
        const headSize = 18; // ראש גדול יותר כמו בתמונה
        
        // זוהר חזק יותר לראש
        const headColor = p.headColor || p.color;
        ctx.shadowColor = headColor;
        ctx.shadowBlur = 15 + (p === state.me ? state.me.glow * 25 : 0);
        
        // גרדיאנט ראש פלסטיק מבריק מתקדם עם אפקטים
        const headGradient = ctx.createRadialGradient(
          head.x - headSize * 0.25, head.y - headSize * 0.25, 0, // היילייט למעלה-שמאל
          head.x, head.y, headSize
        );
        
        // אפקטים מיוחדים לראש
        if (p.special && p.skin === 'flame') {
          // ראש להבה - גרדיאנט צהוב-כתום-אדום
          headGradient.addColorStop(0, '#ffffff'); // היילייט לבן
          headGradient.addColorStop(0.2, '#ffff00'); // צהוב
          headGradient.addColorStop(0.4, '#ff8c00'); // כתום
          headGradient.addColorStop(0.7, '#ff4500'); // אדום
          headGradient.addColorStop(1, 'rgba(139, 0, 0, 0.2)'); // רימלייט כהה
        } else if (p.special && p.skin === 'rainbow') {
          // ראש קשת - גרדיאנט צבעוני
          headGradient.addColorStop(0, '#ffffff'); // היילייט לבן
          headGradient.addColorStop(0.3, headColor);
          headGradient.addColorStop(0.7, headColor);
          headGradient.addColorStop(1, 'rgba(0, 0, 0, 0.1)'); // רימלייט דק
        } else if (p.skin === 'tiger') {
          // ראש טיגריס - כתום עם פסים שחורים
          headGradient.addColorStop(0, '#ffffff'); // היילייט לבן
          headGradient.addColorStop(0.3, '#ffa502'); // כתום בהיר
          headGradient.addColorStop(0.7, '#ff8c00'); // כתום
          headGradient.addColorStop(1, 'rgba(255, 140, 0, 0.2)'); // רימלייט כתום
        } else if (p.skin === 'ice') {
          // ראש קרח - גרדיאנט תכלת-כחול
          headGradient.addColorStop(0, '#ffffff'); // היילייט לבן
          headGradient.addColorStop(0.3, '#87ceeb'); // תכלת
          headGradient.addColorStop(0.7, '#00d4ff'); // כחול בהיר
          headGradient.addColorStop(1, 'rgba(0, 100, 200, 0.15)'); // רימלייט כחול
        } else if (p.skin === 'dark') {
          // ראש כהה - גרדיאנט שחור-אפור
          headGradient.addColorStop(0, '#ffffff'); // היילייט לבן
          headGradient.addColorStop(0.3, '#696969'); // אפור בהיר
          headGradient.addColorStop(0.7, '#4a4a4a'); // אפור כהה
          headGradient.addColorStop(1, 'rgba(0, 0, 0, 0.3)'); // רימלייט שחור
        } else {
          // סגנון קלאסי
          headGradient.addColorStop(0, '#ffffff'); // היילייט לבן
          headGradient.addColorStop(0.3, headColor);
          headGradient.addColorStop(0.8, headColor);
          headGradient.addColorStop(1, 'rgba(0, 0, 0, 0.1)'); // רימלייט דק
        }
        
        ctx.fillStyle = headGradient;
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(head.x, head.y, headSize, 0, Math.PI * 2);
        ctx.fill();
        
        // קו מתאר עדין לראש
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        
        // עיניים מתקדמות עם אפקטים
        if (p.skin === 'flame') {
          // עיניים לוהטות - צהובות עם אישונים אדומים
          ctx.fillStyle = '#ffff00';
          ctx.shadowColor = '#ff4500';
          ctx.shadowBlur = 3;
          ctx.beginPath();
          ctx.arc(head.x - 4, head.y - 4, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(head.x + 4, head.y - 4, 2.5, 0, Math.PI * 2);
          ctx.fill();
          
          // אישונים אדומים
          ctx.fillStyle = '#ff0000';
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.arc(head.x - 4, head.y - 4, 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(head.x + 4, head.y - 4, 1, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.skin === 'tiger') {
          // עיניים של טיגריס - כתומות עם אישונים שחורים
          ctx.fillStyle = '#ffa502';
          ctx.shadowColor = '#ff8c00';
          ctx.shadowBlur = 3;
          ctx.beginPath();
          ctx.arc(head.x - 4, head.y - 4, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(head.x + 4, head.y - 4, 2.5, 0, Math.PI * 2);
          ctx.fill();
          
          // אישונים שחורים
          ctx.fillStyle = '#000000';
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.arc(head.x - 4, head.y - 4, 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(head.x + 4, head.y - 4, 1, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.skin === 'ice') {
          // עיניים קרות - כחולות עם אישונים לבנים
          ctx.fillStyle = '#00d4ff';
          ctx.shadowColor = '#87ceeb';
          ctx.shadowBlur = 3;
          ctx.beginPath();
          ctx.arc(head.x - 4, head.y - 4, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(head.x + 4, head.y - 4, 2.5, 0, Math.PI * 2);
          ctx.fill();
          
          // אישונים לבנים
          ctx.fillStyle = '#ffffff';
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.arc(head.x - 4, head.y - 4, 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(head.x + 4, head.y - 4, 1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // עיניים רגילות - לבנות עם אישונים שחורים
          ctx.fillStyle = '#ffffff';
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.arc(head.x - 4, head.y - 4, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(head.x + 4, head.y - 4, 2.5, 0, Math.PI * 2);
          ctx.fill();
          
          // אישונים שחורים
          ctx.fillStyle = '#000000';
          ctx.beginPath();
          ctx.arc(head.x - 4, head.y - 4, 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(head.x + 4, head.y - 4, 1, 0, Math.PI * 2);
          ctx.fill();
        }
        
        // שם הנחש
        if (p.name) {
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 12px Arial';
          ctx.textAlign = 'center';
          ctx.shadowColor = '#000000';
          ctx.shadowBlur = 2;
          ctx.fillText(p.name, head.x, head.y - 20);
          ctx.shadowBlur = 0;
        }
      }
      
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    }

    ctx.restore();
    
    // ציור UI
    drawUI();
  }

  function drawUI() {
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    if (state.showBattlePass) {
      drawBattlePass(dpr);
      return;
    }
    
    // לוח תוצאות (ימין עליון)
    // Leaderboard hidden by request
    const players = Array.from(state.players.values()).sort((a, b) => (b.score || 0) - (a.score || 0));
    
    // מיני-מפה (ימין תחתון)
    const minimapSize = 120 / dpr;
    const minimapX = canvas.width / dpr - minimapSize - 20 / dpr;
    const minimapY = canvas.height / dpr - minimapSize - 20 / dpr;
    
    // רקע מיני-מפה
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.beginPath();
    ctx.arc(minimapX + minimapSize / 2, minimapY + minimapSize / 2, minimapSize / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // ציור נחשים במיני-מפה
    const scale = minimapSize / state.worldSize;
    players.forEach(player => {
      if (player.segments.length > 0) {
        const head = player.segments[0];
        const mapX = minimapX + minimapSize / 2 + (head.x - state.camera.x) * scale;
        const mapY = minimapY + minimapSize / 2 + (head.y - state.camera.y) * scale;
        
        if (mapX > minimapX && mapX < minimapX + minimapSize && 
            mapY > minimapY && mapY < minimapY + minimapSize) {
          ctx.fillStyle = player === state.me ? '#ffffff' : player.color;
          ctx.beginPath();
          ctx.arc(mapX, mapY, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
    
    // ניקוד (שמאל עליון)
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${20 / dpr}px Arial`;
    ctx.textAlign = 'left';
    ctx.shadowColor = '#000000';
    ctx.shadowBlur = 2;
    ctx.fillText(`ניקוד: ${state.score}`, 20 / dpr, 40 / dpr);
    ctx.shadowBlur = 0;

    // הודעת האצה
    ctx.fillStyle = '#00ffff';
    ctx.font = `bold ${16 / dpr}px Arial`;
    ctx.textAlign = 'left';
    ctx.shadowColor = '#000000';
    ctx.shadowBlur = 2;
    ctx.fillText('החזק עכבר להאצה!', 20 / dpr, 70 / dpr);
    ctx.shadowBlur = 0;

    // הודעת אוכל מנחשים מתים
    ctx.fillStyle = '#ff6b6b';
    ctx.font = `bold ${14 / dpr}px Arial`;
    ctx.textAlign = 'left';
    ctx.shadowColor = '#000000';
    ctx.shadowBlur = 2;
    ctx.fillText('נחשים מתים יוצרים אוכל!', 20 / dpr, 95 / dpr);
    ctx.shadowBlur = 0;

    // כפתור Battle Pass (שמאל עליון)
    const { x: bpX, y: bpY, w: bpW, h: bpH } = getBattlePassButtonRect();
    ctx.fillStyle = '#ffcc00';
    roundRect(ctx, bpX, bpY, bpW, bpH, 14 / dpr);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2 / dpr;
    ctx.stroke();
    ctx.fillStyle = '#000';
    ctx.font = `bold ${22 / dpr}px Arial`;
    ctx.textAlign = 'center';
    ctx.fillText('BATTLE PASS', bpX + bpW / 2, bpY + bpH / 1.6);
    // טקסט עזרה
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = `${12 / dpr}px Arial`;
    ctx.fillText('או לחצו B לפתיחה', bpX + bpW / 2, bpY + bpH + 18 / dpr);

    // כפתורי סקינים (שמאל תחתון)
    const skinButtonSize = 40 / dpr;
    const skinButtonY = canvas.height / dpr - skinButtonSize - 20 / dpr;
    const skinNames = ['classic', 'rainbow', 'tiger', 'flame', 'ice', 'dark'];
    
    skinNames.forEach((skinName, index) => {
      const buttonX = 20 / dpr + index * (skinButtonSize + 10 / dpr);
      const isSelected = state.selectedSkin === skinName;
      
      // רקע כפתור
      ctx.fillStyle = isSelected ? '#00ff00' : 'rgba(255, 255, 255, 0.2)';
      ctx.fillRect(buttonX, skinButtonY, skinButtonSize, skinButtonSize);
      
      // מסגרת
      ctx.strokeStyle = isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(buttonX, skinButtonY, skinButtonSize, skinButtonSize);
      
      // צבע סקין
      const skin = SNAKE_SKINS[skinName];
      if (skin) {
        ctx.fillStyle = skin.headColor;
        ctx.beginPath();
        ctx.arc(buttonX + skinButtonSize/2, skinButtonY + skinButtonSize/2, skinButtonSize/3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    
    // הודעת משחק הסתיים
    if (state.gameOver) {
      ctx.fillStyle = 'rgba(255, 0, 0, 0.9)';
      ctx.font = `bold ${32 / dpr}px Arial`;
      ctx.textAlign = 'center';
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 4;
      ctx.fillText('משחק הסתיים!', canvas.width / dpr / 2, canvas.height / dpr / 2);
      ctx.font = `${20 / dpr}px Arial`;
      ctx.fillText(`ניקוד סופי: ${state.score}`, canvas.width / dpr / 2, canvas.height / dpr / 2 + 40);
      ctx.shadowBlur = 0;
    }
  }

  // עזר: בדיקת לחיצה על כפתורי הסקינים
  function getSkinButtonHit(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const skinButtonSize = 40 / dpr;
    const skinButtonY = canvas.height / dpr - skinButtonSize - 20 / dpr;
    const skinNames = ['classic', 'rainbow', 'tiger', 'flame', 'ice', 'dark'];
    for (let i = 0; i < skinNames.length; i++) {
      const buttonX = 20 / dpr + i * (skinButtonSize + 10 / dpr);
      if (x >= buttonX && x <= buttonX + skinButtonSize &&
          y >= skinButtonY && y <= skinButtonY + skinButtonSize) {
        return skinNames[i];
      }
    }
    return null;
  }

  // החלפת סקין פנימית (לשימוש מתוך מאזיני אירועים)
  function applySkin(skinName) {
    if (!SNAKE_SKINS[skinName]) return;
    state.selectedSkin = skinName;
    if (state.me) {
      const selectedSkin = SNAKE_SKINS[skinName];
      state.me.skin = skinName;
      state.me.headColor = selectedSkin.headColor;
      state.me.bodyColor = selectedSkin.bodyColor;
      state.me.tailColor = selectedSkin.tailColor;
      state.me.headType = selectedSkin.headType;
      state.me.special = selectedSkin.special;
    }
  }

  // לולאת משחק – fixed timestep 60fps עם accumulator
  let raf = 0;
  let last = performance.now();
  let accumulator = 0;
  const FIXED_DT = 1 / 60; // ~16.67ms
  function loop(now) {
    let frameTime = (now - last) / 1000;
    if (frameTime > 0.25) frameTime = 0.25; // guard on tab switching
    last = now;
    accumulator += frameTime;
    while (accumulator >= FIXED_DT) {
      update(FIXED_DT);
      accumulator -= FIXED_DT;
    }
    draw();
    raf = requestAnimationFrame(loop);
  }

  function start() {
    if (state.running) return;
    state.running = true;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function stop() {
    state.running = false;
    cancelAnimationFrame(raf);
  }

  // שליטה בעכבר/מגע (Pointer Events)
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    state.mousePos.x = e.clientX - rect.left;
    state.mousePos.y = e.clientY - rect.top;
  });

  // האצה כשלחוצים על הקלט
  canvas.addEventListener('pointerdown', (e) => {
    // אם לוחצים על כפתור סקין – אל תאיץ, רק החלף סקין
    const hit = getSkinButtonHit(e.clientX, e.clientY);
    if (hit) {
      applySkin(hit);
      return; // ביטול האצה ורעידות
    }
    // אם לוחצים על כפתור Battle Pass – פתח
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const bp = getBattlePassButtonRect();
    if (x >= bp.x && x <= bp.x + bp.w && y >= bp.y && y <= bp.y + bp.h) {
      state.showBattlePass = true;
      return;
    }
    state.mousePressed = true;
  });
  
  canvas.addEventListener('pointerup', () => {
    state.mousePressed = false;
  });
  
  // גם כשלוחצים מחוץ לקנבס
  window.addEventListener('pointerup', () => {
    state.mousePressed = false;
  });

  // כפתורי סקינים – שימוש ב-hit-test אחיד כדי למנוע double-trigger
  canvas.addEventListener('click', (e) => {
    // אם תצוגת Battle Pass פעילה - בדיקת כפתור סגירה
    if (state.showBattlePass && battlePassCloseArea) {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const a = battlePassCloseArea;
      // בדיקת כפתור סגירה
      if (x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h) {
        state.showBattlePass = false;
        return;
      }
      // בדיקת כפתורי דרישה/פרימיום
      if (bpHit.claimAreas && bpHit.claimAreas.length) {
        for (const area of bpHit.claimAreas) {
          if (x >= area.x && x <= area.x + area.w && y >= area.y && y <= area.y + area.h) {
            handleBattlePassClick(area);
            return;
          }
        }
      }
    }
    // כפתורי סקינים
    const hit = getSkinButtonHit(e.clientX, e.clientY);
    if (hit) { applySkin(hit); return; }
    // אזור “באטל פאס” – שמאל עליון
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const bp = getBattlePassButtonRect();
    if (!state.showBattlePass && x >= bp.x && x <= bp.x + bp.w && y >= bp.y && y <= bp.y + bp.h) {
      state.showBattlePass = true;
    }
  });

  // שליטה במקלדת (גיבוי)
  window.addEventListener("keydown", (e) => {
    if (!state.me) return;
    switch (e.key) {
      case "ArrowUp":    if (state.me.dir.y !== 1)  state.me.dir = { x: 0, y: -1 }; break;
      case "ArrowDown":  if (state.me.dir.y !== -1) state.me.dir = { x: 0, y: 1 };  break;
      case "ArrowLeft":  if (state.me.dir.x !== 1)  state.me.dir = { x: -1, y: 0 }; break;
      case "ArrowRight": if (state.me.dir.x !== -1) state.me.dir = { x: 1, y: 0 };  break;
      case "b":
      case "B":
        state.showBattlePass = !state.showBattlePass;
        break;
    }
  });

  return {
    spawnLocalPlayer,
    start,
    stop,
    getScore: () => state.score,
    changeSkin(skinName) {
      if (SNAKE_SKINS[skinName]) {
        state.selectedSkin = skinName;
        // אם השחקן כבר קיים, עדכן אותו
        if (state.me) {
          const selectedSkin = SNAKE_SKINS[skinName];
          state.me.skin = skinName;
          state.me.headColor = selectedSkin.headColor;
          state.me.bodyColor = selectedSkin.bodyColor;
          state.me.tailColor = selectedSkin.tailColor;
          state.me.headType = selectedSkin.headType;
          state.me.special = selectedSkin.special;
        }
      }
    },
    getAvailableSkins() {
      return Object.keys(SNAKE_SKINS);
    },
    getCurrentSkin() {
      return state.selectedSkin;
    },
    destroy() {
      stop();
      window.removeEventListener("resize", resize);
    },
  };
}







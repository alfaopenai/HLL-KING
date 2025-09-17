
import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Maximize2, RotateCcw, Square, Gamepad2, Map as MapIcon, Palette } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { createGame } from "@/lib/game";
import screenfull from "screenfull";
import { useIsMobile } from "@/hooks/use-mobile";
import nipplejs from "nipplejs";

export default function Game() {
  const { state } = useLocation();
  const options = state ?? { mapId: "default", mode: "solo" };

  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const gameRef = useRef(null);
  const [score, setScore] = useState(0);
  const isMobile = useIsMobile();
  const joystickZoneRef = useRef(null);
  const [leaders, setLeaders] = useState([]);
  const [currentSkin, setCurrentSkin] = useState("classic");
  const [boostActive, setBoostActive] = useState(false);

  // Try to lock orientation to portrait on mobile webviews
  useEffect(() => {
    try {
      if (isMobile && typeof screen !== 'undefined' && screen.orientation?.lock) {
        screen.orientation.lock('portrait').catch(() => {});
      }
    } catch (_) {}
  }, [isMobile]);

  // Poll leaderboard from game state
  useEffect(() => {
    const id = setInterval(() => {
      if (!gameRef.current?.getPlayers) return;
      const arr = gameRef.current.getPlayers() || [];
      arr.sort((a,b) => (b.score||0) - (a.score||0));
      setLeaders(arr.slice(0,5));
    }, 500);
    return () => clearInterval(id);
  }, []);
  

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (gameRef.current) return; // prevent double initialization

    const game = createGame({ canvas, mapId: options.mapId, mode: options.mode });
    game.spawnLocalPlayer(); // ensure the local player exists before the loop starts
    game.start();            // kick off the render/update loop
    gameRef.current = game;

    // Poll the score so the HUD stays in sync with the engine
    const scoreInterval = setInterval(() => {
      if (gameRef.current) {
        setScore(gameRef.current.getScore());
        if (typeof gameRef.current.getCurrentSkin === "function") {
          setCurrentSkin(gameRef.current.getCurrentSkin() || "classic");
        }
      }
    }, 120);

    return () => {
      clearInterval(scoreInterval);
      gameRef.current?.destroy?.();
      gameRef.current = null;
    };
  }, [options.mapId, options.mode]);

  const MODE_LABELS = {
    solo: "סולו",
    fast: "מהיר",
    precision: "דיוק",
    squad: "קבוצה",
  };

  const MAP_LABELS = {
    default: "זירה קלאסית",
    "battle_royale_10": "באטל רויאל",
    ice: "קרח",
  };

  const SKIN_LABELS = {
    classic: "קלאסי",
    rainbow: "קשת",
    tiger: "טיגר",
    flame: "להבה",
    ice: "קרח",
    dark: "לילה",
  };

  const modeLabel = MODE_LABELS[options.mode] || options.mode;
  const mapLabel = MAP_LABELS[options.mapId] || options.mapId;
  const skinLabel = SKIN_LABELS[currentSkin] || currentSkin;

  const mobileActions = [
    { id: "mode", helper: "מצב משחק", label: modeLabel, Icon: Gamepad2 },
    { id: "map", helper: "מפה", label: mapLabel, Icon: MapIcon },
    { id: "skin", helper: "סקין", label: skinLabel, Icon: Palette },
  ];



  // Mount virtual joystick on mobile
  useEffect(() => {
    if (!isMobile || !joystickZoneRef.current || !canvasRef.current || !gameRef.current) return;
    const zone = joystickZoneRef.current;
    const joystick = nipplejs.create({ zone, mode: 'dynamic', size: 110, color: 'white', threshold: 0.1, restJoystick: true });

    const updatePointer = (data) => {
      const rect = canvasRef.current.getBoundingClientRect();
      const cx = rect.width / 2; const cy = rect.height / 2;
      const dist = Math.min(80, data.distance || 0);
      const rad = data.angle?.radian ?? 0;
      const dx = Math.cos(rad) * dist; const dy = Math.sin(rad) * dist;
      gameRef.current.setPointerCanvas(cx + dx, cy + dy);
    };

    joystick.on('move', (_, data) => updatePointer(data));
    joystick.on('end', () => {
      const rect = canvasRef.current.getBoundingClientRect();
      gameRef.current.setPointerCanvas(rect.width / 2, rect.height / 2);
      gameRef.current.setBoost(false);
    });

    return () => { try { joystick.destroy(); } catch {} };
  }, [isMobile]);


  return (
    <div
      ref={containerRef}
      className="game-container-3d relative h-[100dvh] min-h-[100dvh] w-full overflow-hidden bg-[#090f21] text-white"
    >
      <canvas
        id="game-canvas"
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        style={{ touchAction: 'none' }}
      />

      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top,rgba(63,94,251,0.18),transparent_70%)]" />

      {/* Top HUD */}
      <div className="absolute inset-x-0 top-0 z-[210] px-4 pt-safe pointer-events-none">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
            <div className="pointer-events-none snakeio-chip bg-black/40 px-4 py-2 backdrop-blur">
              <span className="snakeio-chip-label text-xs">ניקוד</span>
              <span className="snakeio-chip-value text-lg">{Math.floor(score)}</span>
            </div>
            {!isMobile && (
              <div className="hidden md:flex items-center gap-2 text-xs text-white/70">
                {mobileActions.map((action) => {
                  const Icon = action.Icon;
                  return (
                    <div
                      key={`desktop-${action.id}`}
                      className="flex items-center gap-2 rounded-full bg-white/5 px-3 py-1"
                    >
                      <Icon className="h-3.5 w-3.5 text-white/80" />
                      <span className="font-medium text-white/80">{action.label}</span>
                    </div>
                  );
                })}
              </div>
            )}
            {!isMobile && leaders.length > 0 && (
              <div className="pointer-events-auto snakeio-panel rounded-xl px-4 py-3 backdrop-blur">
                <div className="mb-2 text-xs uppercase tracking-wide text-white/60">לוח מובילים</div>
                <div className="space-y-1.5">
                  {leaders.map((p, idx) => (
                    <div key={p.id ?? idx} className="flex items-center gap-3 text-sm">
                      <span className="w-4 text-white/50">{idx + 1}.</span>
                      <span className="flex-1 truncate font-medium text-white/90">{p.name || 'שחקן'}</span>
                      <span className="font-semibold text-white/80">{Math.floor(p.score ?? 0)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center justify-end gap-2 md:gap-3 pointer-events-auto">
            <Button
              variant="outline"
              className="flex items-center gap-2 bg-black/30 border-white/20 text-white hover:bg-black/20 backdrop-blur"
              onClick={() => {
                if (screenfull?.isEnabled && containerRef.current) {
                  screenfull.toggle(containerRef.current);
                }
              }}
            >
              <Maximize2 className="h-4 w-4" />
              מסך מלא
            </Button>
            <Link to={createPageUrl('Lobby')} className="pointer-events-auto">
              <Button
                variant="outline"
                className="flex items-center gap-2 bg-black/30 border-white/20 text-white hover:bg-black/20 backdrop-blur"
              >
                <ArrowLeft className="h-4 w-4" />
                חזרה
              </Button>
            </Link>
          </div>
        </div>
        {isMobile && leaders.length > 0 && (
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {leaders.map((p, idx) => (
              <div
                key={p.id ?? idx}
                className="snakeio-panel min-w-[120px] rounded-xl px-3 py-2 text-sm backdrop-blur"
              >
                <div className="flex items-center justify-between text-xs text-white/70">
                  <span>{idx + 1}. {p.name || 'שחקן'}</span>
                  <span className="font-semibold text-white/90">{Math.floor(p.score ?? 0)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Desktop controls */}
      {!isMobile && (
        <div className="pointer-events-auto absolute inset-x-0 bottom-10 z-[210] flex justify-center gap-4">
          <Button
            onClick={() => {
              if (gameRef.current) {
                gameRef.current.stop();
                gameRef.current.spawnLocalPlayer();
                gameRef.current.start();
              }
            }}
            variant="outline"
            className="btn-3d interactive-3d flex items-center gap-2 bg-black/30 border-white/20 text-white hover:bg-black/20 backdrop-blur"
          >
            <RotateCcw className="h-4 w-4" />
            התחל מחדש
          </Button>

          <Button
            onClick={() => {
              if (gameRef.current) {
                gameRef.current.stop();
              }
            }}
            variant="outline"
            className="btn-3d interactive-3d flex items-center gap-2 bg-black/30 border-white/20 text-white hover:bg-black/20 backdrop-blur"
          >
            <Square className="h-4 w-4" />
            עצור
          </Button>
        </div>
      )}

      {/* Mobile controls */}
      {isMobile && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[210] px-4 pb-safe pb-5">
          <div className="rounded-3xl border border-white/10 bg-black/45 px-4 py-3 shadow-[0_-20px_40px_rgba(9,15,33,0.75)] backdrop-blur-xl">
            <div className="flex items-center justify-between gap-2 text-xs">
              {mobileActions.map((action) => {
                const Icon = action.Icon;
                return (
                  <button
                    key={action.id}
                    type="button"
                    className="pointer-events-auto flex min-w-0 flex-1 items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-left text-white/90 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[0.7rem] text-white/60">{action.helper}</div>
                      <div className="truncate text-sm font-medium">{action.label}</div>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex items-end justify-between gap-4">
              <div
                ref={joystickZoneRef}
                className="pointer-events-auto relative flex h-[40vw] w-[40vw] max-h-[220px] max-w-[220px] items-center justify-center rounded-3xl border border-white/10 bg-black/25"
              >
                <span className="pointer-events-none text-[0.7rem] text-white/45">החלקה</span>
              </div>
              <div className="pointer-events-auto flex flex-col items-end gap-2">
                <span className="text-xs text-white/60">בוסט</span>
                <button
                  type="button"
                  aria-label="הפעל בוסט"
                  className={`snakeio-boost shadow-xl transition-transform duration-150 ${boostActive ? "scale-110" : ""}`}
                  onPointerDown={() => {
                    setBoostActive(true);
                    gameRef.current?.setBoost(true);
                  }}
                  onPointerUp={() => {
                    setBoostActive(false);
                    gameRef.current?.setBoost(false);
                  }}
                  onPointerCancel={() => {
                    setBoostActive(false);
                    gameRef.current?.setBoost(false);
                  }}
                  onPointerLeave={() => {
                    setBoostActive(false);
                    gameRef.current?.setBoost(false);
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}














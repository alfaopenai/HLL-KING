
import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Play, RotateCcw, Trophy, Crown } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { createGame } from "@/lib/game";

export default function Game() {
  const { state } = useLocation();
  const options = state ?? { mapId: "default", mode: "solo" };

  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const [score, setScore] = useState(0);
  

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (gameRef.current) return; // מגן מסטריקט־מוד

    const game = createGame({ canvas, mapId: options.mapId, mode: options.mode });
    game.spawnLocalPlayer(); // ← כאן הנחש שלך מוקם תמיד
    game.start();            // ← מתחילים רינדור
    gameRef.current = game;

    // עדכון ניקוד
    const scoreInterval = setInterval(() => {
      if (gameRef.current) {
        setScore(gameRef.current.getScore());
      }
    }, 100);

    return () => {
      clearInterval(scoreInterval);
      gameRef.current?.destroy?.();
      gameRef.current = null;
    };
  }, [options.mapId, options.mode]);

  

    return (
    <div className="game-container-3d min-h-screen">
      {/* Floating particles background */}
      <div className="particles-bg">
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
      </div>
      
      <div className="p-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-center justify-between mb-6 depth-layer-2"
        >
            <Link to={createPageUrl("Lobby")}>
            <Button variant="ghost" className="text-white hover:bg-white/10 interactive-3d">
              <ArrowLeft className="w-5 h-5 mr-2" />
              חזרה לבית
            </Button>
            </Link>
          
          <div className="text-center">
            <motion.h1 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="text-3xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent text-3d"
            >
              Snake Stars
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="text-white/70 text-3d"
            >
              משחק מרובה משתתפים
            </motion.p>
          </div>
          
          <div className="score-3d interactive-3d hidden">
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-400">{score}</div>
              <div className="text-sm text-white/70">ניקוד</div>
            </div>
          </div>
        </motion.div>

                {/* הקנבס תמיד קיים בדום, לא מותנה בשום state */}
            <div className="game-board-3d p-4">
          <div className="relative">
              <canvas
              id="game-canvas" 
                ref={canvasRef}
                className="w-full h-auto border-2 border-white/20 rounded-lg shadow-2xl"
              style={{ maxHeight: '70vh' }}
              />
            {/* אפקט זוהר סביב הקנבס */}
            <div className="absolute inset-0 rounded-lg shadow-[0_0_50px_rgba(255,215,0,0.3)] pointer-events-none"></div>
          </div>
      </div>

            {/* Game Controls */}
            <div className="flex justify-center gap-4 mt-6">
              <Button
            onClick={() => {
              if (gameRef.current) {
                gameRef.current.stop();
                gameRef.current.spawnLocalPlayer();
                gameRef.current.start();
              }
            }}
                variant="outline"
                className="btn-3d interactive-3d"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                משחק חדש
              </Button>
              
              <Button
            onClick={() => {
              if (gameRef.current) {
                gameRef.current.stop();
              }
            }}
                variant="outline"
                className="btn-3d interactive-3d"
          >
            עצור משחק
              </Button>
            </div>
      </div>
    </div>
  );
}


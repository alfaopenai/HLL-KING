
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Gamepad2 } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const SHOP_ITEMS = {
  snakes: [
    { id: "classic", name: "קלאסי", price: 0, rarity: "common", description: "הנחש הבסיסי", color: ["#1e3a8a", "#1e40af"], headType: "classic" },
    { id: "fire_snake", name: "נחש אש", price: 150, rarity: "epic", description: "נחש מיוחד עם אפקטי אש", color: ["#ff4444", "#ff8800"], headType: "fire" },
    { id: "ice_snake", name: "נחש קרח", price: 200, rarity: "legendary", description: "נחש קפוא עם כוחות קרח", color: ["#44ddff", "#0088ff"], headType: "ice" },
    { id: "golden_snake", name: "נחש זהב", price: 300, rarity: "legendary", description: "נחש זהוב נדיר מאוד", color: ["#ffdd44", "#ffaa00"], headType: "golden" },
    { id: "diamond_snake", name: "נחש יהלום", price: 500, rarity: "mythic", description: "הנחש הנדיר ביותר!", color: ["#ffffff", "#dddddd"], headType: "diamond" },
    { id: "dragon_snake", name: "נחש דרקון", price: 550, rarity: "mythic", description: "נחש אגדי עם ראש דרקון וצבעים משתנים!", color: ["#ff0066", "#00ffff"], isDragon: true, isRainbow: true, headType: "dragon" },
    { id: "rainbow_snake", name: "נחש קשת", price: 250, rarity: "epic", description: "נחש עם צבעי קשת", color: ["#ff69b4", "#9966ff"], headType: "rainbow" },
    { id: "shadow_snake", name: "נחש צל", price: 180, rarity: "rare", description: "נחש מסתורי וחשוך", color: ["#444444", "#000000"], headType: "shadow" },
    { id: "rabbit_snake", name: "ארנב", price: 120, rarity: "rare", description: "נחש ארנב חמוד", color: ["#ffffff", "#f0f0f0"], headType: "rabbit" },
    { id: "cat_snake", name: "חתול", price: 130, rarity: "rare", description: "נחש חתול ורוד", color: ["#ffb6c1", "#ff69b4"], headType: "cat" },
    { id: "corgi_snake", name: "קורגי", price: 140, rarity: "rare", description: "נחש קורגי כתום", color: ["#ffa500", "#ff8c00"], headType: "corgi" },
    { id: "flame_snake", name: "להבה", price: 160, rarity: "epic", description: "נחש להבה בוערת", color: ["#ff4500", "#ff6347"], headType: "flame" }
  ],
};

const RARITY_COLORS = {
  common: "bg-gray-500",
  rare: "bg-blue-500",
  epic: "bg-purple-500",
  legendary: "bg-orange-500",
  mythic: "bg-red-500"
};

export default function CurrentSnake({ player }) {
  const [time, setTime] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => setTime(Date.now()), 50);
    return () => clearInterval(interval);
  }, []);

  // Add safety check for player
  if (!player) {
    return (
      <Card className="card-3d bg-white/10 backdrop-blur-lg border-white/20 shadow-xl depth-layer-1">
        <CardContent className="p-6 text-center">
          <div className="w-16 h-16 bg-gray-400 rounded-full mx-auto mb-4 animate-pulse"></div>
          <h3 className="text-lg font-bold text-white mb-2 text-3d">טוען נחש...</h3>
          <p className="text-white/70 text-sm">מחכה לנתונים</p>
        </CardContent>
      </Card>
    );
  }

  const selectedSnake = SHOP_ITEMS.snakes.find(s => s.id === (player.selected_snake || 'classic')) || SHOP_ITEMS.snakes[0];

  const renderSnakePreview = (snake) => {
    return (
      <div className="w-full h-24 bg-gradient-to-r from-green-400/10 to-blue-500/10 rounded-lg mb-2 flex items-center justify-center overflow-hidden relative">
        <div className="flex items-center">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-6 h-6 rounded-full mx-1 ${snake.isRainbow ? 'animate-pulse' : ''}`}
              style={{
                background: snake.isRainbow 
                  ? `linear-gradient(45deg, hsl(${(time / 10 + i * 60) % 360}, 70%, 60%), hsl(${(time / 10 + i * 60 + 180) % 360}, 70%, 60%))`
                  : `linear-gradient(45deg, ${snake.color[0]}, ${snake.color[1]})`,
                transform: `scale(${1 - i * 0.1})`,
                zIndex: 4 - i
              }}
            />
          ))}
          
          {snake.isDragon ? (
            <div
              className="w-10 h-10 relative animate-pulse"
              style={{
                background: `linear-gradient(45deg, hsl(${time / 10 % 360}, 70%, 60%), hsl(${(time / 10 + 180) % 360}, 70%, 60%))`,
                borderRadius: '60% 40% 60% 40%',
                zIndex: 5
              }}
            >
              <div className="absolute top-1 left-1.5 w-1.5 h-2 bg-red-500 rounded-full shadow-lg"></div>
              <div className="absolute top-1 right-1.5 w-1.5 h-2 bg-red-500 rounded-full shadow-lg"></div>
              <div className="absolute top-1.5 left-2 w-0.5 h-0.5 bg-white rounded-full"></div>
              <div className="absolute top-1.5 right-2 w-0.5 h-0.5 bg-white rounded-full"></div>
            </div>
          ) : (
            <div
              className="w-8 h-8 rounded-full relative"
              style={{
                background: `linear-gradient(45deg, ${selectedSnake.color[0]}, ${selectedSnake.color[1]})`,
                zIndex: 5
              }}
            >
              <div className="absolute top-1.5 left-1.5 w-1 h-1 bg-white rounded-full"></div>
              <div className="absolute top-1.5 right-1.5 w-1 h-1 bg-white rounded-full"></div>
              <div className="absolute top-2 left-2 w-0.5 h-0.5 bg-black rounded-full"></div>
              <div className="absolute top-2 right-2 w-0.5 h-0.5 bg-black rounded-full"></div>
            </div>
          )}
        </div>
      </div>
    );
  };
  
  return (
    <Card className="card-3d bg-white/10 backdrop-blur-lg border-white/20 shadow-xl depth-layer-1">
        <CardHeader className="pb-2">
            <CardTitle className="text-white text-lg flex items-center gap-2 text-3d">
                <Gamepad2 className="w-5 h-5" />
                הנחש הנוכחי שלך
            </CardTitle>
        </CardHeader>
        <CardContent>
            {renderSnakePreview(selectedSnake)}
            <div className="flex justify-between items-center">
                <div>
                    <p className="text-white font-bold text-3d">{selectedSnake.name}</p>
                    <Badge className={`${RARITY_COLORS[selectedSnake.rarity]} text-white text-xs`}>
                      {selectedSnake.rarity === 'common' && 'נפוץ'}
                      {selectedSnake.rarity === 'rare' && 'נדיר'}
                      {selectedSnake.rarity === 'epic' && 'אפי'}
                      {selectedSnake.rarity === 'legendary' && 'אגדי'}
                      {selectedSnake.rarity === 'mythic' && 'מיתי'}
                    </Badge>
                </div>
                <Link to={createPageUrl("Shop")}>
                    <button className="text-sm text-yellow-400 hover:text-yellow-300 interactive-3d px-3 py-1 rounded hover:bg-yellow-400/10 transition-colors">
                      שנה
                    </button>
                </Link>
            </div>
        </CardContent>
    </Card>
  );
}

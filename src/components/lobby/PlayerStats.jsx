import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Medal, Trophy, Star, Target, Crown } from "lucide-react";
import { motion } from "framer-motion";

export default function PlayerStats({ player }) {
  // Add safety check for player
  if (!player) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-12"
      >
        {[1, 2, 3, 4, 5].map((i) => (
          <Card key={i} className="card-3d bg-gradient-to-r from-gray-500/20 to-gray-600/20 backdrop-blur-lg border-gray-400/30 shadow-xl">
            <CardContent className="p-6 text-center">
              <div className="w-8 h-8 bg-gray-400 rounded-full mx-auto mb-3 animate-pulse"></div>
              <div className="text-2xl font-bold text-white">...</div>
              <div className="text-sm text-white/70">טוען...</div>
            </CardContent>
          </Card>
        ))}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-12"
    >
      <Card className="card-3d bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-lg border-yellow-400/30 shadow-xl depth-layer-1">
        <CardContent className="p-6 text-center">
          <Medal className="w-8 h-8 text-yellow-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-white">{player.medals || 0}</div>
          <div className="text-sm text-white/70 text-3d">מדליות</div>
        </CardContent>
      </Card>

      <Card className="card-3d bg-gradient-to-r from-blue-500/20 to-purple-500/20 backdrop-blur-lg border-blue-400/30 shadow-xl depth-layer-1">
        <CardContent className="p-6 text-center">
          <Star className="w-8 h-8 text-blue-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-white">{player.coins || 0}</div>
          <div className="text-sm text-white/70 text-3d">מטבעות</div>
        </CardContent>
      </Card>

      <Card className="card-3d bg-gradient-to-r from-green-500/20 to-teal-500/20 backdrop-blur-lg border-green-400/30 shadow-xl depth-layer-1">
        <CardContent className="p-6 text-center">
          <Trophy className="w-8 h-8 text-green-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-white">{player.games_played || 0}</div>
          <div className="text-sm text-white/70 text-3d">משחקים</div>
        </CardContent>
      </Card>

      <Card className="card-3d bg-gradient-to-r from-red-500/20 to-pink-500/20 backdrop-blur-lg border-red-400/30 shadow-xl depth-layer-1">
        <CardContent className="p-6 text-center">
          <Target className="w-8 h-8 text-red-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-white">{player.highest_score || 0}</div>
          <div className="text-sm text-white/70 text-3d">שיא</div>
        </CardContent>
      </Card>

      <Card className="card-3d bg-gradient-to-r from-purple-500/20 to-indigo-500/20 backdrop-blur-lg border-purple-400/30 shadow-xl depth-layer-1">
        <CardContent className="p-6 text-center">
          <Crown className="w-8 h-8 text-purple-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-white">{player.battle_pass_tier || 1}</div>
          <div className="text-sm text-white/70 text-3d">באטל פאס</div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
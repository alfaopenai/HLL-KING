import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Award, Gamepad2, Palette, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";

export default function QuickActions({ player }) {
  // Add safety check for player
  if (!player) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-12"
      >
        <h2 className="text-3xl font-bold text-white mb-6 text-center">פעולות מהירות</h2>
        <div className="text-center text-white/70">
          טוען נתונים...
        </div>
      </motion.div>
    );
  }

  const actions = [
    {
      title: "באטל פאס",
      icon: Award,
      color: "from-orange-400 to-red-500",
      badge: `רמה ${player.battle_pass_tier || 1}`,
      link: "BattlePass"
    },
    {
      title: "הנחשים שלי",
      icon: Gamepad2,
      color: "from-green-400 to-blue-500",
      badge: `${(player.owned_snakes && player.owned_snakes.length) || 1} נחשים`,
      link: "Snakes"
    },
    {
      title: "סקינים",
      icon: Palette,
      color: "from-purple-400 to-pink-500",
      badge: `${(player.owned_skins && player.owned_skins.length) || 0} סקינים`,
      link: "Skins"
    },
    {
      title: "גאדג'טים",
      icon: Zap,
      color: "from-yellow-400 to-orange-500",
      badge: `${(player.owned_gadgets && player.owned_gadgets.length) || 0} גאדג'טים`,
      link: "Gadgets"
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="mb-12"
    >
      <h2 className="text-3xl font-bold text-white mb-6 text-center text-3d">פעולות מהירות</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {actions.map((action, index) => (
          <Link key={action.title} to={createPageUrl(action.link)}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              className="depth-layer-1"
            >
              <Card className="card-3d interactive-3d hover:bg-gradient-to-r hover:from-green-500/20 hover:to-blue-500/20 cursor-pointer">
                <CardContent className="p-6 text-center">
                  <div className={`w-16 h-16 bg-gradient-to-r ${action.color} rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                    <action.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2 text-3d">{action.title}</h3>
                  <Badge variant="secondary" className="bg-white/20 text-white">
                    {action.badge}
                  </Badge>
                </CardContent>
              </Card>
            </motion.div>
          </Link>
        ))}
      </div>
    </motion.div>
  );
}
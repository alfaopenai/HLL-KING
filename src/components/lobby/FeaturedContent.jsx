import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, Gift, Flame } from "lucide-react";
import { motion } from "framer-motion";

export default function FeaturedContent() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="mb-12 depth-layer-2"
    >
      <h2 className="text-3xl font-bold text-white mb-6 text-center text-3d">מומלץ השבוע</h2>
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="card-3d bg-gradient-to-r from-pink-500/20 to-rose-500/20 backdrop-blur-lg border-pink-400/30 shadow-xl interactive-3d">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-white flex items-center gap-2 text-3d">
                <Sparkles className="w-5 h-5" />
                נחש יהלום חדש!
              </CardTitle>
              <Badge className="bg-pink-500 text-white">חדש</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-white/70 mb-4 text-3d">נחש מיוחד עם יכולות מגיות!</p>
            <Button className="w-full btn-3d bg-gradient-to-r from-pink-400 to-rose-500 hover:from-pink-500 hover:to-rose-600">
              רכוש עכשיו
            </Button>
          </CardContent>
        </Card>

        <Card className="card-3d bg-gradient-to-r from-emerald-500/20 to-teal-500/20 backdrop-blur-lg border-emerald-400/30 shadow-xl interactive-3d">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-white flex items-center gap-2 text-3d">
                <Gift className="w-5 h-5" />
                תיבה חינמית יומית
              </CardTitle>
              <Badge className="bg-emerald-500 text-white">זמין</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-white/70 mb-4 text-3d">קבל פרסים חינם כל יום!</p>
            <Button className="w-full btn-3d bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600">
              פתח תיבה
            </Button>
          </CardContent>
        </Card>

        <Card className="card-3d bg-gradient-to-r from-orange-500/20 to-red-500/20 backdrop-blur-lg border-orange-400/30 shadow-xl interactive-3d">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-white flex items-center gap-2 text-3d">
                <Flame className="w-5 h-5" />
                אירוע מיוחד
              </CardTitle>
              <Badge className="bg-orange-500 text-white">פעיל</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-white/70 mb-4 text-3d">מדליות כפולות לכל המשחקים!</p>
            <Button className="w-full btn-3d bg-gradient-to-r from-orange-400 to-red-500 hover:from-orange-500 hover:to-red-600">
              השתתף עכשיו
            </Button>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
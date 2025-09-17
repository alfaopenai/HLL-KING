import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap, Shield, Magnet, Gem } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

const CHALLENGES = [
  { id: 'speed', label: 'בוסט מהירות', desc: 'מהירות 2x', icon: Zap },
  { id: 'shield', label: 'מגן', desc: 'הגנה פעם אחת', icon: Shield },
  { id: 'magnet', label: 'מגנט אוכל', desc: 'משיכה אוטומטית', icon: Magnet },
  { id: 'double_points', label: 'כפול נקודות', desc: 'נקודות 2x', icon: Gem },
];

export default function Challenges() {
  const [selected, setSelected] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const raw = localStorage.getItem('userPreferences');
      if (raw) {
        const prefs = JSON.parse(raw);
        setSelected(prefs.active_challenges || []);
      }
    } catch (_) {}
  }, []);

  const toggle = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const save = () => {
    try {
      const raw = localStorage.getItem('userPreferences');
      const prefs = raw ? JSON.parse(raw) : {};
      localStorage.setItem('userPreferences', JSON.stringify({
        ...prefs,
        active_challenges: selected,
      }));
    } catch (_) {}
    navigate(createPageUrl('Lobby'));
  };

  return (
    <div className="min-h-[100dvh] p-6 safe-pb">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="text-center mb-2">
          <h1 className="text-3xl font-bold text-white">אתגרים יומיים</h1>
          <p className="text-white/70">בחר יכולות מיוחדות שיופעלו במשחק</p>
        </div>

        <Card className="card-3d bg-white/10 border-white/20">
          <CardHeader className="text-center">
            <CardTitle className="text-white text-2xl">יכולות מיוחדות</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {CHALLENGES.map(({ id, label, desc, icon: Icon }) => {
              const active = selected.includes(id);
              return (
                <button
                  key={id}
                  onClick={() => toggle(id)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition ${active ? 'bg-green-500/20 border-green-400/40' : 'bg-white/10 border-white/20 hover:bg-white/15'}`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-6 h-6 ${active ? 'text-green-400' : 'text-white/80'}`} />
                    <span className="text-white font-semibold">{label}</span>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm ${active ? 'bg-green-500/30 text-green-200' : 'bg-white/10 text-white/70'}`}>{desc}</span>
                </button>
              );
            })}
          </CardContent>
        </Card>

        <div className="flex gap-3 justify-center">
          <Link to={createPageUrl('Lobby')}>
            <Button variant="outline" className="btn-3d border-white/20 text-white hover:bg-white/10">ביטול</Button>
          </Link>
          <Button onClick={save} className="btn-3d bg-gradient-to-r from-yellow-400 to-orange-500 text-black">שמירה</Button>
        </div>
      </div>
    </div>
  );
}

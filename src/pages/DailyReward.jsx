import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const REWARD_AMOUNT = 50;

export default function DailyRewardPage() {
  const [player, setPlayer] = useState(null);
  const [isClaiming, setIsClaiming] = useState(false);
  const [isClaimed, setIsClaimed] = useState(false);

  useEffect(() => {
    const userPreferences = localStorage.getItem('userPreferences');
    if (userPreferences) {
      const preferences = JSON.parse(userPreferences);
      setPlayer({
        id: 'local-player',
        coins: preferences.coins || 1000,
      });
    }
  }, []);

  const handleClaim = () => {
    if (!player || isClaiming || isClaimed) return;
    setIsClaiming(true);
    const now = new Date();
    setTimeout(() => {
      const userPreferences = localStorage.getItem('userPreferences');
      if (userPreferences) {
        const preferences = JSON.parse(userPreferences);
        const updated = {
          ...preferences,
          coins: (preferences.coins || 0) + REWARD_AMOUNT,
          last_daily_reward: now.toISOString()
        };
        localStorage.setItem('userPreferences', JSON.stringify(updated));
        setPlayer((p) => ({ ...p, coins: (p?.coins || 0) + REWARD_AMOUNT }));
      }
      setIsClaimed(true);
      setIsClaiming(false);
    }, 700);
  };

  return (
    <div className="min-h-[100dvh] p-6 safe-pb flex items-center justify-center">
      <div className="w-full max-w-xl card-3d bg-white/10 border border-white/20 rounded-2xl p-6 text-center">
        <div className="text-3xl font-extrabold mb-2">פרס יומי!</div>
        <div className="text-white/70 mb-6">חזור כל יום וקבל מטבעות</div>

        <div className="my-8 flex flex-col items-center justify-center">
          {isClaimed ? (
            <>
              <div className="text-6xl mb-3">✅</div>
              <div className="text-xl font-bold">קיבלת {REWARD_AMOUNT} מטבעות!</div>
            </>
          ) : (
            <>
              <div className="text-6xl mb-3">🎁</div>
              <div className="text-2xl font-bold mb-1">{REWARD_AMOUNT}</div>
              <div className="text-white/70">מטבעות</div>
            </>
          )}
        </div>

        <div className="flex gap-3 justify-center">
          <Link to={createPageUrl("Lobby")}>
            <Button variant="outline" className="btn-3d border-white/20 text-white hover:bg-white/10">חזרה</Button>
          </Link>
          {!isClaimed && (
            <Button onClick={handleClaim} disabled={isClaiming} className="btn-3d interactive-3d bg-gradient-to-r from-yellow-400 to-orange-500 text-black">
              {isClaiming ? 'מעבד…' : 'קבל!'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}



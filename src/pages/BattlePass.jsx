import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Award, Star, Crown, Zap, Gamepad2, Palette, Lock, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';

const BATTLE_PASS_REWARDS = [
  // Level 1
  { level: 1, free: { type: 'coins', amount: 50, name: '50 מטבעות' }, premium: { type: 'skin', id: 'rainbow', name: 'סקין קשת' } },
  // Level 2
  { level: 2, free: { type: 'medals', amount: 10, name: '10 מדליות' }, premium: { type: 'coins', amount: 100, name: '100 מטבעות' } },
  // Level 3
  { level: 3, free: { type: 'coins', amount: 75, name: '75 מטבעות' }, premium: { type: 'gadget', id: 'speed_boost', name: 'שיפור מהירות' } },
  // Level 4
  { level: 4, free: { type: 'medals', amount: 15, name: '15 מדליות' }, premium: { type: 'skin', id: 'galaxy', name: 'סקין גלקסיה' } },
  // Level 5
  { level: 5, free: { type: 'skin', id: 'fire', name: 'סקין אש' }, premium: { type: 'snake', id: 'fire_snake', name: 'נחש אש' } },
  // Level 6
  { level: 6, free: { type: 'coins', amount: 100, name: '100 מטבעות' }, premium: { type: 'gadget', id: 'shield', name: 'מגן הגנה' } },
  // Level 7
  { level: 7, free: { type: 'medals', amount: 20, name: '20 מדליות' }, premium: { type: 'coins', amount: 150, name: '150 מטבעות' } },
  // Level 8
  { level: 8, free: { type: 'gadget', id: 'magnet', name: 'מגנט אוכל' }, premium: { type: 'skin', id: 'neon', name: 'סקין ניאון' } },
  // Level 9
  { level: 9, free: { type: 'coins', amount: 125, name: '125 מטבעות' }, premium: { type: 'snake', id: 'ice_snake', name: 'נחש קרח' } },
  // Level 10 - Final Reward
  { level: 10, free: { type: 'snake', id: 'shadow_snake', name: 'נחש צל' }, premium: { type: 'snake', id: 'golden_snake', name: 'נחש זהב' } }
];

const PREMIUM_BATTLE_PASS_PRICE = 200; // מטבעות
const XP_PER_LEVEL = 100; // נקודות ניסיון לכל רמה

// helpers
const LS_KEY = 'bp_claimed_v1';
const readClaims = () => {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; }
};
const writeClaims = (data) => localStorage.setItem(LS_KEY, JSON.stringify(data));

export default function BattlePass() {
  const [player, setPlayer] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [claims, setClaims] = useState(() => readClaims());

  useEffect(() => {
    loadPlayer();
  }, []);

  const loadPlayer = async () => {
    setIsLoading(true);
    try {
      // Use local storage instead of base44 authentication
      const userPreferences = localStorage.getItem('userPreferences');
      if (userPreferences) {
        const preferences = JSON.parse(userPreferences);
        // Create a mock player object from local storage data
        const mockPlayer = {
          id: 'local-player',
          name: preferences.name,
          age: preferences.age,
          language: preferences.language,
          coins: 1000, // Default starting coins
          level: 1, // Default starting level
          experience: 0, // Default starting experience
          highest_score: 0, // Default highest score
          battle_pass_tier: 1, // Default battle pass tier
          games_played: 0, // Default games played
          owned_snakes: ['snake-1'], // Default starting snake
          owned_skins: [],
          owned_gadgets: [],
          medals: 0, // Default medals
          created_date: new Date().toISOString()
        };
        setPlayer(mockPlayer);
      }
    } catch (error) {
      console.error("Error loading player:", error);
    }
    setIsLoading(false);
  };

  const purchasePremiumBattlePass = async () => {
    if (!player || player.coins < PREMIUM_BATTLE_PASS_PRICE) return;
    
    try {
      const updateData = {
        coins: player.coins - PREMIUM_BATTLE_PASS_PRICE,
        battle_pass_tier: 3 // Premium tier
      };

      // Update local storage instead of base44
      const updatedPlayer = { ...player, ...updateData };
      setPlayer(updatedPlayer);
      
      // Save to local storage
      const userPreferences = localStorage.getItem('userPreferences');
      if (userPreferences) {
        const preferences = JSON.parse(userPreferences);
        localStorage.setItem('userPreferences', JSON.stringify({
          ...preferences,
          coins: updateData.coins,
          battle_pass_tier: updateData.battle_pass_tier
        }));
      }
    } catch (error) {
      console.error("Error purchasing premium battle pass:", error);
    }
  };

  const claimReward = async (level, isPremium) => {
    if (!player) return;

    const reward = BATTLE_PASS_REWARDS.find(r => r.level === level);
    if (!reward) return;

    const rewardData = isPremium ? reward.premium : reward.free;
    let updateData = { ...player };

    // Apply reward
    if (rewardData.type === 'coins') {
      updateData.coins += rewardData.amount;
    } else if (rewardData.type === 'medals') {
      updateData.medals = (updateData.medals || 0) + rewardData.amount;
    } else if (rewardData.type === 'snake') {
      if (!updateData.owned_snakes.includes(rewardData.id)) {
        updateData.owned_snakes = [...updateData.owned_snakes, rewardData.id];
      }
    } else if (rewardData.type === 'skin') {
      if (!updateData.owned_skins.includes(rewardData.id)) {
        updateData.owned_skins = [...updateData.owned_skins, rewardData.id];
      }
    } else if (rewardData.type === 'gadget') {
      if (!updateData.owned_gadgets.includes(rewardData.id)) {
        updateData.owned_gadgets = [...updateData.owned_gadgets, rewardData.id];
      }
    }

    try {
      // Update local storage instead of base44
      setPlayer(updateData);
      const newClaims = { ...claims, [`${level}-${isPremium?'p':'f'}`]: true };
      setClaims(newClaims);
      writeClaims(newClaims);
      
      // Save to local storage
      const userPreferences = localStorage.getItem('userPreferences');
      if (userPreferences) {
        const preferences = JSON.parse(userPreferences);
        localStorage.setItem('userPreferences', JSON.stringify({
          ...preferences,
          coins: updateData.coins,
          medals: updateData.medals,
          owned_snakes: updateData.owned_snakes,
          owned_skins: updateData.owned_skins,
          owned_gadgets: updateData.owned_gadgets
        }));
      }
      
      // toast could be used here; keep minimal
    } catch (error) {
      console.error("Error claiming reward:", error);
    }
  };

  const getRewardIcon = (type) => {
    switch (type) {
      case 'coins': return <Star className="w-5 h-5 text-yellow-400" />;
      case 'medals': return <Award className="w-5 h-5 text-orange-400" />;
      case 'snake': return <Gamepad2 className="w-5 h-5 text-green-400" />;
      case 'skin': return <Palette className="w-5 h-5 text-purple-400" />;
      case 'gadget': return <Zap className="w-5 h-5 text-blue-400" />;
      default: return <Star className="w-5 h-5" />;
    }
  };

  const canClaimReward = (level, isPremium) => {
    if (!player) return false;
    const currentLevel = Math.floor((player.games_played * 25) / XP_PER_LEVEL) + 1; // 25 XP per game
    const hasPremium = player.battle_pass_tier >= 3;
    
    if (level > currentLevel) return false;
    if (isPremium && !hasPremium) return false;
    const key = `${level}-${isPremium?'p':'f'}`;
    if (claims[key]) return false;
    return true;
  };

  const isRewardClaimed = (level, isPremium) => claims[`${level}-${isPremium?'p':'f'}`] === true;

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center safe-pb">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-yellow-400/30 border-t-yellow-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/70">טוען באטל פאס...</p>
        </div>
      </div>
    );
  }

  if (!player) {
    return (
      <div className="min-h-[100dvh] p-4 md:p-8 flex items-center justify-center safe-pb">
        <Card className="bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl max-w-md w-full">
          <CardContent className="text-center p-8">
            <Crown className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-4">לא נמצא שחקן</h2>
            <Link to={createPageUrl("Onboarding")}>
              <Button className="bg-gradient-to-r from-yellow-400 to-orange-500">
                צור פרופיל
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentLevel = Math.floor((player.games_played * 25) / XP_PER_LEVEL) + 1;
  const currentXP = (player.games_played * 25) % XP_PER_LEVEL;
  const hasPremium = player.battle_pass_tier >= 3;

  return (
    <div className="min-h-[100dvh] p-4 md:p-8 safe-pb">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
            <Link to={createPageUrl("Lobby")}>
              <Button variant="outline" size="icon" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
          <div className="flex items-center gap-3">
            <div className="px-3 py-1 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-bold shadow">
              <div className="flex items-center gap-2"><Star className="w-4 h-4" />{player.coins}</div>
            </div>
                  {!hasPremium && (
              <Button onClick={purchasePremiumBattlePass} disabled={player.coins < PREMIUM_BATTLE_PASS_PRICE} className="bg-yellow-400 text-black hover:bg-yellow-500 font-bold">
                <Crown className="w-4 h-4 mr-2" />קנה פרימיום
                    </Button>
                  )}
                </div>
              </div>

        {/* Track header */}
        <div className="text-center mb-4">
          <h1 className="text-3xl font-extrabold text-yellow-300 drop-shadow">באטל פאס</h1>
          <p className="text-white/70">XP {currentXP}/{XP_PER_LEVEL} • רמה {currentLevel}</p>
                      </div>

        {/* Horizontal track */}
        <div className="relative bg-indigo-900/60 rounded-2xl p-4 shadow-2xl overflow-x-auto">
          {/* yellow progress rail */}
          <div className="relative h-24">
            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-2 rounded-full bg-yellow-400 shadow-[0_2px_0_rgba(0,0,0,0.25)]" />
            <div className="absolute left-0 top-1/2 -translate-y-1/2 h-2 bg-orange-500 rounded-full" style={{ width: `${Math.min(currentLevel-1, BATTLE_PASS_REWARDS.length)/BATTLE_PASS_REWARDS.length*100}%` }} />
                            </div>
                            
          <div className="flex gap-6 min-w-max px-2">
            {BATTLE_PASS_REWARDS.map((reward) => {
              const levelReached = reward.level <= currentLevel;
              return (
                <div key={reward.level} className="flex flex-col items-center gap-3">
                  {/* level marker */}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-2 ${levelReached? 'bg-yellow-400 text-black border-yellow-300' : 'bg-slate-700 text-white/70 border-slate-500'}`}>{reward.level}</div>

                  {/* premium card (top, gold) */}
                  <Card className={`w-40 h-28 rounded-xl shadow-lg border-0 ${hasPremium? 'bg-gradient-to-b from-yellow-300 to-orange-400' : 'bg-gradient-to-b from-slate-600 to-slate-700'}`}>
                    <CardContent className="h-full p-3 flex flex-col items-center justify-between">
                      <div className="flex items-center gap-2 text-black font-bold">
                        {getRewardIcon(reward.premium.type)}
                        <span className="text-sm truncate max-w-[120px]">{reward.premium.name}</span>
                      </div>
                            {hasPremium ? (
                              canClaimReward(reward.level, true) ? (
                          <Button size="sm" className="w-full bg-yellow-500 text-black hover:bg-yellow-600" onClick={() => claimReward(reward.level, true)}>
                            <CheckCircle className="w-4 h-4" />
                                </Button>
                        ) : (
                          isRewardClaimed(reward.level, true) ? <CheckCircle className="w-5 h-5 text-green-400" /> : <Lock className="w-5 h-5 text-black/60" />
                        )
                      ) : (
                        <Lock className="w-5 h-5 text-black/70" />
                      )}
                    </CardContent>
                  </Card>

                  {/* free card (bottom, blue) */}
                  <Card className="w-40 h-28 rounded-xl shadow-lg border-0 bg-gradient-to-b from-indigo-500 to-blue-600">
                    <CardContent className="h-full p-3 flex flex-col items-center justify-between">
                      <div className="flex items-center gap-2 text-white font-bold">
                        {getRewardIcon(reward.free.type)}
                        <span className="text-sm truncate max-w-[120px]">{reward.free.name}</span>
                      </div>
                      {canClaimReward(reward.level, false) ? (
                        <Button size="sm" className="w-full bg-white/20 hover:bg-white/30 text-white" onClick={() => claimReward(reward.level, false)}>
                          נדרש
                        </Button>
                      ) : (
                        isRewardClaimed(reward.level, false) ? <CheckCircle className="w-5 h-5 text-green-400" /> : reward.level > currentLevel ? <Lock className="w-5 h-5 text-white/70" /> : null
                      )}
                  </CardContent>
                </Card>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

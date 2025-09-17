import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Play, ShoppingCart, Award, Gamepad2, Palette, Zap, Trophy, Star, Crown, Sparkles, Target, Users, Clock, Gift } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import PlayerStats from "../components/lobby/PlayerStats";
import QuickActions from "../components/lobby/QuickActions";
import FeaturedContent from "../components/lobby/FeaturedContent";
import DailyRewardModal from "../components/lobby/DailyRewardModal";
import CurrentSnake from "../components/lobby/CurrentSnake";
import { differenceInHours } from 'date-fns';

export default function Lobby() {
  const location = useLocation();
  const navigate = useNavigate();
  const [player, setPlayer] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRewardModalOpen, setRewardModalOpen] = useState(false);
  const [showBattlePass, setShowBattlePass] = useState(false);
  const [isPlayModalOpen, setPlayModalOpen] = useState(false);
  const [isShopModalOpen, setShopModalOpen] = useState(false);
  const [bpPremium, setBpPremium] = useState(false);
  const [bpTiers, setBpTiers] = useState(Array.from({ length: 8 }).map((_, i) => ({
    index: i,
    required: (i + 1) * 100,
    freeClaimed: false,
    premiumClaimed: false,
  })));
  const [isFabOpen, setFabOpen] = useState(false);

  useEffect(() => {
    loadPlayer();
  }, []);

  // ׳§׳™׳¦׳•׳¨ ׳“׳¨׳ ׳׳₪׳×׳™׳—׳× ׳‘׳׳˜׳ ׳₪׳׳¡ ׳׳”׳׳•׳‘׳™ (B)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'b' || e.key === 'B') {
        setShowBattlePass((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ׳₪׳×׳™׳—׳” ׳׳•׳˜׳•׳׳˜׳™׳× ׳¢׳ ׳₪׳¨׳׳˜׳¨ ?bp=1
  useEffect(() => {
    const qs = new URLSearchParams(location.search);
    if (qs.get('bp') === '1') {
      setShowBattlePass(true);
    }
  }, [location.search]);

  const checkDailyReward = (playerData) => {
    if (!playerData) return;
    
    const now = new Date();
    const lastRewardDate = playerData.last_daily_reward ? new Date(playerData.last_daily_reward) : null;
    
    console.log("Checking פרס יומי...");
    console.log("Current time:", now.toISOString());
    console.log("Last reward time:", lastRewardDate ? lastRewardDate.toISOString() : "Never");
    
    if (!lastRewardDate) {
      // First time player - reward available (no auto modal)
      console.log("First time player - reward available");
      return;
    }
    
    // Calculate time difference in milliseconds
    const timeDifference = now.getTime() - lastRewardDate.getTime();
    const hoursDifference = timeDifference / (1000 * 60 * 60);
    const daysDifference = timeDifference / (1000 * 60 * 60 * 24);
    
    console.log("Hours since last reward:", hoursDifference);
    console.log("Days since last reward:", daysDifference);
    
    // Check if at least 24 hours have passed
    if (hoursDifference >= 24) {
      console.log("24+ hours passed - reward available");
    } else {
      console.log("Less than 24 hours - no reward available");
      // Calculate time until next reward
      const hoursUntilNext = 24 - hoursDifference;
      const minutesUntilNext = Math.floor((hoursUntilNext % 1) * 60);
      const fullHoursUntilNext = Math.floor(hoursUntilNext);
      
      console.log(`Next reward available in: ${fullHoursUntilNext}h ${minutesUntilNext}m`);
    }
  };

  const loadPlayer = async () => {
    setIsLoading(true);
    try {
      console.log("Loading player data...");
      const userPreferences = localStorage.getItem('userPreferences');
      if (userPreferences) {
        const preferences = JSON.parse(userPreferences);
        const mockPlayer = {
          id: 'local-player',
          name: preferences.name || '׳©׳—׳§׳',
          age: preferences.age || 18,
          language: preferences.language || 'he',
          coins: preferences.coins || 1000,
          level: preferences.level || 1,
          experience: preferences.experience || 0,
          highest_score: preferences.highest_score || 0,
          selected_snake: preferences.selected_snake || 'classic',
          battle_pass_tier: preferences.battle_pass_tier || 1,
          owned_snakes: preferences.owned_snakes || ['classic'],
          owned_skins: preferences.owned_skins || [],
          owned_gadgets: preferences.owned_gadgets || [],
          medals: preferences.medals || 0,
          games_played: preferences.games_played || 0,
          last_daily_reward: preferences.last_daily_reward || null,
          created_date: preferences.created_date || new Date().toISOString()
        };
        console.log("Player loaded:", mockPlayer);
        setPlayer(mockPlayer);
        checkDailyReward(mockPlayer);
      } else {
        // Create default player if no preferences exist
        const defaultPlayer = {
          id: 'default-player',
          name: '׳©׳—׳§׳',
          age: 18,
          language: 'he',
          coins: 1000,
          level: 1,
          experience: 0,
          highest_score: 0,
          selected_snake: 'classic',
          battle_pass_tier: 1,
          owned_snakes: ['classic'],
          owned_skins: [],
          owned_gadgets: [],
          medals: 0,
          games_played: 0,
          last_daily_reward: null,
          created_date: new Date().toISOString()
        };
        console.log("Default player created:", defaultPlayer);
        setPlayer(defaultPlayer);
      }
    } catch (error) {
      console.error("Error loading player:", error);
      // Create emergency player
      const emergencyPlayer = {
        id: 'emergency-player',
        name: '׳©׳—׳§׳',
        age: 18,
        language: 'he',
        coins: 1000,
        level: 1,
        experience: 0,
        highest_score: 0,
        selected_snake: 'classic',
        battle_pass_tier: 1,
        owned_snakes: ['classic'],
        owned_skins: [],
        owned_gadgets: [],
        medals: 0,
        games_played: 0,
        last_daily_reward: null,
        created_date: new Date().toISOString()
      };
      setPlayer(emergencyPlayer);
    }
    setIsLoading(false);
  };

  const handleRewardClaim = (newCoinBalance) => {
    if (!player) return;
    
    const updatedPlayer = {
      ...player,
      coins: newCoinBalance,
      last_daily_reward: new Date().toISOString()
    };
    
    setPlayer(updatedPlayer);
    
    // Save to localStorage
    const userPreferences = localStorage.getItem('userPreferences');
    if (userPreferences) {
      const preferences = JSON.parse(userPreferences);
      localStorage.setItem('userPreferences', JSON.stringify({
        ...preferences,
        coins: newCoinBalance,
        last_daily_reward: new Date().toISOString()
      }));
    }
    
    setRewardModalOpen(false);
  };

  const getTimeUntilNextReward = () => {
    if (!player || !player.last_daily_reward) return null;
    
    const now = new Date();
    const lastRewardDate = new Date(player.last_daily_reward);
    const timeDifference = now.getTime() - lastRewardDate.getTime();
    const hoursDifference = timeDifference / (1000 * 60 * 60);
    
    if (hoursDifference >= 24) return null;
    
    const hoursUntilNext = 24 - hoursDifference;
    const minutesUntilNext = Math.floor((hoursUntilNext % 1) * 60);
    const fullHoursUntilNext = Math.floor(hoursUntilNext);
    
    return { hours: fullHoursUntilNext, minutes: minutesUntilNext };
  };

  if (isLoading) {
    return (
      <div className="game-container-3d min-h-[100dvh] safe-pb flex items-center justify-center">
        <div className="text-center">
          {/* פרס יומי (replacing Quick Stats) */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"
          />
          <h2 className="text-2xl font-bold text-white text-3d">טוען...</h2>
        </div>
      </div>
    );
  }

  const timeUntilReward = getTimeUntilNextReward();
  const isRewardAvailable = !timeUntilReward;

  return (
    <div id="lobby-root" dir="rtl" className="min-h-[100dvh] overflow-x-hidden bg-gradient-to-b from-[#111633] to-[#0a0f26] text-white">
      <div className="mx-auto h-full max-w-screen-xl grid grid-rows-[64px,1fr,auto] gap-4 px-4 py-3">
        {/* Header */}
        <header className="flex items-center justify-end">
          {/* Battle Pass quick button (always visible) */}
          <button
            onClick={() => setShowBattlePass(true)}
            className="px-5 py-2 rounded-xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 text-black shadow-xl border border-yellow-300/60 hover:from-yellow-300 hover:to-orange-400"
          >
        באטל פאס
          </button>
        </header>
        {/* Enhanced Floating Particles Background */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-4 overflow-clip">
      <div className="absolute inset-0 pointer-events-none overflow-clip particles-bg">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="particle"
            animate={{
              x: [0, Math.random() * 100 - 50],
              y: [0, Math.random() * 100 - 50],
              scale: [0, 1, 0],
              opacity: [0, 0.8, 0]
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2
            }}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: `hsl(${Math.random() * 360}, 70%, 60%)`
            }}
          />
        ))}
      </div>

          {/* Main content column (keeps existing content intact) */}

      {/* Play Modal */}
      {isPlayModalOpen && (
        <div className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="w-full max-w-xl rounded-2xl card-3d bg-white/10 border border-white/20 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-white text-2xl font-bold">בחר מצב משחק</div>
              <button onClick={() => setPlayModalOpen(false)} className="text-white/80 hover:text-white">✕</button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[{name:'קלאסי',mode:'solo',map:'battle_royale_10',emoji:'🐍'},{name:'מהיר',mode:'fast',map:'battle_royale_10',emoji:'⚡'},{name:'דיוק',mode:'precision',map:'battle_royale_10',emoji:'🎯'}].map(m => (
                <button key={m.mode} onClick={() => navigate(createPageUrl('Game'), { state: { mapId: m.map, mode: m.mode } })} className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white p-4 flex flex-col items-center gap-2">
                  <div className="text-3xl">{m.emoji}</div>
                  <div className="font-bold">{m.name}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Shop Modal */}
      {isShopModalOpen && (
        <div className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-6xl h-[80vh] overflow-auto rounded-2xl card-3d bg-white/10 border border-white/20 p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="text-white text-2xl font-bold">חנות</div>
              <button onClick={() => setShopModalOpen(false)} className="text-white/80 hover:text-white">✕</button>
            </div>
            <div className="text-white/60 text-sm mb-3">מוצרים זמינים לרכישה ישירה מתוך הלובי. למעבר לכל החנות → <Link to={createPageUrl('Shop')} className="underline">פתח את החנות</Link></div>
            <div className="text-white/70">רכוש את הסקינים, הנחשים והפריטים המועדפים עליך.</div>
          </div>
        </div>
      )}
      {/* Side Action Rail – desktop/tablet */}
      <div className="hidden lg:flex fixed left-6 z-[200] flex-col gap-4" style={{ top: 80 }}>
        <div className="relative">
          <Link to={createPageUrl('Snakes')} className="group">
            <div className="xl:w-16 xl:h-16 lg:w-14 lg:h-14 rounded-[20px] bg-black/60 border border-white/20 shadow-xl backdrop-blur-sm text-white flex items-center justify-center transition hover:brightness-110 active:scale-95">נחש</div>
          </Link>
          <button onClick={() => setShowBattlePass(true)} className="absolute left-full ml-2 top-1/2 -translate-y-1/2 rounded-[20px] px-3 h-9 whitespace-nowrap max-w-[180px] bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold shadow-xl border border-yellow-300/60 transition hover:brightness-110 active:scale-95">באטל פאס</button>
        </div>
        <button onClick={() => setShopModalOpen(true)} className="xl:w-16 xl:h-16 lg:w-14 lg:h-14 rounded-[20px] bg-black/60 border border-white/20 shadow-xl backdrop-blur-sm text-white flex items-center justify-center transition hover:brightness-110 active:scale-95">חנות</button>
        <Link to={createPageUrl('Skins')} className="group">
          <div className="xl:w-16 xl:h-16 lg:w-14 lg:h-14 rounded-[20px] bg-black/60 border border-white/20 shadow-xl backdrop-blur-sm text-white flex items-center justify-center transition hover:brightness-110 active:scale-95">נ¨</div>
        </Link>
      </div>

      {/* Mobile FAB ג†’ opens mini menu */}
      <div className="lg:hidden fixed left-6 bottom-20 z-[200]">
        <button onClick={() => setFabOpen((v)=>!v)} className="w-14 h-14 rounded-full bg-black/60 border border-white/20 shadow-xl backdrop-blur-sm text-white text-xl flex items-center justify-center active:scale-95">ג˜°</button>
        {isFabOpen && (
          <div className="mt-2 flex flex-col gap-2">
            <button onClick={() => navigate(createPageUrl('Game'), { state: { mapId: 'battle_royale_10', mode: 'solo' } })} className="w-12 h-12 rounded-xl bg-black/60 border border-white/20 shadow-xl text-white">נ®</button>
            <button onClick={() => setShopModalOpen(true)} className="w-12 h-12 rounded-xl bg-black/60 border border-white/20 shadow-xl text-white">נ›’</button>
            <button onClick={() => setShowBattlePass(true)} className="w-12 h-12 rounded-xl bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold border border-yellow-300/60">BP</button>
          </div>
        )}
      </div>

      <div className="col-span-full p-3 md:p-6">
        {/* Compact balances row (no hero) */}
            <div className="flex justify-center gap-4 mb-3">
          <div className="bg-white/10 rounded-xl px-3 py-2 border border-white/20">
            <div className="text-xl font-bold text-blue-400 text-center">{player?.coins || 0}</div>
            <div className="text-xs text-white/70 text-center">מטבעות</div>
          </div>
          <div className="bg-white/10 rounded-xl px-3 py-2 border border-white/20">
            <div className="text-xl font-bold text-yellow-400 text-center">{player?.medals || 0}</div>
            <div className="text-xs text-white/70 text-center">מדליות</div>
          </div>
          <div className="bg-white/10 rounded-xl px-3 py-2 border border-white/20">
            <div className="text-xl font-bold text-green-400 text-center">רמה {player?.level || 1}</div>
            <div className="text-xs text-white/70 text-center">ניסיון</div>
          </div>
        </div>

        {/* Top cluster on large screens to fill the empty space */}
        <div className="hidden xl:block max-w-7xl mx-auto mb-4">
          <div className="grid grid-cols-3 gap-4">
            {/* Left: Game Modes */}
            <div className="space-y-6 depth-layer-1">
              <Card className="card-3d bg-gradient-to-br from-blue-500/20 to-purple-500/20 backdrop-blur-sm border-white/20">
                <CardHeader className="text-center">
                  <CardTitle className="text-white text-2xl flex items-center justify-center gap-2">
                    <Target className="w-6 h-6 text-blue-400" />
                    מצבי משחק
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { name: 'קלאסי', icon: '🎮', desc: 'משחק קלאסי עד 10 שחקנים' },
                    { name: 'מהיר', icon: '⚡', desc: 'מהירות גבוהה, אקשן מתמיד' },
                    { name: 'דיוק', icon: '🎯', desc: 'מושלם לשליטה ודיוק' },
                    { name: 'אתגר שבועי', icon: '🏆', desc: 'הישגים ושדרוגים מיוחדים' }
                  ].map((mode, index) => (
                    <motion.div
                      key={mode.name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + index * 0.1 }}
                      whileHover={{ scale: 1.02, x: 5 }}
                      className="flex items-center gap-3 p-3 bg-white/10 rounded-lg border border-white/20"
                    >
                      <span className="text-2xl">{mode.icon}</span>
                      <div>
                        <div className="font-semibold text-white">{mode.name}</div>
                        <div className="text-sm text-white/70">{mode.desc}</div>
                      </div>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Middle: Quick Stats */}
            <div className="space-y-6 depth-layer-2">
              <Card className="card-3d bg-gradient-to-br from-yellow-500/20 to-orange-500/20 backdrop-blur-sm border-white/20">
                <CardHeader className="text-center">
                  <CardTitle className="text-white text-2xl flex items-center justify-center gap-2">
                    <Trophy className="w-6 h-6 text-yellow-400" />
                    סטטיסטיקות מהירות
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-white/10 rounded-lg">
                    <div className="text-2xl font-bold text-yellow-400">{player?.highest_score || 0}</div>
                    <div className="text-sm text-white/70">שיא אישי</div>
                  </div>
                  <div className="text-center p-3 bg-white/10 rounded-lg">
                    <div className="text-2xl font-bold text-blue-400">{player?.games_played || 0}</div>
                    <div className="text-sm text-white/70">משחקים</div>
                  </div>
                  <div className="text-center p-3 bg-white/10 rounded-lg">
                    <div className="text-2xl font-bold text-purple-400">{player?.owned_snakes?.length || 1}</div>
                    <div className="text-sm text-white/70">נחשים</div>
                  </div>
                  <div className="text-center p-3 bg-white/10 rounded-lg">
                    <div className="text-2xl font-bold text-green-400">{player?.experience || 0}</div>
                    <div className="text-sm text-white/70">ניסיון</div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right: Current Snake */}
            <div className="space-y-6 depth-layer-2">
              <CurrentSnake player={player} />
            </div>
          </div>
        </div>

        {/* Bottom anchored controls like the reference */}
        <div className="fixed left-4 right-4 bottom-4 z-[50] pointer-events-none">
          <div className="flex items-end gap-6">
            {/* Event/Card on the left */}
            <button onClick={() => navigate(createPageUrl('Game'), { state: { mapId: 'battle_royale_10', mode: 'solo' } })} className="pointer-events-auto flex-1">
              <div className="w-full rounded-xl p-3 bg-gradient-to-r from-indigo-500/30 to-blue-500/30 border border-white/20 shadow-2xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-yellow-400/90 flex items-center justify-center text-black font-bold">🏆</div>
                    <div>
                      <div className="text-white font-bold">אתגר השבוע</div>
                      <div className="text-white/70 text-xs">Solo – מומלץ למתחילים</div>
                    </div>
                  </div>
                  <div className="text-white/80 text-xs">XP ×1.5</div>
                </div>
              </div>
            </button>

            {/* Big CTA on the right */}
            <button onClick={() => navigate(createPageUrl('Game'), { state: { mapId: 'battle_royale_10', mode: 'solo' } })} className="pointer-events-auto">
              <div className="h-14 px-8 text-xl font-extrabold bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-300 hover:to-orange-400 text-black shadow-[0_6px_0_rgba(0,0,0,0.25)] rounded-xl border-2 border-yellow-300/60 flex items-center justify-center">
                שחק
              </div>
            </button>
          </div>
        </div>

        {/* Enhanced Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 max-w-7xl mx-auto">
          {/* Center Column - Current Snake moved to first column for top visibility */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="space-y-6 depth-layer-2 order-first xl:order-none xl:hidden"
          >
            <CurrentSnake player={player} />
          </motion.div>

          {/* Left Column - Game Features */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.0, duration: 0.8 }}
            className="space-y-6 depth-layer-1"
          >
            {/* Inline quick actions (placed inside grid to save space) */}
            <div className="flex lg:hidden gap-2 mb-2">
              <Link to={createPageUrl('Snakes')}>
                <Button className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20">נחש</Button>
              </Link>
              <button onClick={() => setShopModalOpen(true)}>
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 flex items-center justify-center">חנות</div>
              </button>
              <Link to={createPageUrl('Skins')}>
                <Button className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20">סקינים</Button>
              </Link>
            </div>
            {/* Game Modes Card */}
            <Card className="xl:hidden card-3d bg-gradient-to-br from-blue-500/20 to-purple-500/20 backdrop-blur-sm border-white/20">
              <CardHeader className="text-center">
                <CardTitle className="text-white text-2xl flex items-center justify-center gap-2">
                  <Target className="w-6 h-6 text-blue-400" />
                  מצבי משחק
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { name: 'קלאסי', icon: '🎮', desc: 'משחק קלאסי עד 10 שחקנים' },
                  { name: 'מהיר', icon: '⚡', desc: 'מהירות גבוהה, אקשן מתמיד' },
                  { name: 'דיוק', icon: '🎯', desc: 'מושלם לשליטה ודיוק' },
                  { name: 'אתגר שבועי', icon: '🏆', desc: 'הישגים ושדרוגים מיוחדים' }
                ].map((mode, index) => (
                  <motion.div
                    key={mode.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.2 + index * 0.1 }}
                    whileHover={{ scale: 1.02, x: 5 }}
                    className="flex items-center gap-3 p-3 bg-white/10 rounded-lg border border-white/20"
                  >
                    <span className="text-2xl">{mode.icon}</span>
                    <div>
                      <div className="font-semibold text-white">{mode.name}</div>
                      <div className="text-sm text-white/70">{mode.desc}</div>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>

            {/* Special Abilities Card - moved to Challenges page */}
            {false && (
            <Card className="card-3d bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-sm border-white/20">
              <CardHeader className="text-center">
                <CardTitle className="text-white text-2xl flex items-center justify-center gap-2">
                  <Zap className="w-6 h-6 text-green-400" />
                  ׳™׳›׳•׳׳•׳× ׳׳™׳•׳—׳“׳•׳×
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { name: "׳‘׳•׳¡׳˜ ׳׳”׳™׳¨׳•׳×", icon: "ג¡", value: "2x ׳׳”׳™׳¨׳•׳×" },
                  { name: "׳׳’׳", icon: "נ›¡ן¸", value: "׳”׳’׳ ׳” ׳׳׳׳”" },
                  { name: "׳׳’׳ ׳˜ ׳׳•׳›׳", icon: "נ§²", value: "׳׳©׳™׳›׳” ׳׳•׳˜׳•׳׳˜׳™׳×" },
                  { name: "׳›׳₪׳•׳ ׳ ׳§׳•׳“׳•׳×", icon: "נ’", value: "2x ׳ ׳§׳•׳“׳•׳×" }
                ].map((ability, index) => (
                  <motion.div
                    key={ability.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.4 + index * 0.1 }}
                    whileHover={{ scale: 1.02, x: 5 }}
                    className="flex items-center justify-between p-3 bg-white/10 rounded-lg border border-white/20"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{ability.icon}</span>
                      <span className="font-semibold text-white">{ability.name}</span>
                    </div>
                    <Badge className="bg-green-500/50 text-green-200">{ability.value}</Badge>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
            )}
          </motion.div>

          {/* פרס יומי (replacing Quick Stats) */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="space-y-6 depth-layer-2"
          >
            <Card
              className="card-3d backdrop-blur-sm border-white/20"
              onClick={() => navigate(createPageUrl('DailyReward'))}
              onKeyDown={isRewardAvailable ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(createPageUrl('DailyReward')); } } : undefined}
              role={isRewardAvailable ? 'button' : undefined}
              tabIndex={isRewardAvailable ? 0 : -1}
            >
              <CardHeader className="text-center">
                <CardTitle className="text-white text-2xl flex items-center justify-center gap-2">
                  <Gift className="w-6 h-6 text-yellow-400" />
                  פרס יומי
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                {isRewardAvailable ? (
                  <div className="space-y-4">
                    <div className="text-3xl">🎁</div>
                    <div className="text-white font-bold text-lg">הפרס זמין!</div>
                    <Button 
                      onClick={() => navigate(createPageUrl('DailyReward'))}
                      className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-white font-bold btn-3d interactive-3d"
                    >
                      קבל פרס
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="text-2xl">⏱️</div>
                    <div className="text-white/70">
                      זמן עד הפרס הבא: {timeUntilReward?.hours}ש {timeUntilReward?.minutes}דק
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
        {/* Close wrapper from earlier (p-3) */}
        </div>

          {/* End main content column */}
        </div>
        {/* Footer / CTA */}
        <footer className="h-12 rounded-xl bg-white/5 backdrop-blur flex items-center justify-center text-sm text-white/70"></footer>
        {/* Modals */}
        <DailyRewardModal 
          isOpen={isRewardModalOpen} 
          onClose={() => setRewardModalOpen(false)}
          onClaim={handleRewardClaim}
          player={player}
        />

      </div>
    </div>
  );
}




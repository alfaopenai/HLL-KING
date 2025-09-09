import React, { useState } from "react";
// import { Player } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Gift, Star, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const REWARD_AMOUNT = 50;

export default function DailyRewardModal({ isOpen, onClose, player, onClaim }) {
  const [isClaiming, setIsClaiming] = useState(false);
  const [isClaimed, setIsClaimed] = useState(false);

  const handleClaim = async () => {
    if (!player) return;
    setIsClaiming(true);
    
    try {
      const now = new Date();
      console.log("Claiming daily reward at:", now.toISOString());
      
      setTimeout(() => {
        setIsClaimed(true);
        setIsClaiming(false);
        if (onClaim) {
          onClaim(player.coins + REWARD_AMOUNT);
        }
      }, 1000); // Wait for animation
      
      // Save to local storage with exact timestamp
      const userPreferences = localStorage.getItem('userPreferences');
      if (userPreferences) {
        const preferences = JSON.parse(userPreferences);
        const updatedPreferences = {
          ...preferences,
          coins: player.coins + REWARD_AMOUNT,
          last_daily_reward: now.toISOString()
        };
        localStorage.setItem('userPreferences', JSON.stringify(updatedPreferences));
        console.log("Daily reward saved to localStorage:", updatedPreferences);
      }
    } catch (error) {
      console.error("Error claiming daily reward:", error);
      setIsClaiming(false);
    }
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    }
    // Reset state for next time
    setTimeout(() => {
      setIsClaimed(false);
    }, 300);
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        transition={{ duration: 0.3 }}
        className="card-3d modal-3d max-w-md w-full mx-4"
      >
        <div className="p-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center justify-center gap-2 text-3d">
              <Gift className="w-8 h-8 text-yellow-400" />
              פרס יומי!
            </h2>
            <p className="text-white/70 text-3d">
              {isClaimed ? "הפרס נוסף לחשבון שלך!" : "היי! קבל את הפרס היומי שלך."}
            </p>
          </div>
          
          <div className="my-8 flex flex-col items-center justify-center">
            {isClaimed ? (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1, rotate: 360 }}
                className="text-center"
              >
                <CheckCircle className="w-24 h-24 text-green-400 mx-auto mb-4" />
                <p className="text-xl font-bold text-3d">קיבלת {REWARD_AMOUNT} מטבעות!</p>
              </motion.div>
            ) : (
              <motion.div
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="relative"
              >
                <Gift className="w-32 h-32 text-yellow-300" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 bg-black/50 px-4 py-2 rounded-full">
                  <Star className="w-6 h-6 text-yellow-400" />
                  <span className="text-2xl font-bold text-white">{REWARD_AMOUNT}</span>
                </div>
              </motion.div>
            )}
          </div>

          <div className="flex gap-4">
            {isClaimed ? (
              <Button onClick={handleClose} className="w-full btn-3d bg-gradient-to-r from-green-500 to-blue-500">
                מעולה!
              </Button>
            ) : (
              <>
                <Button 
                  onClick={handleClose} 
                  variant="outline" 
                  className="flex-1 btn-3d border-white/20 text-white hover:bg-white/10"
                >
                  ביטול
                </Button>
                <Button 
                  onClick={handleClaim} 
                  disabled={isClaiming}
                  className="flex-1 btn-3d interactive-3d glow-3d"
                >
                  {isClaiming ? "מעבד..." : "קבל פרס!"}
                </Button>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

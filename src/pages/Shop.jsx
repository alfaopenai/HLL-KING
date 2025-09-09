
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";

// Local minimal inline icons (no external assets)
const IconCoin = ({ className = "w-4 h-4" }) => (
	<svg viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
		<circle cx="12" cy="12" r="9" fill="#FACC15" stroke="#EAB308" strokeWidth="2" />
		<circle cx="12" cy="12" r="5" fill="#FDE68A" />
	</svg>
);
const IconCheck = ({ className = "w-4 h-4" }) => (
	<svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
		<path d="M20 6L9 17l-5-5" />
	</svg>
);

const SHOP_ITEMS = {
  snakes: [
    { id: "classic", name: "׳§׳׳׳¡׳™", price: 0, rarity: "common", description: "׳”׳ ׳—׳© ׳”׳‘׳¡׳™׳¡׳™", color: ["#1e3a8a", "#1e40af"], headType: "classic" },
    { id: "fire_snake", name: "׳ ׳—׳© ׳׳©", price: 150, rarity: "epic", description: "׳ ׳—׳© ׳׳™׳•׳—׳“ ׳¢׳ ׳׳₪׳§׳˜׳™ ׳׳©", color: ["#ff4444", "#ff8800"], headType: "fire" },
    { id: "ice_snake", name: "׳ ׳—׳© ׳§׳¨׳—", price: 200, rarity: "legendary", description: "׳ ׳—׳© ׳§׳₪׳•׳ ׳¢׳ ׳›׳•׳—׳•׳× ׳§׳¨׳—", color: ["#44ddff", "#0088ff"], headType: "ice" },
    { id: "golden_snake", name: "׳ ׳—׳© ׳–׳”׳‘", price: 300, rarity: "legendary", description: "׳ ׳—׳© ׳–׳”׳•׳‘ ׳ ׳“׳™׳¨ ׳׳׳•׳“", color: ["#ffdd44", "#ffaa00"], headType: "golden" },
    { id: "diamond_snake", name: "׳ ׳—׳© ׳™׳”׳׳•׳", price: 500, rarity: "mythic", description: "׳”׳ ׳—׳© ׳”׳ ׳“׳™׳¨ ׳‘׳™׳•׳×׳¨!", color: ["#ffffff", "#dddddd"], headType: "diamond" },
    { id: "dragon_snake", name: "׳ ׳—׳© ׳“׳¨׳§׳•׳", price: 550, rarity: "mythic", description: "׳ ׳—׳© ׳׳’׳“׳™ ׳¢׳ ׳¨׳׳© ׳“׳¨׳§׳•׳ ׳•׳¦׳‘׳¢׳™׳ ׳׳©׳×׳ ׳™׳!", color: ["#ff0066", "#00ffff"], isDragon: true, isRainbow: true, headType: "dragon" },
    { id: "rainbow_snake", name: "׳ ׳—׳© ׳§׳©׳×", price: 250, rarity: "epic", description: "׳ ׳—׳© ׳¢׳ ׳¦׳‘׳¢׳™ ׳§׳©׳×", color: ["#ff69b4", "#9966ff"], headType: "rainbow" },
    { id: "shadow_snake", name: "׳ ׳—׳© ׳¦׳", price: 180, rarity: "rare", description: "׳ ׳—׳© ׳׳¡׳×׳•׳¨׳™ ׳•׳—׳©׳•׳", color: ["#444444", "#000000"], headType: "shadow" },
    { id: "rabbit_snake", name: "׳׳¨׳ ׳‘", price: 120, rarity: "rare", description: "׳ ׳—׳© ׳׳¨׳ ׳‘ ׳—׳׳•׳“", color: ["#ffffff", "#f0f0f0"], headType: "rabbit" },
    { id: "cat_snake", name: "׳—׳×׳•׳", price: 130, rarity: "rare", description: "׳ ׳—׳© ׳—׳×׳•׳ ׳•׳¨׳•׳“", color: ["#ffb6c1", "#ff69b4"], headType: "cat" },
    { id: "corgi_snake", name: "׳§׳•׳¨׳’׳™", price: 140, rarity: "rare", description: "׳ ׳—׳© ׳§׳•׳¨׳’׳™ ׳›׳×׳•׳", color: ["#ffa500", "#ff8c00"], headType: "corgi" },
    { id: "flame_snake", name: "׳׳”׳‘׳”", price: 160, rarity: "epic", description: "׳ ׳—׳© ׳׳”׳‘׳” ׳‘׳•׳¢׳¨׳×", color: ["#ff4500", "#ff6347"], headType: "flame" }
  ],
  skins: [
    { id: "green", name: "׳™׳¨׳•׳§ ׳‘׳¡׳™׳¡׳™", price: 0, rarity: "common", description: "׳”׳¡׳§׳™׳ ׳”׳‘׳¡׳™׳¡׳™", color: "#4ade80" },
    { id: "rainbow", name: "׳§׳©׳× ׳‘׳¢׳ ׳", price: 50, rarity: "rare", description: "׳¦׳‘׳¢׳™ ׳§׳©׳× ׳׳“׳”׳™׳׳™׳", color: "#ff69b4" },
    { id: "galaxy", name: "׳’׳׳§׳¡׳™׳”", price: 75, rarity: "epic", description: "׳›׳•׳›׳‘׳™׳ ׳•׳—׳׳ ׳׳™׳ ׳¡׳•׳₪׳™", color: "#8b5cf6" },
    { id: "neon", name: "׳ ׳™׳׳•׳", price: 100, rarity: "epic", description: "׳–׳•׳”׳¨ ׳ ׳™׳׳•׳ ׳׳¨׳”׳™׳‘", color: "#00ffff" },
    { id: "chrome", name: "׳›׳¨׳•׳", price: 125, rarity: "legendary", description: "׳‘׳¨׳§ ׳׳×׳›׳×׳™ ׳׳•׳©׳׳", color: "#d1d5db" },
    { id: "fire", name: "׳׳©", price: 90, rarity: "rare", description: "׳׳”׳‘׳•׳× ׳‘׳•׳¢׳¨׳•׳×", color: "#ef4444" },
    { id: "ice", name: "׳§׳¨׳—", price: 85, rarity: "rare", description: "׳§׳¨׳— ׳›׳—׳•׳ ׳§׳₪׳•׳", color: "#3b82f6" }
  ],
  gadgets: [
    { id: "speed_boost", name: "׳©׳™׳₪׳•׳¨ ׳׳”׳™׳¨׳•׳×", price: 80, rarity: "rare", description: "׳׳”׳™׳¨׳•׳× ׳›׳₪׳•׳׳” ׳׳׳©׳ 5 ׳©׳ ׳™׳•׳×", icon: "ג¡", effect: "speed" },
    { id: "shield", name: "׳׳’׳ ׳”׳’׳ ׳”", price: 120, rarity: "epic", description: "׳”׳’׳ ׳” ׳׳₪׳ ׳™ ׳”׳×׳ ׳’׳©׳•׳× ׳׳׳©׳ 3 ׳©׳ ׳™׳•׳×", icon: "נ›¡ן¸", effect: "shield" },
    { id: "magnet", name: "׳׳’׳ ׳˜ ׳׳•׳›׳", price: 100, rarity: "epic", description: "׳׳©׳ ׳׳•׳›׳ ׳׳•׳˜׳•׳׳˜׳™׳× ׳׳׳©׳ 8 ׳©׳ ׳™׳•׳×", icon: "נ§²", effect: "magnet" },
    { id: "teleport", name: "׳˜׳׳₪׳•׳¨׳˜", price: 150, rarity: "legendary", description: "׳§׳₪׳™׳¦׳” ׳׳׳§׳•׳ ׳‘׳˜׳•׳— ׳›׳©׳™׳© ׳¡׳›׳ ׳”", icon: "ג¨", effect: "teleport" },
    { id: "invisible", name: "׳©׳§׳™׳₪׳•׳×", price: 140, rarity: "legendary", description: "׳”׳₪׳™׳›׳” ׳׳©׳§׳•׳£ ׳׳׳©׳ 4 ׳©׳ ׳™׳•׳×", icon: "נ‘»", effect: "invisible" },
    { id: "growth", name: "׳’׳“׳™׳׳” ׳׳”׳™׳¨׳”", price: 90, rarity: "rare", description: "׳’׳“׳™׳׳” ׳₪׳™ 3 ׳׳”׳¨ ׳™׳•׳×׳¨ ׳׳׳©׳ 10 ׳©׳ ׳™׳•׳×", icon: "נ“ˆ", effect: "growth" }
  ],
  boxes: [
    { id: "bronze_box", name: "׳×׳™׳‘׳× ׳ ׳—׳•׳©׳×", price: 25, rarity: "common", description: "׳₪׳¨׳¡׳™׳ ׳‘׳¡׳™׳¡׳™׳™׳ ׳•׳¡׳™׳›׳•׳™ ׳׳₪׳×׳¢׳•׳×" },
    { id: "silver_box", name: "׳×׳™׳‘׳× ׳›׳¡׳£", price: 75, rarity: "rare", description: "׳₪׳¨׳¡׳™׳ ׳˜׳•׳‘׳™׳ ׳™׳•׳×׳¨!" },
    { id: "gold_box", name: "׳×׳™׳‘׳× ׳–׳”׳‘", price: 150, rarity: "epic", description: "׳₪׳¨׳¡׳™׳ ׳׳¢׳•׳׳™׳ ׳׳•׳‘׳˜׳—׳™׳!" }
  ]
};

const RARITY_COLORS = {
  common: "bg-gray-500",
  rare: "bg-blue-500",
  epic: "bg-purple-500",
  legendary: "bg-orange-500",
  mythic: "bg-red-500"
};

export default function Shop() {
  const [player, setPlayer] = useState(null);
  const [activeTab, setActiveTab] = useState("snakes");
  const [isLoading, setIsLoading] = useState(true);
  const [time, setTime] = useState(Date.now());
  const [lastBoxReward, setLastBoxReward] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState({
    musicEnabled: true,
    sfxEnabled: true,
    graphicsQuality: "high",
    language: "he",
  });

  useEffect(() => {
    loadPlayer();
    const interval = setInterval(() => setTime(Date.now()), 50);
    return () => clearInterval(interval);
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
          coins: preferences.coins || 1000, // Use stored or default
          level: preferences.level || 1, // Use stored or default
          experience: preferences.experience || 0, // Use stored or default
          highest_score: preferences.highest_score || 0, // Use stored or default
          owned_skins: preferences.owned_skins || [],
          owned_gadgets: preferences.owned_gadgets || [],
          owned_snakes: preferences.owned_snakes || ['classic'], // Use stored or default
          selected_snake: preferences.selected_snake || 'classic',
          created_date: preferences.created_date || new Date().toISOString()
        };
        setPlayer(mockPlayer);

        // Load UI settings
        setSettings({
          musicEnabled: preferences.musicEnabled ?? true,
          sfxEnabled: preferences.sfxEnabled ?? true,
          graphicsQuality: preferences.graphicsQuality || 'high',
          language: preferences.language || 'he',
        });
      }
    } catch (error) {
      console.error("Error loading player:", error);
    }
    setIsLoading(false);
  };

  const updatePreference = (key, value) => {
    try {
      const userPreferences = localStorage.getItem('userPreferences');
      const prev = userPreferences ? JSON.parse(userPreferences) : {};
      const next = { ...prev, [key]: value };
      localStorage.setItem('userPreferences', JSON.stringify(next));
    } catch (e) {
      console.error('Failed to update preferences', e);
    }
  };

  const getAvailableItem = (items, ownedIds, rarities) => {
    const available = items.filter(item =>
        !ownedIds.includes(item.id) && rarities.includes(item.rarity)
    );
    if (available.length > 0) {
        return available[Math.floor(Math.random() * available.length)];
    }
    return null;
  };

  const openBox = (boxType) => {
    let coinsReward = 0;
    let medalsReward = 0;
    let itemsReward = [];

    // Should not happen if purchaseItem is guarded by `player` check
    if (!player) return { coinsReward: 0, medalsReward: 0, itemsReward: [] };

    const addReward = (pool, ownedIds, rarities, itemType) => {
        const item = getAvailableItem(pool, ownedIds, rarities);
        if (item) {
            itemsReward.push({ type: itemType, item: item });
            return true;
        }
        return false;
    }

    if (boxType === "bronze_box") {
        coinsReward = Math.floor(Math.random() * 31) + 20; // 20-50
        // 1 Guaranteed small reward
        const roll = Math.random();
        if (roll < 0.5) { // 50% for medals
            medalsReward += Math.floor(Math.random() * 11) + 5; // 5-15
        } else if (roll < 0.9) { // 40% for skin or fallback medals
            if (!addReward(SHOP_ITEMS.skins, player.owned_skins, ["common", "rare"], "skin")) {
                medalsReward += 10; // Fallback reward
            }
        } else { // 10% for gadget or fallback medals
            if (!addReward(SHOP_ITEMS.gadgets, player.owned_gadgets, ["rare"], "gadget")) {
                 medalsReward += 15; // Fallback reward
            }
        }
    } else if (boxType === "silver_box") {
        coinsReward = Math.floor(Math.random() * 51) + 50; // 50-100
        // 1-2 Rewards
        for (let i = 0; i < (1 + Math.round(Math.random())); i++) {
             const roll = Math.random();
             if (roll < 0.4) { // 40% for medals
                 medalsReward += Math.floor(Math.random() * 16) + 15; // 15-30
             } else if (roll < 0.7) { // 30% for skin or fallback medals
                 if (!addReward(SHOP_ITEMS.skins, player.owned_skins, ["rare", "epic"], "skin")) {
                    medalsReward += 20;
                 }
             } else if (roll < 0.9) { // 20% for gadget or fallback medals
                 if (!addReward(SHOP_ITEMS.gadgets, player.owned_gadgets, ["rare", "epic"], "gadget")) {
                    medalsReward += 25;
                 }
             } else { // 10% for snake or fallback medals
                 if (!addReward(SHOP_ITEMS.snakes, player.owned_snakes, ["epic"], "snake")) {
                    medalsReward += 30;
                 }
             }
        }
    } else if (boxType === "gold_box") {
        coinsReward = Math.floor(Math.random() * 101) + 100; // 100-200
        // 2-3 Rewards
        for (let i = 0; i < (2 + Math.round(Math.random())); i++) {
             const roll = Math.random();
             if (roll < 0.3) { // 30% for medals
                 medalsReward += Math.floor(Math.random() * 26) + 25; // 25-50
             } else if (roll < 0.6) { // 30% for skin or fallback medals
                 if (!addReward(SHOP_ITEMS.skins, player.owned_skins, ["epic", "legendary"], "skin")) {
                    medalsReward += 35;
                 }
             } else if (roll < 0.85) { // 25% for gadget or fallback medals
                 if (!addReward(SHOP_ITEMS.gadgets, player.owned_gadgets, ["epic", "legendary"], "gadget")) {
                    medalsReward += 40;
                 }
             } else { // 15% for snake or fallback medals
                 if (!addReward(SHOP_ITEMS.snakes, player.owned_snakes, ["legendary", "mythic"], "snake")) {
                    medalsReward += 50;
                 }
             }
        }
    }

    return { coinsReward, medalsReward, itemsReward };
  };

  const purchaseItem = async (item, category) => {
    if (!player || player.coins < item.price) return;

    try {
      let updateData = {
        coins: player.coins - item.price,
        owned_snakes: [...(player.owned_snakes || [])],
        owned_skins: [...(player.owned_skins || [])],
        owned_gadgets: [...(player.owned_gadgets || [])],
        medals: player.medals || 0 // Initialize medals to 0 if not present
      };

      if (category === "snakes") {
        updateData.owned_snakes.push(item.id);
      } else if (category === "skins") {
        updateData.owned_skins.push(item.id);
      } else if (category === "gadgets") {
        updateData.owned_gadgets.push(item.id);
      } else if (category === "boxes") {
        const boxRewards = openBox(item.id);

        updateData.coins += boxRewards.coinsReward;
        updateData.medals += boxRewards.medalsReward;

        boxRewards.itemsReward.forEach(reward => {
          if (reward.type === "snake" && !updateData.owned_snakes.includes(reward.item.id)) {
            updateData.owned_snakes.push(reward.item.id);
          } else if (reward.type === "skin" && !updateData.owned_skins.includes(reward.item.id)) {
            updateData.owned_skins.push(reward.item.id);
          } else if (reward.type === "gadget" && !updateData.owned_gadgets.includes(reward.item.id)) {
            updateData.owned_gadgets.push(reward.item.id);
          }
        });

        // Save the last reward for display
        const totalReward = {
          coins: boxRewards.coinsReward,
          medals: boxRewards.medalsReward,
          items: boxRewards.itemsReward,
          boxName: item.name
        };
        setLastBoxReward(totalReward);

        // Display results to the user
        setTimeout(() => {
          let message = `נ‰ ׳₪׳×׳—׳× ${item.name}!\n`;
          if (boxRewards.coinsReward > 0) message += `נ’° ׳§׳™׳‘׳׳× ${boxRewards.coinsReward} ׳׳˜׳‘׳¢׳•׳×!\n`;
          if (boxRewards.medalsReward > 0) message += `נ–ן¸ ׳§׳™׳‘׳׳× ${boxRewards.medalsReward} ׳׳“׳׳™׳•׳×!\n`;

          if (boxRewards.itemsReward.length > 0) {
            message += `ג¨ ׳₪׳¨׳™׳˜׳™׳ ׳—׳“׳©׳™׳:\n`;
            boxRewards.itemsReward.forEach(reward => {
              message += `- ${reward.item.name} (${reward.type})\n`;
            });
          } else if (boxRewards.coinsReward === 0 && boxRewards.medalsReward === 0) {
            message += `׳׳ ׳§׳™׳‘׳׳× ׳₪׳¨׳¡׳™׳ ׳”׳₪׳¢׳.`; // Unlikely with new logic, but good fallback
          } else if (boxRewards.itemsReward.length === 0) {
            message += `׳׳ ׳§׳™׳‘׳׳× ׳₪׳¨׳™׳˜׳™׳ ׳׳™׳•׳—׳“׳™׳ ׳”׳₪׳¢׳.`;
          }
          alert(message);
        }, 100);
      }

      // Update local storage instead of base44
      // await Player.update(player.id, updateData);

      setPlayer(prevPlayer => ({
        ...prevPlayer,
        ...updateData
      }));
      
      // Save to local storage
      const userPreferences = localStorage.getItem('userPreferences');
      if (userPreferences) {
        const preferences = JSON.parse(userPreferences);
        localStorage.setItem('userPreferences', JSON.stringify({
          ...preferences,
          coins: updateData.coins,
          owned_skins: updateData.owned_skins,
          owned_gadgets: updateData.owned_gadgets,
          owned_snakes: updateData.owned_snakes
        }));
      }
    } catch (error) {
      console.error("Error purchasing item:", error);
    }
  };

  const selectSnake = async (snakeId) => {
    if (!player) return;
    try {
      // Update local storage instead of base44
      // await Player.update(player.id, { selected_snake: snakeId });
      setPlayer({ ...player, selected_snake: snakeId });
      
      // Save to local storage
      const userPreferences = localStorage.getItem('userPreferences');
      if (userPreferences) {
        const preferences = JSON.parse(userPreferences);
        localStorage.setItem('userPreferences', JSON.stringify({
          ...preferences,
          selected_snake: snakeId
        }));
      }
    } catch (error) {
      console.error("Error selecting snake:", error);
    }
  };

  const isOwned = (item, category) => {
    if (!player) return false;
    if (category === "snakes") return (player.owned_snakes || []).includes(item.id);
    if (category === "skins") return (player.owned_skins || []).includes(item.id);
    if (category === "gadgets") return (player.owned_gadgets || []).includes(item.id);
    return false;
  };

  const renderSnakePreview = (snake) => {
    const headType = snake.headType || "classic";
    const colors = Array.isArray(snake.color) ? snake.color : [snake.color, snake.color];
    
    const renderHead = () => {
      switch (headType) {
        case "rabbit":
          return (
            <div className="w-12 h-12 relative">
              {/* Rabbit body */}
              <div
                className="w-full h-full rounded-full"
                style={{
                  background: `linear-gradient(45deg, ${colors[0]}, ${colors[1]})`
                }}
              />
              {/* Rabbit ears */}
              <div className="absolute -top-2 -left-1 w-3 h-6 bg-pink-300 rounded-full transform -rotate-12"></div>
              <div className="absolute -top-2 -right-1 w-3 h-6 bg-pink-300 rounded-full transform rotate-12"></div>
              {/* Rabbit eyes */}
              <div className="absolute top-1 left-2 w-2 h-2 bg-black rounded-full"></div>
              <div className="absolute top-1 right-2 w-2 h-2 bg-black rounded-full"></div>
              {/* Rabbit cheeks */}
              <div className="absolute bottom-1 left-1 w-1.5 h-1.5 bg-pink-400 rounded-full"></div>
              <div className="absolute bottom-1 right-1 w-1.5 h-1.5 bg-pink-400 rounded-full"></div>
            </div>
          );
          
        case "cat":
          return (
            <div className="w-12 h-12 relative">
              {/* Cat body */}
              <div
                className="w-full h-full rounded-full"
                style={{
                  background: `linear-gradient(45deg, ${colors[0]}, ${colors[1]})`
                }}
              />
              {/* Cat ears */}
              <div className="absolute -top-3 -left-1 w-0 h-0 border-l-2 border-r-2 border-b-4 border-transparent border-b-pink-400"></div>
              <div className="absolute -top-3 -right-1 w-0 h-0 border-l-2 border-r-2 border-b-4 border-transparent border-b-pink-400"></div>
              {/* Cat eyes */}
              <div className="absolute top-1 left-2 w-2.5 h-2.5 bg-green-500 rounded-full"></div>
              <div className="absolute top-1 right-2 w-2.5 h-2.5 bg-green-500 rounded-full"></div>
              {/* Cat pupils */}
              <div className="absolute top-1.5 left-2.5 w-1 h-1 bg-black rounded-full"></div>
              <div className="absolute top-1.5 right-2.5 w-1 h-1 bg-black rounded-full"></div>
            </div>
          );
          
        case "corgi":
          return (
            <div className="w-12 h-12 relative">
              {/* Corgi body */}
              <div
                className="w-full h-full rounded-full"
                style={{
                  background: `linear-gradient(45deg, ${colors[0]}, ${colors[1]})`
                }}
              />
              {/* Corgi ears */}
              <div className="absolute -top-2 -left-1 w-2 h-4 bg-amber-800 rounded-full transform -rotate-12"></div>
              <div className="absolute -top-2 -right-1 w-2 h-4 bg-amber-800 rounded-full transform rotate-12"></div>
              {/* Corgi eyes */}
              <div className="absolute top-1 left-2 w-2 h-2 bg-amber-600 rounded-full"></div>
              <div className="absolute top-1 right-2 w-2 h-2 bg-amber-600 rounded-full"></div>
              {/* Corgi nose */}
              <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-black rounded-full"></div>
            </div>
          );
          
        case "flame":
          return (
            <div className="w-12 h-12 relative">
              {/* Flame body */}
              <div
                className="w-full h-full rounded-full animate-pulse"
                style={{
                  background: `linear-gradient(45deg, #ff4500, #ff6347, #ff8c00)`
                }}
              />
              {/* Flame eyes */}
              <div className="absolute top-1 left-2 w-2 h-2 bg-yellow-400 rounded-full"></div>
              <div className="absolute top-1 right-2 w-2 h-2 bg-yellow-400 rounded-full"></div>
            </div>
          );
          
        case "dragon":
          return (
            <div className="w-12 h-12 relative animate-pulse">
              {/* Dragon body */}
              <div
                className="w-full h-full"
                style={{
                  background: `linear-gradient(45deg, hsl(${time / 10 % 360}, 70%, 60%), hsl(${(time / 10 + 180) % 360}, 70%, 60%))`,
                  borderRadius: '60% 40% 60% 40%'
                }}
              >
                {/* Dragon eyes */}
                <div className="absolute top-2 left-2 w-2 h-3 bg-red-500 rounded-full shadow-lg"></div>
                <div className="absolute top-2 right-2 w-2 h-3 bg-red-500 rounded-full shadow-lg"></div>
                <div className="absolute top-2.5 left-2.5 w-1 h-1 bg-white rounded-full"></div>
                <div className="absolute top-2.5 right-2.5 w-1 h-1 bg-white rounded-full"></div>
                {/* Dragon horns */}
                <div className="absolute -top-1 left-2 w-1 h-3 bg-yellow-400 rounded-t-full transform -rotate-12"></div>
                <div className="absolute -top-1 right-2 w-1 h-3 bg-yellow-400 rounded-t-full transform rotate-12"></div>
                {/* Dragon mouth */}
                <div className="absolute bottom-3 left-4 w-1 h-1 bg-black rounded-full"></div>
                <div className="absolute bottom-3 right-4 w-1 h-1 bg-black rounded-full"></div>
                <div className="absolute bottom-1 left-3 right-3 h-1 bg-black rounded-b-full"></div>
              </div>
            </div>
          );
          
        default:
          return (
            <div className="w-10 h-10 rounded-full relative">
              <div
                className="w-full h-full rounded-full"
                style={{
                  background: `linear-gradient(45deg, ${colors[0]}, ${colors[1]})`
                }}
              />
              <div className="absolute top-2 left-2 w-2 h-2 bg-white rounded-full"></div>
              <div className="absolute top-2 right-2 w-2 h-2 bg-white rounded-full"></div>
              <div className="absolute top-2.5 left-2.5 w-1 h-1 bg-black rounded-full"></div>
              <div className="absolute top-2.5 right-2.5 w-1 h-1 bg-black rounded-full"></div>
            </div>
          );
      }
    };

    return (
      <div className="w-full h-32 bg-gradient-to-r from-green-400/20 to-blue-500/20 rounded-lg mb-4 flex items-center justify-center overflow-hidden relative">
        <div className="flex items-center">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={snake.isRainbow ? 'w-8 h-8 rounded-full mx-1 animate-pulse' : 'w-8 h-8 rounded-full mx-1'}
              style={{
                background: snake.isRainbow
                  ? `linear-gradient(45deg, hsl(${(time / 10 + i * 60) % 360}, 70%, 60%), hsl(${(time / 10 + i * 60 + 180) % 360}, 70%, 60%))`
                  : `linear-gradient(45deg, ${snake.color[0]}, ${snake.color[1]})`,
                transform: `scale(${1 - i * 0.1})`,
                zIndex: 4 - i
              }}
            />
          ))}

          {renderHead()}
        </div>

        {snake.isRainbow && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse"></div>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-yellow-400/30 border-t-yellow-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/70">׳˜׳•׳¢׳ ׳—׳ ׳•׳×...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="game-container-3d min-h-screen">
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSettingsOpen(false)} />
          <div className="relative z-10 w-full max-w-md p-4">
            <Card className="card-3d">
              <CardHeader>
                <CardTitle className="text-white">Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 text-white">
                  <div className="flex items-center justify-between">
                    <span>Music</span>
                    <input
                      type="checkbox"
                      checked={settings.musicEnabled}
                      onChange={(e) => {
                        setSettings({ ...settings, musicEnabled: e.target.checked });
                        updatePreference('musicEnabled', e.target.checked);
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Sound Effects</span>
                    <input
                      type="checkbox"
                      checked={settings.sfxEnabled}
                      onChange={(e) => {
                        setSettings({ ...settings, sfxEnabled: e.target.checked });
                        updatePreference('sfxEnabled', e.target.checked);
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Graphics</span>
                    <select
                      className="bg-transparent border border-white/20 rounded px-2 py-1"
                      value={settings.graphicsQuality}
                      onChange={(e) => {
                        setSettings({ ...settings, graphicsQuality: e.target.value });
                        updatePreference('graphicsQuality', e.target.value);
                      }}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Language</span>
                    <select
                      className="bg-transparent border border-white/20 rounded px-2 py-1"
                      value={settings.language}
                      onChange={(e) => {
                        setSettings({ ...settings, language: e.target.value });
                        updatePreference('language', e.target.value);
                      }}
                    >
                      <option value="he">Hebrew</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                </div>
                <div className="mt-6 flex justify-end">
                  <Button className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold" onClick={() => setSettingsOpen(false)}>
                    Close
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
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
          className="flex items-center justify-between mb-8 depth-layer-2"
        >
            <Link to={createPageUrl("Lobby")}>
            <Button variant="ghost" className="text-white hover:bg-white/10 interactive-3d">ג¬…ן¸</Button>
            </Link>
          <div className="score-3d interactive-3d px-4 py-2 rounded-xl bg-white/10 border border-white/20 flex items-center gap-2">
            <IconCoin className="w-5 h-5" />
            <div className="text-xl font-bold text-yellow-300">{player?.coins || 0}</div>
        </div>
            <Button
              variant="outline"
              className="interactive-3d border-white/30 text-white hover:bg-white/10"
              onClick={() => setSettingsOpen(true)}
            >
              Settings
            </Button>
        </motion.div>

        {/* Main Shop Content */}
          <motion.div
          initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="max-w-7xl mx-auto depth-layer-3"
        >
          <Card className="card-3d">
            <CardContent className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-8 bg-white/10 border-white/20">
                  <TabsTrigger 
                    value="snakes" 
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-400 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                  >
              ׳ ׳—׳©׳™׳
            </TabsTrigger>
                  <TabsTrigger 
                    value="skins" 
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-400 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                  >
              ׳¡׳§׳™׳ ׳™׳
            </TabsTrigger>
                  <TabsTrigger 
                    value="gadgets" 
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-400 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                  >
              ׳’׳׳“׳’'׳˜׳™׳
            </TabsTrigger>
                  <TabsTrigger 
                    value="boxes" 
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-400 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                  >
              ׳×׳™׳‘׳•׳×
            </TabsTrigger>
          </TabsList>

                <TabsContent value="snakes" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {SHOP_ITEMS.snakes.map((snake) => (
                  <motion.div
                    key={snake.id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4 }}
                        whileHover={{ scale: 1.05, rotateY: 5 }}
                        className="depth-layer-1"
                      >
                        <Card className={`card-3d interactive-3d ${player?.coins < snake.price ? 'opacity-40' : ''}`}>
                          <CardContent className="p-3">
                            <div className="relative h-80 rounded-2xl overflow-hidden border border-white/20 shadow-2xl"
                              style={{
                                background: Array.isArray(snake.color)
                                  ? `linear-gradient(180deg, ${snake.color[0]}33, ${snake.color[1]}55)`
                                  : `linear-gradient(180deg, #8b5cf633, #00000022)`
                              }}
                            >
                              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_30%_20%,white,transparent_40%)]" />
                              <div className="absolute inset-0 flex items-center justify-center">
                                {renderSnakePreview(snake)}
                              </div>
                              <div className="absolute left-1/2 -translate-x-1/2 bottom-3 px-4 py-1 rounded-full bg-rose-500 text-white font-extrabold shadow-lg flex items-center gap-2">
                                <IconCoin className="w-4 h-4" /> {snake.price}
                              </div>
                            </div>
                            {isOwned(snake, 'snakes') ? (
                              player?.selected_snake === snake.id ? (
                                <Button
                                  className="w-full rounded-xl bg-emerald-500 text-black font-bold"
                                  disabled
                                >
                                  <span className="flex items-center justify-center gap-2">
                                    <IconCheck className="w-4 h-4" /> Selected
                                  </span>
                                </Button>
                              ) : (
                                <div className="grid grid-cols-2 gap-2">
                                  <Button
                                    className="rounded-xl bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold"
                                    onClick={() => selectSnake(snake.id)}
                                  >
                                    Select
                                  </Button>
                                  <Button
                                    className="rounded-xl bg-white/10 text-white border border-white/20"
                                    disabled
                                  >
                                    Owned
                                  </Button>
                                </div>
                              )
                            ) : null}
                            <div className="mt-3" hidden={isOwned(snake, 'snakes')}>
                              <Button
                                className="w-full rounded-xl bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold"
                                disabled={player?.coins < snake.price}
                                onClick={() => purchaseItem(snake, 'snakes')}
                              >
                                {isOwned(snake, 'snakes') ? (
                                  <span className="flex items-center gap-2"><IconCheck className="w-4 h-4" /> ׳‘׳‘׳¢׳׳•׳×׳</span>
                                ) : (
                                  <span>׳׳§׳ ׳•׳×</span>
                                )}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                    ))}
            </div>
          </TabsContent>

                <TabsContent value="skins" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {SHOP_ITEMS.skins.map((skin) => (
                <motion.div
                  key={skin.id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4 }}
                        whileHover={{ scale: 1.05, rotateY: 5 }}
                        className="depth-layer-1"
                      >
                        <Card className={`card-3d interactive-3d ${player?.coins < skin.price ? 'opacity-40' : ''}`}>
                          <CardContent className="p-3">
                            {/* Skin Preview */}
                            <div
                              className="relative h-80 rounded-2xl overflow-hidden border border-white/20 shadow-2xl"
                              style={{ background: `linear-gradient(180deg, ${skin.color}33, ${skin.color}66)` }}
                            >
                              <div className="absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_70%_10%,white,transparent_40%)]" />
                              <div className="absolute inset-0 flex items-center justify-center">
                              <div className="flex items-center">
                                {[0, 1, 2, 3, 4].map((i) => (
                                  <div
                                    key={i}
                                      className="w-10 h-10 rounded-full mx-1"
                                    style={{
                                      background: skin.color,
                                      transform: `scale(${1 - i * 0.1})`,
                                        boxShadow: `0 6px 18px ${skin.color}66`
                                    }}
                                  />
                                ))}
                                  <div className="w-12 h-12 rounded-full relative" style={{ background: skin.color }}>
                                  <div className="absolute top-2 left-2 w-2 h-2 bg-white rounded-full"></div>
                                  <div className="absolute top-2 right-2 w-2 h-2 bg-white rounded-full"></div>
                                    <div className="absolute top-3 left-3 w-1 h-1 bg-black rounded-full"></div>
                                    <div className="absolute top-3 right-3 w-1 h-1 bg-black rounded-full"></div>
                                  </div>
                                </div>
                              </div>
                              <div className="absolute left-1/2 -translate-x-1/2 bottom-3 px-4 py-1 rounded-full bg-rose-500 text-white font-extrabold shadow-lg flex items-center gap-2">
                                <IconCoin className="w-4 h-4" /> {skin.price}
                              </div>
                            </div>
                            <div className="mt-3">
                        <Button
                                className="w-full rounded-xl bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold"
                                disabled={isOwned(skin, 'skins') || player?.coins < skin.price}
                                onClick={() => purchaseItem(skin, 'skins')}
                              >
                                {isOwned(skin, 'skins') ? (
                                  <span className="flex items-center gap-2"><IconCheck className="w-4 h-4" /> ׳‘׳‘׳¢׳׳•׳×׳</span>
                                ) : (
                                  <span>׳׳§׳ ׳•׳×</span>
                                )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

                <TabsContent value="gadgets" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {SHOP_ITEMS.gadgets.map((gadget) => (
                <motion.div
                  key={gadget.id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4 }}
                        whileHover={{ scale: 1.05, rotateY: 5 }}
                        className="depth-layer-1"
                      >
                        <Card className={`card-3d interactive-3d ${player?.coins < gadget.price ? 'opacity-40' : ''}`}>
                          <CardContent className="p-3">
                            <div className="relative h-80 rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-gradient-to-b from-cyan-500/20 to-blue-700/30">
                              <div className="absolute inset-0 flex items-center justify-center text-7xl">{gadget.icon}</div>
                              <div className="absolute left-1/2 -translate-x-1/2 bottom-3 px-4 py-1 rounded-full bg-rose-500 text-white font-extrabold shadow-lg flex items-center gap-2">
                                <IconCoin className="w-4 h-4" /> {gadget.price}
                              </div>
                            </div>
                            <div className="mt-3">
                        <Button
                                className="w-full rounded-xl bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold"
                                disabled={isOwned(gadget, 'gadgets') || player?.coins < gadget.price}
                                onClick={() => purchaseItem(gadget, 'gadgets')}
                              >
                                {isOwned(gadget, 'gadgets') ? '׳‘׳‘׳¢׳׳•׳×׳' : '׳׳§׳ ׳•׳×'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

                <TabsContent value="boxes" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {SHOP_ITEMS.boxes.map((box) => (
                <motion.div
                  key={box.id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4 }}
                        whileHover={{ scale: 1.05, rotateY: 5 }}
                        className="depth-layer-1"
                      >
                        <Card className={`card-3d interactive-3d ${player?.coins < box.price ? 'opacity-40' : ''}`}>
                          <CardContent className="p-3">
                            <div className="relative h-80 rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-gradient-to-b from-amber-400/25 to-orange-600/30">
                              <div className="absolute inset-0 flex items-center justify-center text-7xl">נ“¦</div>
                              <div className="absolute left-1/2 -translate-x-1/2 bottom-3 px-4 py-1 rounded-full bg-rose-500 text-white font-extrabold shadow-lg flex items-center gap-2">
                                <IconCoin className="w-4 h-4" /> {box.price}
                              </div>
                            </div>
                            <div className="mt-3">
                        <Button
                                className="w-full rounded-xl bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold"
                              disabled={player?.coins < box.price}
                                onClick={() => purchaseItem(box, 'boxes')}
                        >
                                ׳₪׳×׳—
                        </Button>
                            </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

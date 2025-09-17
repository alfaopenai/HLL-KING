
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Crown, Medal, Star, Settings, Home, ShoppingCart, Gamepad2 } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import BottomNav from "@/components/mobile/BottomNav";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const isMobile = useIsMobile();
  const hideChromeForGame = currentPageName === "Game"; // Hide chrome on Game for maximum canvas area

  return (
    <div className="game-container-3d min-h-[100dvh] safe-pb bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white relative overflow-hidden">
      {/* Floating particles background */}
      <div className="particles-bg" style={{display: currentPageName === "Game" ? "none" : undefined}}>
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
      
      {/* Background Stars Animation */}
      <div className="absolute inset-0 overflow-hidden" style={{display: currentPageName === "Game" ? "none" : undefined}}>
        {[...Array(20)].map((_, i) => {
          // יצירת ערכים קבועים לכל star
          const left = (i * 5.5) % 100;
          const top = (i * 7.3) % 100;
          return (
            <div
              key={`star-${i}`}
              className="absolute"
              style={{
                left: `${left}%`,
                top: `${top}%`,
              }}
            >
              <Star className="w-1 h-1 text-yellow-300 fill-current" />
            </div>
          );
        })}
      </div>

      {/* Navigation Bar */}
      {currentPageName !== "Onboarding" && !hideChromeForGame && (
        <nav className="nav-3d relative z-10 bg-black/20 border-b border-white/10 depth-layer-2">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16 rtl:flex-row-reverse">
              <div className="flex items-center gap-2 rtl:flex-row-reverse">
                <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg logo-3d">
                  <Crown className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent text-3d">
                  Snake Stars
                </h1>
              </div>

              <div className="flex items-center gap-4 rtl:flex-row-reverse">
                <Link 
                  to={createPageUrl("Lobby")}
                  className={`nav-item-3d flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 ${
                    location.pathname === createPageUrl("Lobby") 
                      ? 'bg-white/20 shadow-lg' 
                      : 'hover:bg-white/10'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  <span className="hidden sm:inline">בית</span>
                </Link>

                <Link 
                  to={createPageUrl("Game")}
                  className={`nav-item-3d flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 ${
                    location.pathname === createPageUrl("Game") 
                      ? 'bg-white/20 shadow-lg' 
                      : 'hover:bg-white/10'
                  }`}
                >
                  <Gamepad2 className="w-4 h-4" />
                  <span className="hidden sm:inline">שחק</span>
                </Link>

                <Link 
                  to={createPageUrl("Shop")}
                  className={`nav-item-3d flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 ${
                    location.pathname === createPageUrl("Shop") 
                      ? 'bg-white/20 shadow-lg' 
                      : 'hover:bg-white/10'
                  }`}
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span className="hidden sm:inline">חנות</span>
                </Link>
                
                <div className="score-3d interactive-3d flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 px-4 py-2 rounded-full shadow-lg">
                  <Medal className="w-4 h-4" />
                  <span className="font-bold">0</span>
                </div>
              </div>
            </div>
          </div>
        </nav>
      )}

      {/* Main Content */}
      <main className={`relative z-10 ${hideChromeForGame ? 'p-0' : ''}`}>
        {children}
      </main>

      {/* Footer */}
      {currentPageName !== "Onboarding" && !hideChromeForGame && (
        <footer className="nav-3d relative z-10 mt-auto bg-black/20 border-t border-white/10 depth-layer-1">
          <div className="max-w-7xl mx-auto px-4 py-6 text-center">
            <p className="text-white/60 text-sm text-3d">
              כל הזכויות שמורות © Snake Stars 2024
            </p>
          </div>
        </footer>
      )}
      {currentPageName !== "Onboarding" && !hideChromeForGame && (
        <BottomNav />
      )}
    </div>
  );
}



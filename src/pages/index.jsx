import Layout from "./Layout.jsx";

import Onboarding from "./Onboarding";

import Lobby from "./Lobby";

import Game from "./Game";

import Shop from "./Shop";

import BattlePass from "./BattlePass";

import Snakes from "./Snakes";

import Skins from "./Skins";

import Gadgets from "./Gadgets";

import DailyReward from "./DailyReward.jsx";
import Challenges from "./Challenges.jsx";

import ErrorBoundary from "@/components/ui/error-boundary";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Onboarding: Onboarding,
    
    Lobby: Lobby,
    
    Game: Game,
    
    Shop: Shop,
    
    BattlePass: BattlePass,
    
    Snakes: Snakes,
    
    Skins: Skins,
    
    Gadgets: Gadgets,
    DailyReward: DailyReward,
    Challenges: Challenges,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <ErrorBoundary>
                <Routes>            
                    
                        <Route path="/" element={<Onboarding />} />
                    
                    
                    <Route path="/Onboarding" element={<Onboarding />} />
                    
                    <Route path="/Lobby" element={<Lobby />} />
                    
                    <Route path="/Game" element={<Game />} />
                    
                    <Route path="/Shop" element={<Shop />} />
                    
                    <Route path="/BattlePass" element={<BattlePass />} />
                    
                    <Route path="/Snakes" element={<Snakes />} />
                    
                    <Route path="/Skins" element={<Skins />} />
                    
                    <Route path="/Gadgets" element={<Gadgets />} />

                    <Route path="/DailyReward" element={<DailyReward />} />
                    <Route path="/Challenges" element={<Challenges />} />
                    
                </Routes>
            </ErrorBoundary>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}

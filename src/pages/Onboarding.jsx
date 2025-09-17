
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
// import i18n from "@/lib/i18n"; // ← עדכן למסלול האמיתי אם קיים, או השאר בקומנט

const LANGS = [
  { code: "he", label: "עברית", dir: "rtl" },
  { code: "en", label: "English", dir: "ltr" },
  { code: "ar", label: "العربية", dir: "rtl" },
  { code: "fr", label: "Français", dir: "ltr" },
  { code: "es", label: "Español", dir: "ltr" },
  { code: "de", label: "Deutsch", dir: "ltr" },
  { code: "ru", label: "Русский", dir: "ltr" },
  { code: "zh", label: "中文", dir: "ltr" },
  { code: "pt", label: "Português", dir: "ltr" }
];

export default function Onboarding() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState("he");
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    language: "",
    name: "",
    age: ""
  });
  const [isLoading, setIsLoading] = useState(false);

  // לא משנים את המערך המקורי, ולא ממיינים לפי הבחירה
  const languages = useMemo(() => LANGS, []);

  useEffect(() => {
    // שינוי כיוון המסמך בלבד – ללא מוניפולציות DOM נוספות
    const lang = languages.find(l => l.code === selected);
    document.documentElement.dir = lang?.dir ?? "ltr";

    // אם יש i18n בפרויקט – החלף למסלול הייבוא הנכון והסר את ה-//
    // try { i18n?.changeLanguage?.(selected); } catch (_) {}
  }, [selected, languages]);

  // When a language is chosen, persist it and move to next step
  const handleLanguageSelect = (code) => {
    try {
      setSelected(code);
      const existing = (() => {
        try { return JSON.parse(localStorage.getItem('userPreferences') || '{}'); } catch { return {}; }
      })();
      localStorage.setItem('userPreferences', JSON.stringify({
        ...existing,
        language: code
      }));
    } catch (_) {
      // ignore storage errors to avoid crashing UI
    }
    // progress to next step without requiring the button
    setStep(2);
  };

  const handleNext = () => {
    if (step < 3) {
      const next = step + 1;
      setStep(next);
      if (next === 3 && (!formData.age || parseInt(formData.age) <= 0)) {
        setFormData(prev => ({ ...prev, age: "18" }));
      }
    } else {
      handleComplete();
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      localStorage.setItem('userPreferences', JSON.stringify({
        name: formData.name,
        age: parseInt(formData.age),
        language: selected
      }));
      
      navigate(createPageUrl("Lobby"));
    } catch (error) {
      console.error("Error during onboarding:", error);
      navigate(createPageUrl("Lobby"));
    }
    setIsLoading(false);
  };

  const isStepValid = () => {
    switch (step) {
      case 1: return selected !== "";
      case 2: return formData.name.trim() !== "";
      case 3: return formData.age !== "" && parseInt(formData.age) > 0;
      default: return false;
    }
  };

  if (step === 1) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center p-4 safe-pb">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent mb-2">
              Snake Stars
            </h1>
            <p className="text-white/70">ברוכים הבאים למשחק הנחש המתקדם ביותר!</p>
          </div>

          <div className="bg-white/10 border border-white/20 rounded-xl shadow-2xl p-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl text-white mb-4">בחר שפה</h2>
              <div className="flex justify-center gap-2">
                {[1, 2, 3].map((i) => (
                  <div
                    key={`step-${i}`}
                    className={`w-3 h-3 rounded-full ${
                      i <= step 
                        ? 'bg-gradient-to-r from-yellow-400 to-orange-500' 
                        : 'bg-white/20'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <label className="text-white text-lg mb-4 block">בחר את השפה המועדפת עליך:</label>

              {/* טריק בטיחותי: אם עדיין יש קוד חיצוני שמנסה "להזיז" צמתים,
                  key על הרשימה יכריח רימאונט נקי */}
              <ul className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto" key={`langs-${selected}`}>
                {languages.map(lang => (
                  <li key={lang.code}>
                    <button
                      type="button"
                      data-lang={lang.code}
                      aria-pressed={lang.code === selected}
                      onClick={() => handleLanguageSelect(lang.code)}
                      className={`p-3 rounded-lg border-2 text-left w-full ${
                        lang.code === selected 
                          ? 'border-yellow-400 bg-yellow-400/20 shadow-lg' 
                          : 'border-white/20 bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">
                          {lang.code === "he" ? "🇮🇱" : 
                           lang.code === "en" ? "🇺🇸" : 
                           lang.code === "ar" ? "🇸🇦" : 
                           lang.code === "fr" ? "🇫🇷" : 
                           lang.code === "es" ? "🇪🇸" : 
                           lang.code === "de" ? "🇩🇪" : 
                           lang.code === "ru" ? "🇷🇺" : 
                           lang.code === "zh" ? "🇨🇳" : 
                           lang.code === "pt" ? "🇵🇹" : "🌍"}
                        </span>
                        <span className="text-white font-medium">{lang.label}</span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>

              {selected && (
                <div className="text-center p-2 bg-green-500/20 border border-green-400/30 rounded-lg">
                  <span className="text-green-400 text-sm">
                    ✓ נבחרה השפה: {languages.find(l => l.code === selected)?.label}
                  </span>
                </div>
              )}

              <button
                onClick={handleNext}
                disabled={!isStepValid() || isLoading}
                className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-bold py-3 text-lg shadow-lg rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                המשך ➡️
              </button>
            </div>
          </div>

          <div className="text-center mt-6">
            <p className="text-white/50 text-sm">
              צעד {step} מתוך 3 • רק עוד רגע ואתה יכול להתחיל!
            </p>
          </div>
        </div>
      </div>
    );
  }

  // שאר הצעדים נשארים כמו שהם
  return (
    <div className="min-h-[100dvh] flex items-center justify-center p-4 safe-pb">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent mb-2">
            Snake Stars
          </h1>
          <p className="text-white/70">ברוכים הבאים למשחק הנחש המתקדם ביותר!</p>
        </div>

        <div className="bg-white/10 border border-white/20 rounded-xl shadow-2xl p-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl text-white mb-4">
              {step === 2 ? "מה שמך?" : "כמה הגיל שלך?"}
            </h2>
            <div className="flex justify-center gap-2">
              {[1, 2, 3].map((i) => (
                <div
                  key={`step-${i}`}
                  className={`w-3 h-3 rounded-full ${
                    i <= step 
                      ? 'bg-gradient-to-r from-yellow-400 to-orange-500' 
                      : 'bg-white/20'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="space-y-6">
            {step === 2 && (
              <div className="space-y-4">
                <label className="text-white block">איך קוראים לך?</label>
                <input
                  type="text"
                  placeholder="לדוגמה: יונתן"
                  value={formData.name}
                  onChange={(e) => setFormData(prevData => ({...prevData, name: e.target.value}))}
                  className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-white/50 text-lg"
                />
                {/* Age selector with arrows and value bubble */}
                <div className="hidden">
                  <div className="text-center">
                    <div className="inline-block px-3 py-1 rounded-full bg-white text-black text-sm font-semibold shadow">
                      {parseInt(formData.age || 18)}
                    </div>
                  </div>
                  <div className="w-full bg-green-600/90 border border-white/20 rounded-xl shadow-lg flex items-center justify-between px-3 py-2">
                    <button
                      type="button"
                      aria-label="הקטן גיל"
                      className="w-10 h-10 rounded-full bg-black/20 flex items-center justify-center text-white hover:bg-black/30"
                      onClick={() => setFormData(prev => ({
                        ...prev,
                        age: String(Math.max(1, (parseInt(prev.age || 18) || 18) - 1))
                      }))}
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>
                    <span className="text-white/90 font-bold">גיל</span>
                    <button
                      type="button"
                      aria-label="הגדל גיל"
                      className="w-10 h-10 rounded-full bg-black/20 flex items-center justify-center text-white hover:bg-black/30"
                      onClick={() => setFormData(prev => ({
                        ...prev,
                        age: String(Math.min(120, (parseInt(prev.age || 18) || 18) + 1))
                      }))}
                    >
                      <ChevronRight className="w-6 h-6" />
                    </button>
                  </div>
                  <p className="text-white/60 text-xs text-center">לא ישפיע על המשחק</p>
                </div>
              </div>
            )}

            {false && step === 3 && (
              <div className="space-y-4">
                <label className="text-white block">כמה הגיל שלך?</label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  placeholder="18"
                  value={formData.age}
                  onChange={(e) => setFormData(prevData => ({...prevData, age: e.target.value}))}
                  className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-white/50 text-lg"
                />
              </div>
            )}
            {step === 3 && (
              <div className="space-y-4">
                <label className="text-white block text-lg">בחר גיל</label>
                <div className="flex flex-col items-center gap-4">
                  <div className="text-center">
                    <div className="inline-block px-4 py-1 rounded-full bg-white text-black text-base font-semibold shadow">
                      {parseInt(formData.age || 18)}
                    </div>
                  </div>
                  <div className="w-full bg-green-600 border-2 border-white/20 rounded-2xl shadow-xl flex items-center justify-between px-4 py-3">
                    <button
                      type="button"
                      aria-label="הקטן גיל"
                      className="w-12 h-12 rounded-full bg-black/20 flex items-center justify-center text-white hover:bg-black/30"
                      onClick={() => setFormData(prev => ({ ...prev, age: String(Math.max(1, (parseInt(prev.age || 18) || 18) - 1)) }))}
                    >
                      <ChevronLeft className="w-7 h-7" />
                    </button>
                    <span className="text-white font-extrabold text-xl">גיל</span>
                    <button
                      type="button"
                      aria-label="הגדל גיל"
                      className="w-12 h-12 rounded-full bg-black/20 flex items-center justify-center text-white hover:bg-black/30"
                      onClick={() => setFormData(prev => ({ ...prev, age: String(Math.min(120, (parseInt(prev.age || 18) || 18) + 1)) }))}
                    >
                      <ChevronRight className="w-7 h-7" />
                    </button>
                  </div>
                  <p className="text-white/70 text-sm text-center">לא ישפיע על המשחק</p>
                </div>
              </div>
            )}

            <button
              onClick={handleNext}
              disabled={!isStepValid() || isLoading}
              className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-bold py-3 text-lg shadow-lg rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  מעביר ללובי...
                </div>
              ) : step === 3 ? (
                "התחל לשחק! 🚀"
              ) : (
                "המשך ➡️"
              )}
            </button>
          </div>
        </div>

        <div className="text-center mt-6">
          <p className="text-white/50 text-sm">
            צעד {step} מתוך 3 • רק עוד רגע ואתה יכול להתחיל!
          </p>
        </div>
      </div>
    </div>
  );
}

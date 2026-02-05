"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Swords, Search, Sparkles, History } from "lucide-react";
import { getHistory, type BattleRecord } from "@/lib/history";

export default function Home() {
  const router = useRouter();
  const [charA, setCharA] = useState("");
  const [charB, setCharB] = useState("");
  const [recentBattles, setRecentBattles] = useState<BattleRecord[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    setRecentBattles(getHistory());
  }, []);

  const handleFight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!charA || !charB) return;
    router.push(
      `/battle?charA=${encodeURIComponent(charA)}&charB=${encodeURIComponent(charB)}`,
    );
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-[20%] left-[20%] w-96 h-96 bg-primary/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-[20%] right-[20%] w-96 h-96 bg-secondary/20 rounded-full blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="z-10 text-center mb-12"
      >
        <span className="inline-block py-1 px-3 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-cyan-400 mb-4 backdrop-blur-md">
          <Sparkles className="w-3 h-3 inline mr-1" />
          AI-Powered Fiction Battles
        </span>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60 mb-6 drop-shadow-[0_0_30px_rgba(255,255,255,0.3)]">
          FIBattle <span className="text-primary italic">Simulator</span>
        </h1>
        <p className="text-white/60 text-lg md:text-xl max-w-2xl mx-auto">
          Compare any fictional characters with 99% accuracy using advanced AI
          analysis.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="w-full max-w-4xl z-10"
      >
        <Card className="glass p-8 md:p-12 relative overflow-hidden border-white/10">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />

          <form
            onSubmit={handleFight}
            className="relative z-10 flex flex-col md:flex-row items-center gap-6"
          >
            <div className="flex-1 w-full group">
              <label className="block text-xs font-medium text-white/40 mb-2 uppercase tracking-widest pl-1 group-focus-within:text-primary transition-colors">
                Challenger 1
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={charA}
                  onChange={(e) => setCharA(e.target.value)}
                  placeholder="e.g. Goku"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-4 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all text-xl font-bold placeholder:text-white/20 placeholder:font-normal"
                />
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 w-5 h-5" />
              </div>
            </div>

            <div className="flex items-center justify-center shrink-0">
              <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-md shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                <Swords className="w-6 h-6 text-white/60" />
              </div>
            </div>

            <div className="flex-1 w-full group">
              <label className="block text-xs font-medium text-white/40 mb-2 uppercase tracking-widest pl-1 group-focus-within:text-secondary transition-colors">
                Challenger 2
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={charB}
                  onChange={(e) => setCharB(e.target.value)}
                  placeholder="e.g. Superman"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-4 focus:outline-none focus:border-secondary/50 focus:ring-1 focus:ring-secondary/50 transition-all text-xl font-bold placeholder:text-white/20 placeholder:font-normal"
                />
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 w-5 h-5" />
              </div>
            </div>
          </form>

          <div className="mt-8 flex justify-center relative z-10">
            <Button
              variant="neon"
              size="lg"
              className="w-full md:w-auto min-w-[200px] text-lg py-6"
              onClick={handleFight}
            >
              INITIATE BATTLE
            </Button>
          </div>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="w-full max-w-4xl z-10 mt-12"
      >
        <div className="flex items-center gap-2 mb-4 text-white/40 text-sm uppercase tracking-widest pl-2">
          <History className="w-4 h-4" />
          Recent Simulations
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {recentBattles.length === 0 ? (
            <div className="col-span-full text-center py-8 text-white/20 text-sm">
              No battles recorded yet. Start a simulation!
            </div>
          ) : (
            recentBattles.slice(0, 4).map((battle) => (
              <Card
                key={battle.id}
                className="glass p-4 flex items-center justify-between hover:bg-white/5 transition-colors cursor-pointer group"
                onClick={() =>
                  router.push(
                    `/battle?charA=${encodeURIComponent(battle.charA)}&charB=${encodeURIComponent(battle.charB)}`,
                  )
                }
              >
                <div className="flex items-center gap-3">
                  <span className="font-bold text-white/80">
                    {battle.charA}
                  </span>
                  <span className="text-white/30 text-xs">VS</span>
                  <span className="font-bold text-white/80">
                    {battle.charB}
                  </span>
                </div>
                <div className="text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                  View Result
                </div>
              </Card>
            ))
          )}
        </div>
      </motion.div>

      <footer className="absolute bottom-4 text-white/20 text-xs">
        Powered by Gemini & Perplexity • Developed by eikarna
      </footer>
    </main>
  );
}

"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { saveBattle } from "@/lib/history";
import {
  Shield,
  Zap,
  Brain,
  BicepsFlexed,
  Star,
  ArrowLeft,
  Activity,
  Target,
  Book,
  Swords,
  Sparkles,
  Hammer,
} from "lucide-react";

interface BattleResult {
  winner: string;
  probability: number;
  analysis: string;
  keyFactors: string[];
  statsComparison: {
    strength: string;
    speed: string;
    durability: string;
    stamina: string;
    range: string;
    intellect: string;
    experience: string;
    combatSkill: string;
    abilities: string;
    equipment: string;
  };
  battleLog: string[];
  characterData: {
    charA: {
      tier: string;
      attackPotency: string;
      speed: string;
      durability: string;
      keyAbilities: string[];
    };
    charB: {
      tier: string;
      attackPotency: string;
      speed: string;
      durability: string;
      keyAbilities: string[];
    };
  };
}

const loadingMessages = [
  "Initializing Battle Simulation...",
  "Scanning Multiverse for...", // Dynamic parts handled in render or memoized
  "Analyzing Feats...",
  "Consulting VS Battles Wiki...",
  "Calculating Win Probability...",
  "Finalizing Prediction...",
];

function BattleView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const charA = searchParams.get("charA");
  const charB = searchParams.get("charB");

  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<BattleResult | null>(null);
  const [error, setError] = useState("");
  const [loadingStep, setLoadingStep] = useState(0);

  useEffect(() => {
    if (!charA || !charB) return;

    // Loading steps animation
    const interval = setInterval(() => {
      setLoadingStep((prev) =>
        prev < loadingMessages.length - 1 ? prev + 1 : prev,
      );
    }, 1500);

    // Loading steps animation

    // ... inside BattleView component ...

    const fetchData = async () => {
      try {
        const res = await fetch("/api/compare", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ charA, charB }),
        });

        if (!res.ok) throw new Error("Failed to simulate battle");

        const data = await res.json();
        setResult(data);

        // Save to history
        saveBattle({
          charA: charA!,
          charB: charB!,
          winner: data.winner,
        });
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Something went wrong");
        }
      } finally {
        setLoading(false);
        clearInterval(interval);
      }
    };

    fetchData();
    return () => clearInterval(interval);
  }, [charA, charB]);

  // Save to history when result is ready
  useEffect(() => {
    if (result && charA && charB) {
      import("@/lib/history").then(({ saveBattle }) => {
        saveBattle({
          charA,
          charB,
          winner: result.winner,
        });
      });
    }
  }, [result, charA, charB]);

  if (!charA || !charB)
    return <div className="text-white">Invalid Battle Parameters</div>;

  return (
    <div className="min-h-screen w-full p-4 md:p-8 flex flex-col relative">
      <Button
        variant="ghost"
        className="absolute top-4 left-4 z-50 text-white/50 hover:text-white"
        onClick={() => router.push("/")}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Return to Arena
      </Button>

      <div className="flex-1 flex flex-col items-center justify-center max-w-6xl mx-auto w-full z-10">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center"
            >
              <div className="relative w-32 h-32 mx-auto mb-8">
                <div className="absolute inset-0 border-4 border-primary/30 rounded-full animate-[spin_3s_linear_infinite]" />
                <div className="absolute inset-2 border-4 border-t-secondary/60 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-[spin_1.5s_linear_infinite]" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Zap className="w-10 h-10 text-white/80 animate-pulse" />
                </div>
              </div>
              <motion.h2
                key={loadingStep}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-2xl font-light text-cyan-300 tracking-wider"
              >
                {loadingMessages[loadingStep]}
              </motion.h2>
            </motion.div>
          ) : error ? (
            <div className="text-red-500 bg-red-500/10 p-6 rounded-xl border border-red-500/20">
              Error: {error}
            </div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full grid grid-cols-1 md:grid-cols-12 gap-6"
            >
              {/* Winner Card */}
              <div className="col-span-1 md:col-span-12 lg:col-span-8 flex flex-col gap-6">
                <Card className="glass border-primary/30 bg-primary/5 p-8 md:p-12 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Star className="w-64 h-64 text-yellow-500" />
                  </div>

                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full text-xs font-bold border border-yellow-500/20 animate-pulse">
                        WINNER DECLARED
                      </span>
                      <span className="text-white/40 text-xs uppercase tracking-widest">
                        Confidence: {result?.probability}%
                      </span>
                    </div>

                    <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 drop-shadow-xl bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                      {result?.winner}
                    </h1>

                    <p className="text-lg md:text-xl text-white/80 leading-relaxed max-w-2xl border-l-2 border-primary/50 pl-6 mb-8 italic">
                      &quot;{result?.analysis}&quot;
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {result?.keyFactors.map((factor, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-3 bg-white/5 p-4 rounded-lg border border-white/5 hover:border-white/10 transition-colors"
                        >
                          <div className="mt-1 w-2 h-2 rounded-full bg-secondary shrink-0" />
                          <span className="text-sm text-white/70">
                            {factor}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>

                {/* Stats Breakdown */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <StatCard
                    label="Strength"
                    winner={result?.statsComparison.strength}
                    icon={BicepsFlexed}
                  />
                  <StatCard
                    label="Speed"
                    winner={result?.statsComparison.speed}
                    icon={Zap}
                  />
                  <StatCard
                    label="Durability"
                    winner={result?.statsComparison.durability}
                    icon={Shield}
                  />
                  <StatCard
                    label="Stamina"
                    winner={result?.statsComparison.stamina}
                    icon={Activity}
                  />
                  <StatCard
                    label="Range"
                    winner={result?.statsComparison.range}
                    icon={Target}
                  />
                  <StatCard
                    label="Battle IQ"
                    winner={result?.statsComparison.intellect}
                    icon={Brain}
                  />
                  <StatCard
                    label="Experience"
                    winner={result?.statsComparison.experience}
                    icon={Book}
                  />
                  <StatCard
                    label="Skill"
                    winner={result?.statsComparison.combatSkill}
                    icon={Swords}
                  />
                  <StatCard
                    label="Hax/Abilities"
                    winner={result?.statsComparison.abilities}
                    icon={Sparkles}
                  />
                  <StatCard
                    label="Equipment"
                    winner={result?.statsComparison.equipment}
                    icon={Hammer}
                  />
                </div>
              </div>

              {/* Sidebar / Matchup Info */}
              <div className="col-span-1 md:col-span-12 lg:col-span-4 flex flex-col gap-4">
                <div className="glass p-6 rounded-xl">
                  <h3 className="text-white/40 text-xs uppercase tracking-widest mb-4">
                    MATCHUP
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-xl font-bold text-white">
                      <span>{charA}</span>
                      <span className="text-white/20">VS</span>
                      <span>{charB}</span>
                    </div>
                    <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden flex">
                      <motion.div
                        initial={{ width: "50%" }}
                        animate={{
                          width: `${result?.winner === charA ? result.probability : 100 - (result?.probability || 50)}%`,
                        }}
                        className="h-full bg-primary"
                      />
                      <motion.div
                        initial={{ width: "50%" }}
                        animate={{
                          width: `${result?.winner === charB ? result.probability : 100 - (result?.probability || 50)}%`,
                        }}
                        className="h-full bg-secondary"
                      />
                    </div>
                  </div>
                </div>

                <div className="glass p-6 rounded-xl flex-1 flex flex-col items-center justify-center text-center">
                  <Shield className="w-12 h-12 text-white/20 mb-4" />
                  <p className="text-sm text-white/40">
                    Battle data is sourced from community wikis and AI analysis.
                    Results are simulations.
                  </p>
                </div>
              </div>

              {/* Immersive Features: Battle Log & Transparency */}
              <div className="col-span-1 md:col-span-12 grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-500 fill-mode-backwards">
                {/* Battle Logs */}
                <Card className="glass p-6 border-white/5 bg-black/40 h-fit">
                  <div className="flex items-center gap-2 mb-4">
                    <Swords className="w-5 h-5 text-primary" />
                    <h3 className="text-lg font-bold text-white">Battle Log</h3>
                  </div>
                  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    {result?.battleLog?.map((log, i) => (
                      <div
                        key={i}
                        className="flex gap-3 text-sm text-white/80 border-b border-white/5 pb-3 last:border-0 last:pb-0"
                      >
                        <span className="text-secondary font-mono opacity-50 text-xs mt-1 shrink-0">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <p>{log}</p>
                      </div>
                    ))}
                    {!result?.battleLog && (
                      <div className="text-white/30 italic">
                        No battle log available.
                      </div>
                    )}
                  </div>
                </Card>

                {/* Character Data (Transparency) */}
                <Card className="glass p-6 border-white/5 bg-black/40 h-fit">
                  <div className="flex items-center gap-2 mb-4">
                    <Book className="w-5 h-5 text-accent" />
                    <h3 className="text-lg font-bold text-white">
                      Character Data (Analyzed)
                    </h3>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {/* Char A */}
                    <div className="space-y-3">
                      <h4 className="font-bold text-primary truncate border-b border-primary/20 pb-1">
                        {charA}
                      </h4>
                      <div className="text-xs space-y-2 text-white/70">
                        <div>
                          <span className="text-white/30 block mb-0.5 uppercase tracking-wider text-[10px]">
                            Tier
                          </span>
                          {result?.characterData?.charA.tier || "N/A"}
                        </div>
                        <div>
                          <span className="text-white/30 block mb-0.5 uppercase tracking-wider text-[10px]">
                            AP
                          </span>
                          {result?.characterData?.charA.attackPotency || "N/A"}
                        </div>
                        <div>
                          <span className="text-white/30 block mb-0.5 uppercase tracking-wider text-[10px]">
                            Speed
                          </span>
                          {result?.characterData?.charA.speed || "N/A"}
                        </div>
                        <div>
                          <span className="text-white/30 block mb-1 uppercase tracking-wider text-[10px]">
                            Key Abilities
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {result?.characterData?.charA.keyAbilities
                              ?.slice(0, 4)
                              .map((ab, i) => (
                                <span
                                  key={i}
                                  className="bg-white/10 px-1.5 py-0.5 rounded text-[10px] text-white/90"
                                >
                                  {ab}
                                </span>
                              ))}
                          </div>
                        </div>
                      </div>
                    </div>
                    {/* Char B */}
                    <div className="space-y-3 text-right">
                      <h4 className="font-bold text-secondary truncate border-b border-secondary/20 pb-1">
                        {charB}
                      </h4>
                      <div className="text-xs space-y-2 text-white/70">
                        <div>
                          <span className="text-white/30 block mb-0.5 uppercase tracking-wider text-[10px]">
                            Tier
                          </span>
                          {result?.characterData?.charB.tier || "N/A"}
                        </div>
                        <div>
                          <span className="text-white/30 block mb-0.5 uppercase tracking-wider text-[10px]">
                            AP
                          </span>
                          {result?.characterData?.charB.attackPotency || "N/A"}
                        </div>
                        <div>
                          <span className="text-white/30 block mb-0.5 uppercase tracking-wider text-[10px]">
                            Speed
                          </span>
                          {result?.characterData?.charB.speed || "N/A"}
                        </div>
                        <div>
                          <span className="text-white/30 block mb-1 uppercase tracking-wider text-[10px]">
                            Key Abilities
                          </span>
                          <div className="flex flex-wrap gap-1 justify-end">
                            {result?.characterData?.charB.keyAbilities
                              ?.slice(0, 4)
                              .map((ab, i) => (
                                <span
                                  key={i}
                                  className="bg-white/10 px-1.5 py-0.5 rounded text-[10px] text-white/90"
                                >
                                  {ab}
                                </span>
                              ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function StatCard({
  label,
  winner,
  icon: Icon,
}: {
  label: string;
  winner?: string;
  icon: React.ElementType;
}) {
  return (
    <Card className="glass p-4 border-white/5 bg-white/5">
      <div className="flex items-center gap-3 mb-2 opacity-50">
        <Icon className="w-4 h-4" />
        <span className="text-xs uppercase tracking-widest">{label}</span>
      </div>
      <div className="text-lg font-bold text-white truncate" title={winner}>
        {winner || "Draw"}
      </div>
    </Card>
  );
}

export default function BattlePage() {
  return (
    <Suspense
      fallback={
        <div className="text-white text-center p-20">Loading Arena...</div>
      }
    >
      <BattleView />
    </Suspense>
  );
}

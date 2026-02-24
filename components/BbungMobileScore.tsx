"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

type HistoryEntry = {
  round: number;
  scores: number[];
  special: string;
};

export default function BbungMobileScore() {
  const [players, setPlayers] = useState([
    { name: "Player1", total: 0 },
    { name: "Player2", total: 0 },
    { name: "Player3", total: 0 },
    { name: "Player4", total: 0 },
  ]);

  const [round, setRound] = useState(1);
  const [roundScores, setRoundScores] = useState([0, 0, 0, 0]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [special, setSpecial] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("bbungMobileGame");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.players) setPlayers(parsed.players);
        if (typeof parsed.round === "number") setRound(parsed.round);
        if (Array.isArray(parsed.history)) setHistory(parsed.history);
      } catch (_) {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "bbungMobileGame",
      JSON.stringify({ players, round, history })
    );
  }, [players, round, history]);

  const addRound = () => {
    const updated = players.map((p, i) => ({
      ...p,
      total: p.total + Number(roundScores[i]),
    }));

    setHistory([
      ...history,
      { round, scores: [...roundScores], special },
    ]);

    setPlayers(updated);
    setRound(round + 1);
    setRoundScores([0, 0, 0, 0]);
    setSpecial("");
  };

  const resetGame = () => {
    localStorage.removeItem("bbungMobileGame");
    location.reload();
  };

  const winner =
    round > 6
      ? [...players].sort((a, b) => a.total - b.total)[0]
      : null;

  return (
    <div className="min-h-[100dvh] bg-gray-50 px-4 pt-safe pb-safe pb-6 max-w-md mx-auto">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-xl sm:text-2xl font-bold mb-4 text-center select-none"
      >
        뻥 고스톱 점수판 ({round}/6)
      </motion.h1>

      <Card className="mb-4 rounded-2xl shadow-md">
        <CardContent className="p-4 space-y-3">
          {players.map((p, i) => (
            <div key={i} className="space-y-1">
              <Input
                value={p.name}
                placeholder={`${i + 1}번 플레이어`}
                onChange={(e) => {
                  const next = [...players];
                  next[i] = { ...next[i], name: e.target.value };
                  setPlayers(next);
                }}
              />
              <div className="flex gap-2 items-center">
                <Input
                  type="number"
                  inputMode="numeric"
                  value={roundScores[i] === 0 ? "" : roundScores[i]}
                  onChange={(e) => {
                    const next = [...roundScores];
                    next[i] = e.target.value === "" ? 0 : Number(e.target.value);
                    setRoundScores(next);
                  }}
                />
                <div className="text-sm flex items-center min-w-[4rem] shrink-0">
                  총점: {p.total}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="mb-4 rounded-2xl shadow-md">
        <CardContent className="p-3 sm:p-4 flex flex-wrap justify-center gap-2">
          <Button onClick={() => setSpecial("스트레이트")} className="min-w-[90px]">
            스트레이트
          </Button>
          <Button onClick={() => setSpecial("8부족")} className="min-w-[90px]">
            8부족
          </Button>
          <Button onClick={() => setSpecial("10부족")} className="min-w-[90px]">
            10부족
          </Button>
        </CardContent>
      </Card>

      {special && (
        <div className="text-center text-sm mb-2">특수 상황: {special}</div>
      )}

      <Button
        className="w-full mb-3 rounded-2xl min-h-[48px] text-base"
        onClick={addRound}
        disabled={round > 6}
      >
        판 점수 확정
      </Button>

      {winner && (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center text-base sm:text-lg font-semibold mb-4"
        >
          🏆 우승: {winner.name} ({winner.total}점)
        </motion.div>
      )}

      <Card className="rounded-2xl shadow-md">
        <CardContent className="p-4">
          <h2 className="font-semibold mb-2 text-sm sm:text-base">판별 기록</h2>
          <div className="space-y-2 text-sm overflow-auto max-h-[40vh] touch-pan-y">
            {history.map((h, idx) => (
              <div key={idx} className="border rounded-xl p-2">
                <div>Round {h.round}</div>
                <div>
                  {players.map((p, i) => (
                    <div key={i}>
                      {p.name}: {h.scores[i]}
                    </div>
                  ))}
                </div>
                {h.special && <div>특수: {h.special}</div>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Button
        variant="outline"
        className="w-full mt-4 rounded-2xl min-h-[48px]"
        onClick={resetGame}
      >
        게임 초기화
      </Button>
    </div>
  );
}

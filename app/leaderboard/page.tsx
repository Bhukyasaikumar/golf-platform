"use client";

import { supabase } from "@/lib/supabaseClient";
import { useEffect, useState } from "react";

export default function Leaderboard() {
  const [players, setPlayers] = useState<any[]>([]);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    const { data } = await supabase.from("scores").select("*");

    if (!data) return;

    // 🔥 GROUP BY USER
    const grouped: any = {};

    data.forEach((item) => {
      if (!grouped[item.user_id]) {
        grouped[item.user_id] = [];
      }
      grouped[item.user_id].push(item.score);
    });

    // 🔥 CALCULATE AVERAGE
    const result = Object.keys(grouped).map((user) => {
      const scores = grouped[user];
      const avg =
        scores.reduce((a: number, b: number) => a + b, 0) /
        scores.length;

      return {
        user,
        avg: avg.toFixed(2),
      };
    });

    // 🔥 SORT (LOWER SCORE = BETTER in golf)
    result.sort((a, b) => a.avg - b.avg);

    setPlayers(result);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-3xl font-bold mb-6">🏆 Leaderboard</h1>

      {players.map((p, i) => (
        <div
          key={i}
          className="bg-gray-800 p-4 mb-3 rounded flex justify-between"
        >
          <p>#{i + 1}</p>
          <p>User: {p.user}</p>
          <p>Avg Score: {p.avg}</p>
        </div>
      ))}
    </div>
  );
}
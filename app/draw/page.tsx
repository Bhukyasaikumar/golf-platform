"use client";

import { supabase } from "@/lib/supabaseClient";
import { useState } from "react";

export default function DrawPage() {
  const [winner, setWinner] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const runDraw = async () => {
    setLoading(true);

    const { data } = await supabase.from("scores").select("user_id");

    if (!data || data.length === 0) {
      alert("No players available");
      setLoading(false);
      return;
    }

    // ✅ GET UNIQUE USERS
    const uniqueUsers = [...new Set(data.map((d) => d.user_id))];

    // 🎯 PICK RANDOM WINNER
    const randomIndex = Math.floor(Math.random() * uniqueUsers.length);
    const selectedWinner = uniqueUsers[randomIndex];

    setWinner(selectedWinner);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">

      <div className="bg-gray-800 p-8 rounded-xl text-center shadow-lg">

        <h1 className="text-3xl font-bold mb-6">🎯 Monthly Draw</h1>

        <button
          onClick={runDraw}
          className="bg-green-500 hover:bg-green-600 px-6 py-3 rounded-lg mb-6"
        >
          {loading ? "Picking..." : "Run Draw"}
        </button>

        {winner && (
          <div className="mt-4">
            <p className="text-lg">🏆 Winner:</p>
            <p className="text-xl font-bold text-green-400">
              {winner}
            </p>
          </div>
        )}

      </div>

    </div>
  );
}
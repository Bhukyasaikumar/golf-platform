"use client";

import { supabase } from "@/lib/supabaseClient";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const ADMIN_EMAIL = "saikumarbhukya720@gmail.com";

export default function AdminPage() {
  const [user, setUser] = useState<any>(null);
  const [scores, setScores] = useState<any[]>([]);
  const [winner, setWinner] = useState<any>(null);

  const router = useRouter();

  useEffect(() => {
    checkAdmin();
    fetchScores();
  }, []);

  // ✅ CHECK ADMIN
  const checkAdmin = async () => {
    const { data } = await supabase.auth.getUser();

    if (!data.user || data.user.email !== ADMIN_EMAIL) {
      alert("Access denied ❌");
      router.push("/dashboard");
    } else {
      setUser(data.user);
    }
  };

  // ✅ FETCH ALL SCORES
  const fetchScores = async () => {
    const { data } = await supabase
      .from("scores")
      .select("*")
      .order("created_at", { ascending: false });

    setScores(data || []);
  };

  // 🎯 RUN DRAW
  const runDraw = () => {
    const users = [...new Set(scores.map((s) => s.user_id))];

    if (users.length === 0) {
      alert("No users");
      return;
    }

    const randomUser = users[Math.floor(Math.random() * users.length)];
    setWinner(randomUser);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">

      <h1 className="text-3xl font-bold mb-6">⚙️ Admin Panel</h1>

      {/* DRAW */}
      <div className="bg-gray-800 p-6 rounded-xl mb-8">
        <h2 className="text-xl mb-4">Run Draw 🎯</h2>

        <button
          onClick={runDraw}
          className="bg-green-500 px-4 py-2 rounded"
        >
          Pick Winner
        </button>

        {winner && (
          <p className="mt-4 text-green-400">
            Winner: {winner}
          </p>
        )}
      </div>

      {/* SCORES */}
      <div>
        <h2 className="text-xl mb-4">All Scores 📊</h2>

        {scores.map((s, i) => (
          <div
            key={i}
            className="bg-gray-800 p-4 mb-2 rounded flex justify-between"
          >
            <p>{s.course}</p>
            <p>{s.score}</p>
            <p className="text-gray-400 text-sm">
              {s.user_id}
            </p>
          </div>
        ))}
      </div>

    </div>
  );
}
"use client";

import { supabase } from "@/lib/supabaseClient";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [course, setCourse] = useState("");
  const [score, setScore] = useState("");
  const [scores, setScores] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  useEffect(() => {
    getUser();
    fetchScores();
  }, []);

  // ✅ GET USER
  const getUser = async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      router.push("/login");
    } else {
      setUser(data.user);
    }
  };

  // ✅ LOGOUT
  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  // ✅ ADD SCORE (LIMIT 5)
  const addScore = async () => {
    if (!course || !score) {
      alert("Fill all fields");
      return;
    }

    setLoading(true);

    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;

    // Get existing scores
    const { data: existingScores } = await supabase
      .from("scores")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    // Delete oldest if 5 reached
    if (existingScores && existingScores.length >= 5) {
      await supabase
        .from("scores")
        .delete()
        .eq("id", existingScores[0].id);
    }

    // Insert new score
    const { error } = await supabase.from("scores").insert([
      {
        user_id: userId,
        course,
        score: Number(score),
      },
    ]);

    setLoading(false);

    if (error) {
      alert(error.message);
    } else {
      setCourse("");
      setScore("");
      fetchScores();
    }
  };

  // ✅ FETCH USER SCORES
  const fetchScores = async () => {
    const { data: userData } = await supabase.auth.getUser();

    const { data } = await supabase
      .from("scores")
      .select("*")
      .eq("user_id", userData.user?.id)
      .order("created_at", { ascending: false });

    setScores(data || []);
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-900 to-black text-white">

      {/* Sidebar */}
      <div className="w-64 bg-gray-950 border-r border-gray-800 p-6 flex flex-col justify-between">
        <div>
          <h1 className="text-2xl font-bold mb-10 text-blue-400">
            ⛳ Golf Pro
          </h1>

          <nav className="space-y-4">

            <p
              onClick={() => router.push("/dashboard")}
              className="hover:text-blue-400 cursor-pointer"
            >
              Dashboard
            </p>

            <p
              onClick={() => router.push("/leaderboard")}
              className="hover:text-blue-400 cursor-pointer"
            >
              Leaderboard
            </p>

            <p
              onClick={() => router.push("/draw")}
              className="hover:text-blue-400 cursor-pointer"
            >
              Draw Winner 🎯
            </p>

            <p className="hover:text-blue-400 cursor-pointer">
              Settings
            </p>
            <p
  onClick={() => router.push("/admin")}
  className="hover:text-yellow-400 cursor-pointer"
>
  Admin Panel ⚙️
</p>

          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 p-2 rounded-lg transition"
        >
          Logout
        </button>
      </div>

      {/* Main */}
      <div className="flex-1 p-8">

        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <h2 className="text-3xl font-bold">Dashboard</h2>
          <p className="text-gray-400 text-sm">{user?.email}</p>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-10">

          <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
            <h3 className="text-gray-400">Subscription</h3>
            <p className="text-green-400 text-2xl mt-2 font-bold">Active</p>
          </div>

          <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
            <h3 className="text-gray-400">Total Winnings</h3>
            <p className="text-2xl mt-2 font-bold">₹0</p>
          </div>

          <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
            <h3 className="text-gray-400">Games Played</h3>
            <p className="text-2xl mt-2 font-bold">{scores.length}</p>
          </div>

        </div>

        {/* Add Score */}
        <div className="bg-gray-800 p-6 rounded-xl shadow-lg mb-10">
          <h2 className="text-xl mb-4 font-semibold">Add Score ⛳</h2>

          <input
            type="text"
            placeholder="Course Name"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            className="w-full p-3 mb-3 rounded bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <input
            type="number"
            placeholder="Score"
            value={score}
            onChange={(e) => setScore(e.target.value)}
            className="w-full p-3 mb-3 rounded bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            onClick={addScore}
            disabled={loading}
            className="bg-blue-500 hover:bg-blue-600 px-5 py-2 rounded-lg transition"
          >
            {loading ? "Adding..." : "Submit Score"}
          </button>
        </div>

        {/* Score List */}
        <div>
          <h2 className="text-xl mb-4 font-semibold">Your Scores 📊</h2>

          {scores.length === 0 ? (
            <p className="text-gray-400">No scores yet</p>
          ) : (
            scores.map((s, i) => (
              <div
                key={i}
                className="bg-gray-800 p-4 mb-3 rounded-xl flex justify-between items-center hover:bg-gray-700 transition"
              >
                <div>
                  <p className="font-semibold">{s.course}</p>
                  <p className="text-gray-400 text-sm">
                    {new Date(s.created_at).toLocaleDateString()}
                  </p>
                </div>

                <p className="text-xl font-bold text-blue-400">
                  {s.score}
                </p>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}
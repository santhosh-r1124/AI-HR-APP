import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Users, 
  Briefcase, 
  LineChart, 
  FileText, 
  Search, 
  Bell, 
  MessageSquare, 
  UserCircle,
  TrendingUp,
  ChevronRight,
  Filter,
  CheckCircle2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function App() {
  const [matches, setMatches] = useState<any[]>([]);
  const [stats, setStats] = useState({ total_resumes: 0, total_jds: 0, top_match_score: 0 });
  const [loading, setLoading] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const statsRes = await axios.get("/api/dashboard-stats");
      setStats(statsRes.data);
      const matchesRes = await axios.get("/api/matches");
      setMatches(matchesRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const processFiles = async () => {
    setLoading(true);
    try {
      await axios.post("/api/process-all");
      await fetchData();
    } catch (error) {
      alert("Error processing files. Make sure backend is running and data exists.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f2ef] flex flex-col font-sans text-slate-900">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-14">
          <div className="flex items-center gap-2">
            <div className="bg-black text-white p-1 rounded font-bold text-xl px-2">HL</div>
            <div className="relative ml-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 size-4" />
              <input 
                type="text" 
                placeholder="Search candidates..." 
                className="bg-slate-100 pl-10 pr-4 py-1.5 rounded text-sm w-64 focus:outline-none focus:ring-1 focus:ring-slate-300"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-6 text-slate-500">
            <div className="flex flex-col items-center cursor-pointer hover:text-black transition-colors">
              <Users size={20} />
              <span className="text-[10px] mt-1">Candidates</span>
            </div>
            <div className="flex flex-col items-center cursor-pointer hover:text-black transition-colors">
              <Briefcase size={20} />
              <span className="text-[10px] mt-1">Jobs</span>
            </div>
            <div className="flex flex-col items-center cursor-pointer hover:text-black transition-colors">
              <MessageSquare size={20} />
              <span className="text-[10px] mt-1">Messaging</span>
            </div>
            <div className="flex flex-col items-center cursor-pointer hover:text-black transition-colors border-l pl-6">
              <UserCircle size={24} className="text-slate-400" />
              <span className="text-[10px] mt-1">Account</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto w-full px-4 py-6 grid grid-cols-12 gap-6">
        
        {/* Left Sidebar - Profile & Stats */}
        <div className="col-span-3 space-y-4">
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
            <div className="h-14 bg-slate-800"></div>
            <div className="px-4 pb-4 -mt-7 flex flex-col items-center">
              <div className="size-16 bg-white rounded-full border-2 border-white overflow-hidden shadow-sm">
                <div className="w-full h-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold text-xl">
                  SR
                </div>
              </div>
              <h2 className="mt-4 font-bold text-center text-slate-900">Santhosh Rajinikanth</h2>
              <p className="text-xs text-slate-500 text-center px-2 mt-1 italic">
                Strategic Talent Acquisition Specialist
              </p>
            </div>
            <div className="border-t border-slate-100 px-4 py-3 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 font-medium">Profile Viewers</span>
                <span className="text-slate-900 font-bold">42</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 font-medium">Job Posts</span>
                <span className="text-slate-900 font-bold">12</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
              <LineChart size={16} /> Dashboard Stats
            </h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="size-10 bg-slate-100 rounded flex items-center justify-center">
                  <FileText className="text-slate-600" size={18} />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Resumes</p>
                  <p className="text-xl font-bold">{stats.total_resumes}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="size-10 bg-slate-100 rounded flex items-center justify-center">
                  <TrendingUp className="text-slate-600" size={18} />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Max Score</p>
                  <p className="text-xl font-bold">{stats.top_match_score}%</p>
                </div>
              </div>
              <button 
                onClick={processFiles}
                disabled={loading}
                className="w-full py-2 bg-black text-white rounded text-sm font-bold hover:bg-slate-800 transition-colors mt-2 disabled:bg-slate-400"
              >
                {loading ? "Processing..." : "Sync & Scan Data"}
              </button>
            </div>
          </div>
        </div>

        {/* Center Feed - Matches */}
        <div className="col-span-6 space-y-4">
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">Top Talent Recommendations</h2>
              <div className="flex items-center gap-2 text-slate-500 text-xs">
                <Filter size={14} /> <span>Sort by Score</span>
              </div>
            </div>

            <div className="space-y-4">
              {matches.length === 0 && !loading && (
                <div className="py-12 text-center text-slate-400 flex flex-col items-center gap-2">
                  <Search size={48} className="opacity-20" />
                  <p>No candidates processed yet.</p>
                  <p className="text-xs">Click "Sync & Scan Data" to start.</p>
                </div>
              )}

              {matches.map((match, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  onClick={() => setSelectedCandidate(match)}
                  className={`p-4 rounded border transition-all cursor-pointer ${
                    selectedCandidate?.filename === match.filename 
                    ? "bg-slate-50 border-black ring-1 ring-black" 
                    : "bg-white border-slate-200 hover:border-slate-400 shadow-sm hover:shadow"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex gap-3">
                      <div className="size-12 bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-500">
                        {match.candidate_name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">{match.candidate_name}</h4>
                        <p className="text-xs text-slate-500 truncate max-w-[250px]">
                          {match.summary || "No summary available"}
                        </p>
                        <div className="flex gap-2 mt-2">
                          {match.scores.top_matching_skills.slice(0, 3).map((s: string, i: number) => (
                            <span key={i} className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full border border-slate-200 font-medium">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-black text-slate-900">{match.scores.overall_score}%</div>
                      <p className="text-[9px] uppercase tracking-tighter font-black text-slate-400">Match Accuracy</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar - Strategy & Details */}
        <div className="col-span-3 space-y-4">
          <AnimatePresence mode="wait">
            {selectedCandidate ? (
              <motion.div 
                key={selectedCandidate.filename}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-white rounded-lg border border-slate-200 overflow-hidden sticky top-20"
              >
                <div className="p-4 bg-slate-900 text-white flex justify-between items-center">
                  <h3 className="text-sm font-bold tracking-tight">Strategy Intelligence</h3>
                  <div className="size-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
                </div>
                <div className="p-4 space-y-4 overflow-y-auto max-h-[70vh]">
                  <div>
                    <h4 className="text-[10px] uppercase text-slate-400 font-bold mb-2">Agentic Reasoning</h4>
                    <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded italic border-l-2 border-slate-300">
                      "I matched this candidate based on high semantic similarity in **Core Engineering** principles and their recent work with **React/Typescript** which aligns with our current JD stack."
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-3 border border-slate-100 rounded bg-slate-50">
                      <p className="text-[9px] font-bold text-slate-400">SKILLS</p>
                      <p className="text-sm font-bold">{selectedCandidate.scores.skill_match}%</p>
                    </div>
                    <div className="p-3 border border-slate-100 rounded bg-slate-50">
                      <p className="text-[9px] font-bold text-slate-400">ROLE FIT</p>
                      <p className="text-sm font-bold">{selectedCandidate.scores.role_match}%</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-[10px] uppercase text-slate-400 font-bold mb-2">Core Competencies</h4>
                    <div className="space-y-1.5">
                      {selectedCandidate.scores.top_matching_skills.map((s: string, i: number) => (
                        <div key={i} className="flex items-center gap-2 text-[11px] text-slate-700">
                          <CheckCircle2 size={12} className="text-slate-400" />
                          <span>{s}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button className="w-full py-2 border-2 border-black text-black font-bold text-xs rounded hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                    Download Full Strategy <ChevronRight size={14} />
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="bg-white rounded-lg border border-slate-200 border-dashed p-12 text-center text-slate-400 text-xs flex flex-col items-center gap-4">
                <TrendingUp size={32} className="opacity-20" />
                <p>Select a candidate to view autonomous intelligence report.</p>
              </div>
            )}
          </AnimatePresence>
        </div>

      </main>
    </div>
  );
}

export default App;

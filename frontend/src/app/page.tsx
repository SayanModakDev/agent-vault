"use client";
import { useState, useEffect } from "react";

// --- 1. CONFIGURATION ---
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:5000";

// --- 2. TYPE DEFINITIONS ---
interface AnalysisResponse {
  agent_id: string;
  target: {
    name: string;
    image: string; 
    listed_price: number;
    risk_factors: string[]; // Changed from traits
    safety_score: number;   // New field
  };
  analysis: {
    liquidity_depth: number;
    holder_count: number;
    ai_valuation: number;
  };
  final_decision: "SNIPE" | "WATCH" | "REJECT"; // New terms
  reason: string;
}

interface HistoryItem {
  id: number;
  name: string;
  price: number;
  score: number;
  time: string;
}

// --- 3. AUDITOR TERMINAL LOGS ---
const AUDIT_LOGS = [
  "> INITIATING CONTRACT SCAN...",
  "> PARSING SOLIDITY BYTECODE...",
  "> CHECKING FOR HONEYPOT LOGIC...",
  "> VERIFYING LIQUIDITY LOCKS...",
  "> ANALYZING HOLDER DISTRIBUTION...",
  "> CALCULATING RUG PULL PROBABILITY...",
  "> FINALIZING SECURITY REPORT..."
];

// --- 4. COMPONENTS ---

// Wallet Button Component
const ConnectButton = ({ 
  address, 
  setAddress 
}: { 
  address: string | null, 
  setAddress: (addr: string | null) => void 
}) => {
  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnect = () => {
    if (address) {
      setAddress(null); // Disconnect
      return;
    }
    setIsConnecting(true);
    // Simulate connection delay
    setTimeout(() => {
      setAddress("0x71C...9A23");
      setIsConnecting(false);
    }, 1000);
  };

  return (
    <button 
      onClick={handleConnect}
      className={`px-4 py-2 rounded-lg font-bold text-sm transition-all border ${
        address 
          ? "bg-green-900/30 border-green-500 text-green-400 hover:bg-red-900/30 hover:border-red-500 hover:text-red-400"
          : "bg-blue-600 hover:bg-blue-500 border-transparent text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]"
      }`}
    >
      {isConnecting ? "CONNECTING..." : address ? `CONNECTED: ${address}` : "CONNECT WALLET"}
    </button>
  );
};

const TerminalLog = ({ active }: { active: boolean }) => {
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    if (!active) {
      setLogs([]);
      return;
    }
    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex < AUDIT_LOGS.length) {
        setLogs(prev => [...prev, AUDIT_LOGS[currentIndex]]);
        currentIndex++;
      } else {
        clearInterval(interval);
      }
    }, 200); 
    return () => clearInterval(interval);
  }, [active]);

  if (!active) return null;

  return (
    <div className="w-full h-64 bg-black border border-green-500/30 rounded-xl p-4 font-mono text-xs md:text-sm overflow-hidden shadow-[0_0_20px_rgba(34,197,94,0.1)]">
      {logs.map((log, i) => (
        <div key={i} className="text-green-500 mb-1 animate-in fade-in slide-in-from-left-2">
          <span className="opacity-50 mr-2">{(i * 134).toString(16).padStart(4, '0')}</span>
          {log}
        </div>
      ))}
      <div className="animate-pulse text-green-500 mt-2">_</div>
    </div>
  );
};

// --- 5. MAIN APP ---
export default function Home() {
  const [status, setStatus] = useState<string>("Initializing...");
  const [wallet, setWallet] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/hello`)
      .then((res) => res.json())
      .then((data) => setStatus(data.message))
      .catch(() => setStatus("⚠️ Backend Disconnected"));
  }, []);

  const handleAnalyze = async () => {
    if (!wallet) {
      alert("⚠️ ACCESS DENIED: Please connect wallet to access Sentinel AI.");
      return;
    }

    setLoading(true);
    setResult(null); 
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/analyze`);
      const data: AnalysisResponse = await response.json();
      
      setTimeout(() => {
        setResult(data);
        setLoading(false);

        if (data.final_decision === "SNIPE") {
          const newTx: HistoryItem = {
            id: Date.now(),
            name: data.target.name,
            price: data.target.listed_price,
            score: data.target.safety_score,
            time: new Date().toLocaleTimeString(),
          };
          setHistory((prev) => [newTx, ...prev]);
        }
      }, 2000); 

    } catch (error) {
      console.error("Analysis failed:", error);
      setStatus("⚠️ Connection Error");
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-start p-6 md:p-8 bg-black text-white font-mono selection:bg-cyan-500/30">
      
      {/* HEADER */}
      <header className="w-full max-w-6xl flex justify-between items-center mb-10 border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold flex items-center gap-3">
            <span className="text-transparent bg-clip-text bg-linear-to-r from-cyan-400 to-blue-600">
              Agent Vault
            </span>
            <span className="text-2xl">🛡️</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest">
            AI Liquidity Sniper & Contract Auditor
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 text-xs">
            <span className={`w-2 h-2 rounded-full ${status.includes("Disconnected") ? "bg-red-500 animate-pulse" : "bg-green-500"}`}></span>
            <span className="text-gray-500">{status}</span>
          </div>
          <ConnectButton address={wallet} setAddress={setWallet} />
        </div>
      </header>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN (Control & Visuals) - Spans 2 cols */}
        <div className="lg:col-span-2 space-y-6">
          
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className={`w-full py-5 text-xl font-bold rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all hover:scale-[1.01] active:scale-95 border border-cyan-500/30 ${
              loading 
                ? "bg-gray-800 text-gray-400 cursor-not-allowed" 
                : "bg-linear-to-r from-cyan-600 to-blue-700 text-white"
            }`}
          >
            {loading ? "⚡ SCANNING MEMPOOL..." : wallet ? "INITIATE SECURITY AUDIT" : "⚠️ CONNECT WALLET TO START"}
          </button>

          {loading && <TerminalLog active={loading} />}

          {!loading && result && (
            <div className={`overflow-hidden rounded-xl border-2 transition-all duration-500 animate-in zoom-in-95 ${
              result.final_decision === "SNIPE" 
                ? "border-green-500 bg-green-950/20 shadow-[0_0_40px_rgba(34,197,94,0.3)]" 
                : result.final_decision === "WATCH" 
                ? "border-yellow-500 bg-yellow-950/20 shadow-[0_0_20px_rgba(234,179,8,0.2)]"
                : "border-red-500 bg-red-950/20 shadow-[0_0_40px_rgba(239,68,68,0.3)]"
            }`}>
              
              <div className="flex flex-col md:flex-row h-full">
                {/* Image Section */}
                <div className="w-full md:w-1/3 bg-black/40 border-b md:border-b-0 md:border-r border-gray-800 flex items-center justify-center p-4 relative overflow-hidden">
                  <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={result.target.image} 
                    alt="Asset" 
                    className="w-full object-contain drop-shadow-2xl z-10"
                  />
                  <div className={`absolute top-2 right-2 px-3 py-1 rounded text-xs font-bold shadow-lg border backdrop-blur-md z-20 ${
                     result.final_decision === "SNIPE" ? "bg-green-600/90 border-green-400 text-white" : 
                     result.final_decision === "WATCH" ? "bg-yellow-600/90 border-yellow-400 text-white" :
                     "bg-red-600/90 border-red-400 text-white"
                  }`}>
                    {result.final_decision}
                  </div>
                </div>

                {/* Data Section */}
                <div className="w-full md:w-2/3 p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <h2 className="text-2xl font-bold text-white tracking-tight">{result.target.name}</h2>
                    <div className="text-right">
                       <p className="text-xs text-gray-500 uppercase">Safety Score</p>
                       <p className={`text-2xl font-bold ${result.target.safety_score > 80 ? "text-green-400" : "text-red-500"}`}>
                         {result.target.safety_score}/100
                       </p>
                    </div>
                  </div>

                  {/* Risks Tags */}
                  <div className="flex flex-wrap gap-2">
                    {result.target.risk_factors.map((risk, i) => (
                      <span key={i} className={`text-[10px] uppercase px-2 py-1 rounded border font-bold ${
                        risk.includes("✅") ? "bg-green-900/30 border-green-700 text-green-400" : "bg-red-900/30 border-red-700 text-red-400"
                      }`}>
                        {risk}
                      </span>
                    ))}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm mt-4 bg-gray-900/50 p-4 rounded-lg border border-gray-800">
                    <div>
                      <p className="text-gray-500 text-[10px] uppercase">Market Price</p>
                      <p className="text-xl font-mono text-white">{result.target.listed_price} USDC</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-[10px] uppercase">AI Fair Value</p>
                      <p className="text-xl font-mono text-cyan-400">{result.analysis.ai_valuation} USDC</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-[10px] uppercase">Liquidity</p>
                      <p className="text-lg font-mono text-gray-300">${(result.analysis.liquidity_depth / 1000).toFixed(1)}k</p>
                    </div>
                    <div>
                       <p className="text-gray-500 text-[10px] uppercase">Holders</p>
                       <p className="text-lg font-mono text-gray-300">{result.analysis.holder_count}</p>
                    </div>
                  </div>

                  <div className="pt-2">
                    <p className="text-xs font-mono text-gray-400 border-l-2 border-cyan-500 pl-3">
                      <span className="text-cyan-400 font-bold">SENTINEL_AI:</span> {result.reason}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (History Log) */}
        <div className="bg-gray-900/20 backdrop-blur-sm rounded-xl border border-gray-800 p-6 h-150 overflow-hidden flex flex-col">
          <h3 className="text-sm font-bold mb-4 flex items-center gap-2 text-gray-400 tracking-widest">
            <span className="text-cyan-500">●</span> SNIPER LOG
          </h3>
          
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
            {history.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-600 text-xs font-mono border-2 border-dashed border-gray-800 rounded-lg opacity-50">
                <p>NO SNIPES EXECUTED YET</p>
              </div>
            ) : (
              history.map((tx) => (
                <div key={tx.id} className="group flex justify-between items-center p-3 bg-green-950/10 hover:bg-green-900/20 border border-green-900/30 hover:border-green-500/50 rounded-lg transition-all animate-in fade-in slide-in-from-right-4">
                  <div>
                    <p className="font-bold text-sm text-green-400 group-hover:text-green-300 transition-colors">{tx.name}</p>
                    <p className="text-[10px] text-gray-500 font-mono">Score: {tx.score} | {tx.time}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-white text-sm">-{tx.price} USDC</p>
                    <p className="text-[9px] text-green-600 tracking-widest">SUCCESS</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </main>
  );
}
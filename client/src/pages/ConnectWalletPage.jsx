import React, { useContext, useState } from "react";
import { ArrowRight, ShieldCheck, Layers } from "lucide-react";
import { WalletContext } from "../context/WalletContext";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
function ConnectWalletPage() {
  const { handleWallet, setWalletConnect } = useContext(WalletContext);
  const [isConnecting, setIsConnecting] = useState(false);
  const navigate = useNavigate();
  const handleConnectWallet = async () => {
    try {
      setIsConnecting(true);
      setTimeout(async () => {
        const state = await handleWallet();
        const account = state.account;
        const response = await api.post("/auth/login", { account });
        if (response.status === 200) {
          navigate("/home");
          setWalletConnect(true);
        }
      }, 2000);
    } catch (err) {
      alert(err.message || err || "Connection failed!");
    } finally {
      setTimeout(() => {
        setIsConnecting(false);
      }, 2000);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[75vh] px-4 text-center">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-violet-300/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 left-1/3 w-60 h-60 bg-indigo-300/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative mb-6 rounded-2xl bg-gradient-to-b from-violet-50 to-violet-100 p-4 shadow-sm border border-violet-200/50">
        <Layers className="h-10 w-10 text-violet-600 animate-pulse" />
      </div>

      <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight mb-4">
        Welcome to{" "}
        <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
          Web3 Drive
        </span>
      </h1>

      <p className="text-base md:text-lg text-slate-500 font-medium max-w-xl mb-10 leading-relaxed">
        The ultimate secure, decentralized space for your storage. Own your
        digital assets completely, powered by distributed blockchain networks.
      </p>

      <div className="relative z-10 w-full max-w-sm">
        <button
          onClick={handleConnectWallet}
          disabled={isConnecting}
          className="group flex w-full items-center justify-center gap-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold px-8 py-4 rounded-2xl text-base shadow-lg shadow-violet-600/20 hover:from-violet-500 hover:to-indigo-500 active:scale-[0.98] transition-all cursor-pointer disabled:from-violet-400 disabled:to-indigo-400 disabled:cursor-not-allowed"
        >
          <ShieldCheck
            size={20}
            className={isConnecting ? "animate-spin" : ""}
          />
          <span>{isConnecting ? "Connecting Node..." : "Connect Wallet"}</span>
          {!isConnecting && (
            <ArrowRight
              size={18}
              className="ml-1 group-hover:translate-x-1 transition-transform"
            />
          )}
        </button>
      </div>

      <div className="mt-16 flex items-center gap-6 text-xs font-semibold text-slate-400 uppercase tracking-widest">
        <span>Store</span>
        <span className="h-1.5 w-1.5 rounded-full bg-violet-300" />
        <span>Share</span>
        <span className="h-1.5 w-1.5 rounded-full bg-violet-300" />
        <span>Own</span>
      </div>
    </div>
  );
}

export default ConnectWalletPage;

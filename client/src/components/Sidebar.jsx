import React, { useContext, useState } from "react";
import {
  House,
  Folder,
  Users,
  Send,
  Settings,
  Wallet,
  Copy,
  Check,
  LogOut,
} from "lucide-react";

import cloudUpload from "../assets/cloudUpload.png";
import { NavLink, useNavigate } from "react-router-dom";
import { WalletContext } from "../context/WalletContext";
import api from "../api/api";

function Sidebar() {
  const { state, setWalletConnect, setState } = useContext(WalletContext);
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();
  const navItems = [
    { name: "Home", icon: House, path: "/home" },
    { name: "My Files", icon: Folder, path: "/my-files" },
    { name: "Shared with Me", icon: Users, path: "/share-with-me" },
    { name: "Shared by Me", icon: Send, path: "/shared-by-me" },
    { name: "Settings", icon: Settings, path: "/settings" },
  ];
  const disconnectWallet = async () => {
    try {
      console.log("logout clicked");
      const response = await api.get("/auth/logout");

      if (response.status === 200) {
        setWalletConnect(false);
        setState({
          provider: null,
          account: null,
          UploadContract: null,
          chainID: null,
        });
        localStorage.removeItem("walletState");
        navigate("/");
      }
    } catch (err) {
      console.log(err.response);
    }
  };

  async function handleCopyAddress() {
    try {
      if (state.account) {
        await navigator.clipboard.writeText(state.account);
        setCopied(true);

        setTimeout(() => {
          setCopied(false);
        }, 2000);
      }
    } catch (err) {
      console.error("Failed to copy address: ", err);
    }
  }
  return (
    <>
      <aside className=" lg:w-72 md:w-70 sm:w-30 bg-white border rounded-xl m-1 border-violet-200  px-5 py-6">
        <div className="m-10 flex flex-col items-center ">
          <div className="p-2 text-violet-600">
            <img src={cloudUpload} alt="" className="h-20 w-20 " />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Web3 <span className="text-violet-600">Drive</span>
            </h1>
            <p className="px-3 text-xs text-slate-500">Store • Share • Own</p>
          </div>
        </div>

        {/* navigation for desktop*/}
        <nav className="flex-col gap-2 hidden md:flex lg:flex ">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={index}
                to={item.path}
                className={({ isActive }) =>
                  ` flex items-center w-full gap-5 px-4 py-3 rounded-xl text-left ${
                    isActive
                      ? "bg-violet-100 font-semibold text-violet-700"
                      : "text-slate-600 hover:bg-violet-50 hover:text-violet-700"
                  }`
                }
              >
                <Icon />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* navigation for mobile */}
        <nav className="md:hidden flex flex-col gap-2  ">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={index}
                to={item.path}
                className={({ isActive }) =>
                  ` flex items-center gap-5 p-3 rounded-xl  ${
                    isActive
                      ? "bg-violet-100 font-semibold text-violet-700"
                      : "text-slate-600 hover:bg-violet-50 hover:text-violet-700"
                  }`
                }
              >
                <Icon size={20} />
              </NavLink>
            );
          })}
        </nav>

        {/* wallet status */}
        <div className="mt-10 rounded-xl p-4 border border-violet-300 bg-violet-50/70 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            <span className="text-sm font-medium text-green-600">
              Connected
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet size={20} className="text-violet-600" />
              <span className="text-sm text-slate-700">
                {" "}
                {state.account
                  ? `${state.account.slice(0, 6)}...${state.account.slice(-4)}`
                  : "No Address"}
              </span>
            </div>

            <button
              onClick={handleCopyAddress}
              disabled={!state.account}
              className="p-1.5 rounded-lg hover:bg-violet-100/80 transition-colors text-slate-500 hover:text-violet-600 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              title={copied ? "Copied!" : "Copy Address"}
            >
              {copied ? (
                <Check size={16} className="text-green-600 animate-scale-in" />
              ) : (
                <Copy size={16} className="cursor-pointer text-slate-500" />
              )}
            </button>
          </div>
          <button
            onClick={disconnectWallet}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-violet-200 bg-white py-2 text-sm font-medium text-violet-700 hover:bg-violet-100 cursor-pointer"
          >
            <LogOut size={17} />
            Disconnect
          </button>{" "}
        </div>
      </aside>
    </>
  );
}

export default Sidebar;

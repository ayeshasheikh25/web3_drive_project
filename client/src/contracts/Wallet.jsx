import React, { useEffect, useState } from "react";
import ConnectWallet from "../utils/ConnectWallet";
import { WalletContext } from "../context/WalletContext";
import { useNavigate } from "react-router-dom";

function Wallet({ children }) {
  const [state, setState] = useState({
    provider: null,
    account: null,
    UploadContract: null,
    chainID: null,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isWalletConnect, setWalletConnect] = useState(false);
  const ONE_HOUR = 60 * 60 * 1000;
  const navigate = useNavigate();

  const disconnect = () => {
    localStorage.removeItem("walletState");
    setState({
      provider: null,
      account: null,
      UploadContract: null,
      chainID: null,
    });
    setWalletConnect(false);
  };
  const saveWalletToStorage = (walletState) => {
    const item = {
      value: walletState,
      expiry: Date.now() + ONE_HOUR,
    };
    localStorage.setItem("walletState", JSON.stringify(item));
  };

  const handleWallet = async () => {
    const { provider, account, UploadContract, chainID } =
      await ConnectWallet();
    const walletState = {
      provider,
      account,
      UploadContract,
      chainID,
    };

    setState(walletState);
    saveWalletToStorage(walletState);
    return walletState;
  };

  useEffect(() => {
    const reconnect = async () => {
      try {
        const savedData = localStorage.getItem("walletState");
        if (savedData) {
          const data = JSON.parse(savedData);
          if (Date.now() > data.expiry) {
            disconnect();
            setIsLoading(false);
            navigate("/");
            return;
          }
          const { provider, account, UploadContract, chainID } =
            await ConnectWallet();
          setState({ provider, account, UploadContract, chainID });
          setWalletConnect(true);
        }
      } catch (err) {
        disconnect();
      } finally {
        setIsLoading(false);
      }
    };
    reconnect();
  }, []);

  useEffect(() => {
    const savedData = localStorage.getItem("walletState");
    if (!savedData || !isWalletConnect) return;
    const data = JSON.parse(savedData);
    const remainingTime = data.expiry - Date.now();

    if (remainingTime <= 0) {
      disconnect();
      navigate("/");
    }

    const timer = setTimeout(() => {
      disconnect();
      navigate("/");
    }, remainingTime);
    return () => clearTimeout(timer);
  }, [isWalletConnect]);
  return (
    <div>
      <WalletContext.Provider
        value={{
          state,
          setState,
          handleWallet,
          isWalletConnect,
          setWalletConnect,
          isLoading,
        }}
      >
        {children}
      </WalletContext.Provider>
    </div>
  );
}

export default Wallet;

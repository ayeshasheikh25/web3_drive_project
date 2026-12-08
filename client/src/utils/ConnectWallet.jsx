import React from "react";
import { ethers } from "ethers";
import { contractAddress } from "../contracts/contractAddress";
import UploadAbi from "../contracts/UploadABI.json";
async function ConnectWallet() {
  try {
    if (!window.ethereum) {
      throw new Error("Meta Mask is not Installed");
    }
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    const account = accounts[0];

    const chainIdHex = await window.ethereum.request({
      method: "eth_chainId",
    });

    const chainId = parseInt(chainIdHex);
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();

    const UploadContract = new ethers.Contract(
      contractAddress,
      UploadAbi,
      signer,
    );

    return { provider, account, UploadContract, chainId };
  } catch (err) {
    throw err;
  }
}

export default ConnectWallet;

import { useContext } from "react";
import { WalletContext } from "../context/WalletContext";

export const useDriveServices = () => {
  const { state } = useContext(WalletContext);
  const contract = state.UploadContract;
  const account = state.account;
  const addImage = async (ipfsUrl) => {
    const tx = await contract.addImg(ipfsUrl);
    await tx.wait();
    console.log(tx);
  };

  const dispalayImages = async () => {
    if (!contract || !account) return [];
    const imageDataArray = await contract.display();
    return imageDataArray || [];
  };

  const deleteImg = async (idx) => {
    if (!contract || !account) return;
    const tx = await contract.removeImg(idx);
    await tx.wait();
  };

  const allowAccess = async (address, url) => {
    try {
      const tx = await contract.allowAccess(address, url);
      const reciept = await tx.wait();
      return reciept;
    } catch (err) {
      throw err;
    }
  };

  const sharedAccessList = async () => {
    try {
      if (!contract || !account) return;
      const data = await contract.sharedAccessList();
      const sharedListData = data.map((d) => {
        return {
          address: d[0],
          url: d[1],
          access: d[2],
          date: Number(d[3]) * 1000,
        };
      });
      return sharedListData;
    } catch (err) {
      throw err;
    }
  };

  const disallowAccess = async (userAddress, url) => {
    try {
      if (!contract || !account) return;
      const tx = await contract.disallowAccess(userAddress, url);
      await tx.wait();
    } catch (err) {
      throw err;
    }
  };

  const receiveFilesFromBlockchain = async () => {
    try {
      if (!contract || !account) return;
      const data = await contract.receiveFiles();
      const recieveDataList = data
        .filter((data) => data[2] === true)
        .map((data) => {
          return {
            ownerAddress: data[0],
            url: data[1],
            access: data[2],
            date: new Date(Number(data[3]) * 1000).toDateString(),
          };
        });
      return recieveDataList;
    } catch (err) {
      throw err;
    }
  };
  return {
    addImage,
    dispalayImages,
    deleteImg,
    allowAccess,
    sharedAccessList,
    disallowAccess,
    receiveFilesFromBlockchain,
  };
};

import React, { useContext, useEffect, useState } from "react";
import banner from "../assets/sharedWithMe.jpg";
import {
  Loader,
  FileText,
  FileArchive,
  Image,
  Code,
  UserIcon,
  Copy,
  Check,
  FolderOpen,
} from "lucide-react";
import { WalletContext } from "../context/WalletContext";
import { useDriveServices } from "../hook/contractServices";

import api from "../api/api";
function SharedWithMe() {
  const { state, account } = useContext(WalletContext);
  const contract = state.UploadContract;

  const [receiveFiles, setReceiveFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const { receiveFilesFromBlockchain } = useDriveServices();
  const [copiedIndex, setCopiedIndex] = useState(null);

  const getReceiveFiles = async () => {
    try {
      setLoading(true);
      const recieveFileData = await receiveFilesFromBlockchain();
      const imagesURL = [];
      for (const item of recieveFileData) {
        imagesURL.push(item.url);
      }
      const response = await api.post("/api/data", imagesURL, {
        withCredentials: true,
      });

      const finalData = response.data?.files?.map((data) => {
        const matchData = recieveFileData.find((d) => d.url === data.url);
        if (matchData) {
          return {
            name: data.name,
            size: data.size,
            mimetype: data.mimetype,
            date: matchData.date,
            ownerAddress: matchData.ownerAddress,
            url: matchData.url,
            access: matchData.access,
          };
        }
      });
      setReceiveFiles(finalData);
    } catch (err) {
      console.log(err);
      if (err?.code === "ACTION_REJECTED" || err?.code === "CALL_EXCEPTION") {
        alert("Transaction rejected in MetaMask!");
      } else {
        err?.reason ||
          err?.shortMessage ||
          err?.message ||
          "Transaction failed!";
      }
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (!contract) return;
    const handleReceiveFiles = () => {
      getReceiveFiles();
    };
    handleReceiveFiles();
  }, [contract]);

  const handleCopyAddress = async (idx, ownerAddress) => {
    setCopiedIndex(idx);
    await navigator.clipboard.writeText(ownerAddress);
    const timer = setTimeout(() => {
      setCopiedIndex(null);
    }, 1500);
    return () => {
      clearTimeout(timer);
    };
  };
  return (
    <>
      {loading ? (
        <div className="min-h-[40vh] flex justify-center items-center">
          <Loader className="text-violet-700 animate-spin" />
        </div>
      ) : (
        <div className="mx-auto w-full mt-4 max-w-5xl">
          <div className="sm:hidden md:flex lg:flex w-full h-[210px] relative bg-violet-300 rounded-2xl shadow-violet-300 shadow-lg overflow-hidden">
            <img src={banner} alt="" className="w-full h-full " />
            <div className="absolute z-10 inset-0 w-full lg:w-[90%] flex justify-center items-center flex-col">
              <div className="">
                <h1 className="text-3xl font-serif tracking-tight">
                  <span className="font-extrabold">Shared</span>
                  <span className="bg-gradient-to-r from-violet-600 via-purple-700 to-violet-950 bg-clip-text text-transparent font-extrabold">
                    With Me
                  </span>
                </h1>
              </div>
              <p className="text-xs text-gray-600/90 font-medium ">
                View and manage files that others have shared with you
              </p>
            </div>
          </div>

          <div>
            {receiveFiles.length > 0 ? (
              <div className="grid md:grid-cols-2 grid-cols-1 mt-6">
                {receiveFiles.map((data, index) => (
                  <div
                    key={index}
                    className="bg-white shadow-black/30 shadow-sm p-8 rounded-2xl m-2 "
                  >
                    {" "}
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-full bg-violet-100 flex items-center justify-center shrink-0">
                        {data.mimetype?.includes("image") ? (
                          <Image size={20} className="text-violet-700" />
                        ) : data.mimetype?.includes("zip") ||
                          data.mimetype?.includes("rar") ? (
                          <FileArchive size={20} className="text-violet-700" />
                        ) : data.mimetype?.includes("pdf") ||
                          data.mimetype?.includes("document") ||
                          data.mimetype?.includes("msword") ||
                          data.mimetype?.includes("spreadsheet") ||
                          data.mimetype?.includes("presentation") ||
                          data.mimetype?.includes("text") ? (
                          <FileText size={20} className="text-violet-700" />
                        ) : (
                          <Code size={20} className="text-violet-700" />
                        )}
                      </div>

                      <div className="flex flex-col min-w-0 flex-1">
                        <div className="max-w-[200px] sm:max-w-[280px]">
                          <h1 className="font-bold text-lg hover:text-violet-600 tracking-tight truncate">
                            <a
                              title={data.name}
                              href={data.url}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {data.name}
                            </a>
                          </h1>
                        </div>
                        <span className="text-slate-400 text-sm">
                          {data.size} MB
                        </span>
                        <span className="text-xs flex items-center gap-1 mt-1">
                          <UserIcon
                            size={16}
                            className="text-slate-500 fill-gray-500 shrink-0"
                          />
                          <span className="text-slate-500">
                            Shared By{" "}
                            <span
                              title={data.ownerAddress}
                              className="font-medium font-mono"
                            >
                              {data.ownerAddress.slice(0, 8)}...
                              {data.ownerAddress.slice(-4)}
                            </span>
                          </span>

                          {copiedIndex === index ? (
                            <Check
                              size={16}
                              className="text-slate-500 shrink-0 cursor-pointer"
                            />
                          ) : (
                            <Copy
                              onClick={() =>
                                handleCopyAddress(index, data.ownerAddress)
                              }
                              size={16}
                              className="text-slate-500 shrink-0 cursor-pointer"
                            />
                          )}
                        </span>
                      </div>
                      <div className="flex flex-col items-end justify-between gap-2 self-stretch">
                        <span className="text-xs sm:text-sm text-slate-500 font-medium">
                          {data.date}
                        </span>

                        <a
                          href={data.url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-200 text-xs font-semibold transition-colors"
                        >
                          View Details
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-8 bg-white border border-violet-100 rounded-2xl p-10 text-center max-w-md mx-auto shadow-sm">
                <div className="w-12 h-12 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center mx-auto mb-3">
                  <FolderOpen size={24} />
                </div>
                <h3 className="text-base font-bold text-slate-800">
                  No files shared with you yet
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  When other users share files with your wallet address, they
                  will appear here.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default SharedWithMe;

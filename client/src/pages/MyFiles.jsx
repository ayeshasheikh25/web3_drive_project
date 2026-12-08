import React, { useRef, useState } from "react";
import {
  Folder,
  FileText,
  Image,
  MoreVertical,
  Loader,
  Trash2,
  Share,
  CheckCircle2,
} from "lucide-react";
import { useEffect } from "react";
import { useDriveServices } from "../hook/contractServices";
import api from "../api/api";
import { useContext } from "react";
import { WalletContext } from "../context/WalletContext";
import FilesData from "../components/FilesData";
function MyFiles() {
  const [filter, setFilter] = useState("all");
  const { dispalayImages, deleteImg, allowAccess } = useDriveServices();
  const [filesData, setfilesData] = useState([]);
  const [backupData, setbackupData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeMenuIdx, setActiveMenuIdx] = useState(null);
  const [deleteStatus, setDeleteStatus] = useState({
    show: false,
    text: "",
    isSuccess: false,
  });
  const [sharedIndex, setShareIndex] = useState(null);
  const shareAddressRef = useRef("");
  const { state } = useContext(WalletContext);
  const contract = state.UploadContract;

  useEffect(() => {
    const closeAll = () => {
      setActiveMenuIdx(null);
      setShareIndex(null);
    };
    window.addEventListener("click", closeAll);
    return () => {
      window.removeEventListener("click", closeAll);
    };
  }, []);

  const fetchDataFromBlockchainAndServer = async () => {
    try {
      if (!contract) return;
      setLoading(true);
      const rawUrlsList = await dispalayImages();

      if (rawUrlsList.length > 0) {
        const response = await api.post("/api/data", rawUrlsList, {
          withCredentials: true,
        });
        setfilesData(
          response.data?.files.length !== 0 ? response.data.files : [],
        );
        setbackupData(response.data?.files);
      } else {
        setfilesData([]);
        setbackupData([]);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDataFromBlockchainAndServer();
    contract.on("URL", fetchDataFromBlockchainAndServer);

    return () => {
      contract.off("URL", fetchDataFromBlockchainAndServer);
    };
  }, [contract]);

  const filterDataFunction = (tab) => {
    setFilter(tab);
    const allData = backupData;
    if (tab === "all") {
      setfilesData(allData);
      return;
    }
    if (allData.length <= 0) return;

    const filterResult = allData.filter((file) => {
      if (!file.mimetype) return false;

      if (tab === "folders") {
        return (
          file.mimetype.includes("zip") ||
          file.mimetype.includes("rar") ||
          file.mimetype.includes("tar")
        );
      }
      if (tab === "images") {
        return file.mimetype.includes("image");
      } else {
        return (
          file.mimetype.includes("pdf") ||
          file.mimetype.includes("docs") ||
          file.mimetype.includes("document") ||
          file.mimetype.includes("text") ||
          file.mimetype.includes("json")
        );
      }
    });
    setfilesData(filterResult);
  };

  const handleMenuToggle = (e, index) => {
    e.stopPropagation();
    setActiveMenuIdx(activeMenuIdx === index ? null : index);
  };

  const handleShareToggle = (e, index) => {
    e.stopPropagation();
    setShareIndex(sharedIndex === index ? null : index);
  };

  const handleDeleteFileClick = async (e, fileURL, cid, idx) => {
    try {
      if (!fileURL || typeof idx !== "number" || !cid) return;
      setActiveMenuIdx(null);
      console.log(idx);
      setDeleteStatus({
        show: true,
        text: "Deleting from Blockchain...",
        isSuccess: false,
      });
      await deleteImg(idx);
      const response = await api.post(`/api/deleteFile/${cid}`, {
        withCredentials: true,
      });
      if (response.status === 200) {
        setDeleteStatus({
          show: true,
          text: "Deleted Successfully!",
          isSuccess: true,
        });
        fetchDataFromBlockchainAndServer();

        setTimeout(() => {
          setDeleteStatus({ show: false, text: "", isSuccess: false });
        }, 2000);
      }
    } catch (err) {
      alert(err.reason || "Something went wrong");
    }
  };

  const shareAddressToBlockchain = async (address, url) => {
    try {
      const cleanAddress = address.trim();
      if (!cleanAddress || !url) {
        alert("Enter a valid address to share");
        return;
      }
      setDeleteStatus({
        show: true,
        text: "Sharing on Blockchain...",
        isSuccess: false,
      });
      const receiptData = await allowAccess(cleanAddress, url);
      console.log(receiptData);
      setDeleteStatus({
        show: true,
        text: "Shared Successfully!",
        isSuccess: true,
      });

      if (shareAddressRef.current) {
        shareAddressRef.current.value = "";
      }
      setShareIndex(null);
      setTimeout(() => {
        setDeleteStatus({ show: false, text: "", isSuccess: false });
      }, 2000);
    } catch (err) {
      console.log(err);
      setDeleteStatus({ show: false, text: "", isSuccess: false });
      if (err?.code === "ACTION_REJECTED") {
        alert("Transaction rejected in MetaMask!");
      } else if (
        err?.data?.includes("AlreadyAllowed") ||
        err?.message?.includes("AlreadyAllowed")
      ) {
        alert("You have already shared this file with this address!");
      } else {
        alert(
          err?.reason ||
            err?.shortMessage ||
            err?.message ||
            "Transaction failed!",
        );
      }
    }
  };
  return (
    <>
      {deleteStatus.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs select-none ">
          <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-2xl flex flex-col items-center justify-center min-w-[200px] text-center animate-scale-in">
            {deleteStatus.isSuccess ? (
              <CheckCircle2 className="h-10 w-10 text-green-500 mb-3 animate-bounce-slow" />
            ) : (
              <Loader className="h-10 w-10 text-violet-600 animate-spin mb-3" />
            )}
            <p className="text-sm font-bold text-slate-800 tracking-wide">
              {deleteStatus.text}
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center min-h-[40vh]">
          <Loader className="animate-spin text-violet-600" />
        </div>
      ) : (
        <div className="space-y-6 mt-8">
          {/* Search and Category Filters Row */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 border border-violet-100 rounded-2xl shadow-sm">
            <div className="flex flex-wrap gap-2">
              {["all", "folders", "images", "docs"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => filterDataFunction(tab)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                    filter === tab
                      ? "bg-violet-600 text-white shadow-md shadow-violet-600/10"
                      : "bg-slate-50 text-slate-600 hover:bg-violet-50"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Files Grid View Layout */}
          <FilesData
            filesData={filesData}
            handleMenuToggle={handleMenuToggle}
            activeMenuIdx={activeMenuIdx}
            handleDeleteFileClick={handleDeleteFileClick}
            MoreVertical={MoreVertical}
            Image={Image}
            Folder={Folder}
            FileText={FileText}
            Trash2={Trash2}
            Share={Share}
            handleShareToggle={handleShareToggle}
            sharedIndex={sharedIndex}
            shareAddressRef={shareAddressRef}
            shareAddressToBlockchain={shareAddressToBlockchain}
          />
        </div>
      )}
    </>
  );
}

export default MyFiles;

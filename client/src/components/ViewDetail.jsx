import React, { useContext, useEffect, useState } from "react";
import { NavLink, useParams } from "react-router-dom";
import {
  ArrowBigLeftIcon,
  User2,
  Copy,
  Check,
  File,
  Circle,
  Loader,
  FileText,
  FileArchive,
  Image,
  Calendar,
  Ban,
  FileCode,
} from "lucide-react";
import { useDriveServices } from "../hook/contractServices";
import { WalletContext } from "../context/WalletContext";
import api from "../api/api";
function ViewDetail() {
  const { sharedAccessList, disallowAccess, allowAccess } = useDriveServices();
  const { state } = useContext(WalletContext);
  const contract = state.UploadContract;
  const [loading, setLoading] = useState(false);
  const { address } = useParams();
  const [isCopied, setCopied] = useState(false);
  const [filter, setFilter] = useState("all files");
  const [fileLists, setFileLists] = useState([]);
  const [allLists, setAllLists] = useState([]);
  const [RevokeAndGrant, setRevokeAndGrant] = useState({
    show: false,
    text: "",
    textAfter: "",
    isSuccess: false,
  });

  const handleCopyAddress = async (address) => {
    if (!address) {
      alert("SomeThing went wrong");
      return;
    }
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const items = [
    {
      text: "all files",
      icon: <File size={15} />,
    },
    {
      text: "active",
      icon: <Circle size={8} className="text-green-500 fill-green-500" />,
    },
    {
      text: "revoked",
      icon: <Circle size={8} className="text-red-500 fill-red-500" />,
    },
  ];

  const getSharedFile = async () => {
    try {
      setLoading(true);
      const sharedLists = await sharedAccessList();
      const imgURLS = [];
      console.log(sharedLists);
      for (const data of sharedLists) {
        if (data.address === address) {
          imgURLS.push(data.url);
        }
      }
      if (imgURLS.length === 0) {
        setFileLists([]);
        return;
      }
      const response = await api.post("/api/data", imgURLS, {
        withCredentials: true,
      });

      const filterData = response.data?.files.map((data) => {
        const matchUrl = sharedLists.find(
          (d) =>
            d.url === data.url &&
            d.address.toLowerCase() === address.toLowerCase(),
        );
        if (matchUrl) {
          return {
            cid: data.cid,
            name: data.name,
            size: data.size,
            url: matchUrl.url,
            mimetype: data.mimetype,
            createdAt: new Date(matchUrl.date).toDateString(),
            access: matchUrl.access,
          };
        }
      });

      if (response.status === 200) {
        setFileLists(filterData);
        setAllLists(filterData);
      }
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };
  console.log(fileLists);

  useEffect(() => {
    if (!contract) return;

    getSharedFile();

    const handleAccessChange = () => {
      getSharedFile();
    };

    contract.on("accessListEvent", handleAccessChange);
    contract.on("revokeAccessList", handleAccessChange);

    return () => {
      contract.off("accessListEvent", handleAccessChange);
      contract.off("revokeAccessList", handleAccessChange);
    };
  }, [contract]);

  const revokedAccess = async (userAddress, url) => {
    try {
      if (!userAddress && !url) {
        alert("Something went wrong");
        return;
      }
      console.log("Revoke Function");
      setRevokeAndGrant({
        show: true,
        text: "Revoking...",
        textAfter: "",
        isSuccess: false,
      });
      await disallowAccess(userAddress, url);
      setRevokeAndGrant({
        show: true,
        text: "",
        textAfter: "Revoked",
        isSuccess: true,
      });

      setTimeout(() => {
        setRevokeAndGrant({
          show: false,
          text: "",
          textAfter: "",
          isSuccess: false,
        });
      }, 1500);
      getSharedFile();
    } catch (err) {
      console.log(err);
      setRevokeAndGrant({
        show: false,
        text: "",
        textAfter: "",
        isSuccess: false,
      });
      if (err?.code === "ACTION_REJECTED" || err?.code === "CALL_EXCEPTION") {
        alert("Transaction rejected in MetaMask!");
      } else if (err?.data === "0xea8e4eb5") {
        alert("Already Revoked Access");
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

  const grantAccess = async (userAddress, url) => {
    try {
      if (!userAddress && !url) {
        alert("Something went wrong");
        return;
      }
      console.log("Grant Function");
      setRevokeAndGrant({
        show: true,
        text: "Granting Access...",
        textAfter: "",
        isSuccess: false,
      });
      await allowAccess(userAddress, url);

      setRevokeAndGrant({
        show: true,
        text: "",
        textAfter: "Granted",
        isSuccess: true,
      });

      setTimeout(() => {
        setRevokeAndGrant({
          show: false,
          text: "",
          textAfter: "",
          isSuccess: false,
        });
      }, 1500);
      getSharedFile();
    } catch (err) {
      setRevokeAndGrant({
        show: false,
        text: "",
        textAfter: "",
        isSuccess: false,
      });
      if (err?.code === "ACTION_REJECTED" || err?.code === "CALL_EXCEPTION") {
        alert("Transaction rejected in MetaMask!");
      } else if (err?.data === "0xea8e4eb5") {
        alert("Already Revoked Access");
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

  const handleFilter = (tabText) => {
    setFilter(tabText);
    const allData = allLists;
    if (tabText === "all files") {
      setFileLists(allData);
    } else if (tabText === "active") {
      const activeData = allData.filter((data) => data.access);
      setFileLists(activeData);
    } else {
      const revokeData = allData.filter((data) => !data.access);
      setFileLists(revokeData);
    }
  };

  return (
    <>
      {RevokeAndGrant.show && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-800/50 backdrop-blur-sm  select-none">
          <div className="bg-white border border-slate-100 p-8 rounded-2xl shadow-2xl flex justify-center items-center gap-1.5 ">
            {RevokeAndGrant.text === "Revoking..." && (
              <Ban size={20} className="text-red-800 " />
            )}
            {!RevokeAndGrant.isSuccess ? (
              <span
                className={`text-lg font-semibold animate-typing ${RevokeAndGrant.text === "Revoking..." ? "text-red-800" : "text-violet-800"}`}
              >
                {RevokeAndGrant.text}
              </span>
            ) : (
              <span
                className={`text-lg font-semibold ${RevokeAndGrant.textAfter === "Revoked" ? "text-red-800" : "text-violet-800"}`}
              >
                {RevokeAndGrant.textAfter}
              </span>
            )}
          </div>
        </div>
      )}
      {loading ? (
        <div className="flex justify-center items-center min-h-[60vh]">
          <Loader className="text-violet-600 animate-spin" />
        </div>
      ) : (
        <div>
          {/* backward link */}
          <div className="p-2 m-2 flex">
            <NavLink
              to="/shared-by-me"
              className="bg-violet-100 text-violet-800 px-3 py-2 rounded-4xl flex gap-2 justify-center items-center border-violet-700 border-2 font-serif"
            >
              {" "}
              <ArrowBigLeftIcon size={15} className="fill-violet-800" />{" "}
              <span>Back to Shared by Me</span>
            </NavLink>
          </div>

          {/* banner */}
          <div className="bg-linear-to-r from-indigo-500 via-violet-600 to-purple-700 p-4 rounded-2xl mx-auto w-full max-w-5xl flex justify-between">
            <div className="flex items-center gap-3.5">
              <User2
                size={55}
                className="text-violet-600 bg-violet-100 p-3 rounded-full"
              />
              <div className="flex flex-col">
                <span
                  onClick={() => handleCopyAddress(address)}
                  title={isCopied ? "Copied" : "Copy Address"}
                  className="text-white text-2xl font-sans font-semibold flex justify-center items-center gap-1.5"
                >
                  {address.slice(0, 6)}...{address.slice(-4)}
                  {isCopied ? (
                    <Check size={16} className="text-white" />
                  ) : (
                    <Copy
                      size={20}
                      className="hover:text-gray-200 cursor-pointer"
                    />
                  )}
                </span>
                <span className="text-sm text-white font-sans">
                  Recipient Wallet
                </span>
              </div>
            </div>

            <div className="flex gap-5 justify-center items-center">
              {/* Total Shared File*/}
              <div className="bg-gray-50 p-2 flex flex-col justify-center items-center rounded-2xl ">
                <span className="text-2xl font-semibold text-gray-600">3</span>
                <span className="text-sm text-gray-500 font-medium">
                  Total Shared
                </span>
              </div>

              {/* Total Active Files */}
              <div className="bg-green-100 py-2 px-6 flex flex-col justify-center items-center rounded-2xl ">
                <span className="text-2xl font-semibold text-green-600">2</span>
                <span className="text-sm text-green-500 font-medium">
                  Active
                </span>
              </div>

              {/* Total Revoked Files */}
              <div className="bg-red-100 py-2 px-6 flex flex-col justify-center items-center rounded-2xl ">
                <span className="text-2xl font-semibold text-red-600">1</span>
                <span className="text-sm text-red-800 font-medium">
                  Revoked
                </span>
              </div>
            </div>
          </div>

          {/* Filter Files */}
          <div className="flex mt-6 w-full max-w-5xl mx-auto flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ">
            <div className="flex flex-wrap gap-2">
              {items.map((tab) => (
                <button
                  key={tab.text}
                  onClick={() => handleFilter(tab.text)}
                  className={`px-4 py-2 flex items-center gap-1.5 transition-all cursor-pointer capitalize text-xs sm:text-sm font-bold rounded-2xl ${
                    filter === tab.text?.toLowerCase()
                      ? "bg-violet-600 text-white shadow-sm shadow-violet-500/30"
                      : "bg-slate-50 text-slate-700 hover:bg-violet-50 hover:text-violet-700 border border-slate-200"
                  }`}
                >
                  <span>{tab.icon}</span> {tab.text}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8">
            {fileLists.map((data, index) => (
              // data name
              <div
                key={index}
                className="w-full max-w-5xl mx-auto bg-white p-4 border border-violet-100 rounded-2xl shadow-md shadow-black/5 flex justify-between"
              >
                <div className="flex gap-1.5">
                  <div className="p-2 rounded-full bg-violet-200 inline-flex items-center justify-center shrink-0">
                    {data.mimetype.includes("image") ? (
                      <Image className="text-violet-700" />
                    ) : data.mimetype.includes("zip") ||
                      data.mimetype.includes("rar") ? (
                      <FileArchive className="text-violet-700" />
                    ) : (
                      data.mimetype?.includes("pdf") ||
                      data.mimetype?.includes("document") ||
                      data.mimetype?.includes("msword") ||
                      data.mimetype?.includes("spreadsheet") ||
                      data.mimetype?.includes("presentation") ||
                      data.mimetype?.includes("text") ?
                      (<FileText className="text-violet-700" />)
                      :
                      (<FileCode className="text-violet-700"/>)
                    )}
                  </div>
                  <div className="flex flex-col ">
                    <span
                      title={data.name}
                      className=" font-bold text-slate-800 hover:text-violet-600 cursor-pointer "
                    >
                      <a href={data.url} target="blank">
                        {data.name.length <= 15
                          ? data.name
                          : `${data.name.slice(0, 8)}...${data.name.slice(-4)}`}
                      </a>
                    </span>
                    <span className="text-sm text-slate-500 font-medium">
                      {data.size} MB
                    </span>
                  </div>
                </div>

                <div className="h-10 w-[1px] bg-slate-200 hidden sm:block"></div>
                <div className="flex  gap-1.5 ">
                  <Calendar className="text-slate-500 mt-1" />
                  <div className="flex flex-col">
                    <span className="text-md text-slate-400 font-medium">
                      Shared on
                    </span>
                    <span className="text-xs text-slate-500 font-sans">
                      {data.createdAt}
                    </span>
                  </div>
                </div>

                <div className="h-10 w-[1px] bg-slate-200 hidden sm:block"></div>
                <div className="flex gap-6">
                  <div
                    className={`flex justify-center items-center gap-1.5 px-4 py-2 rounded-3xl ${data.access ? "bg-green-100" : "bg-red-100"}`}
                  >
                    <Circle
                      size={10}
                      className={
                        data.access
                          ? "text-green-500 fill-green-400"
                          : "text-red-500 fill-red-500"
                      }
                    />
                    <span
                      className={`text-sm ${data.access ? "text-green-500" : "text-red-800"}`}
                    >
                      {data.access ? "Active" : "Revoked"}
                    </span>
                  </div>

                  <div
                    className={`rounded-3xl px-4 py-2 flex justify-center items-center text-center text-sm cursor-pointer ${data.access ? "bg-red-100 text-red-800 border-red-800 border-1 hover:bg-red-200" : "bg-violet-600 text-white border-violet-800 border-1 hover:bg-violet-500"}`}
                  >
                    <button
                      onClick={
                        data.access
                          ? () => revokedAccess(address, data.url)
                          : () => grantAccess(address, data.url)
                      }
                      className="cursor-pointer"
                    >
                      {" "}
                      {data.access ? "Revoke Access" : "Grant Access"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

export default ViewDetail;

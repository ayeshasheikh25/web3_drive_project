import React, { useContext, useEffect, useState } from "react";
import banner from "../assets/sharedByMe.jpg";
import {
  UsersRound,
  Circle,
  User,
  File,
  Copy,
  Check,
  Calendar,
  Info,
  Loader,
} from "lucide-react";
import { WalletContext } from "../context/WalletContext";
import { useDriveServices } from "../hook/contractServices";

function SharedByMe() {
  const { sharedAccessList } = useDriveServices();
  const { state } = useContext(WalletContext);
  const [filter, setFilter] = useState("all recipients");
  const [option, setOption] = useState("latest");
  const [copied, setCopied] = useState({});
  const [sharedListData, setSharedListData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [backupData, setBackupData] = useState([]);

  const contract = state.UploadContract;
  const getSharedList = async () => {
    try {
      setLoading(true);
      const data = await sharedAccessList();
      const grouped = {};

      data.forEach((d) => {
        if (grouped[d.address]) {
          if (grouped[d.address].access === true) {
            grouped[d.address].sharedFileLength += 1;
            grouped[d.address].access = d.access;
            if (d.date > grouped[d.address].date) {
              grouped[d.address].date = d.date;
            }
          } else {
            grouped[d.address].sharedFileLength += 1;
            if (d.date > grouped[d.address].date) {
              grouped[d.address].date = d.date;
            }
          }
        } else {
          grouped[d.address] = {
            address: d.address,
            sharedFileLength: 1,
            access: d.access,
            date: d.date,
          };
        }
      });
      const uniqueList = Object.values(grouped);
      setSharedListData(uniqueList);
      setBackupData(uniqueList);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getSharedList();
    contract.on("accessListEvent", getSharedList);
    return () => {
      contract.off("accessListEvent", getSharedList);
    };
  }, [contract]);
  const items = [
    {
      text: "all recipients",
      icon: <UsersRound size={15} />,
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

  const handleCopyAddress = async (index, address) => {
    try {
      if (address) {
        await navigator.clipboard.writeText(address);
        setCopied((prev) => ({ ...prev, [index]: true }));

        setTimeout(() => {
          setCopied((prev) => ({ ...prev, [index]: false }));
        }, 1500);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const filterDataFunction = (data) => {
    console.log(data);
    setFilter(data);
    if (!backupData.length === 0) return;
    const allData = backupData;
    if (data === "all recipients") {
      setSharedListData(allData);
    } else if (data === "active") {
      const activeData = allData.filter((d) => d.access === true);
      setSharedListData(activeData);
    } else {
      const revokedData = allData.filter((d) => !d.access);
      setSharedListData(revokedData);
    }
  };

  return (
    <>
      {loading ? (
        <div className="flex justify-center items-center min-h-[40vh]">
          <Loader className="animate-spin text-violet-600" />
        </div>
      ) : (
        <div className="px-4 pb-10">
          {/* Image banner */}
          <div className="sm:hidden md:flex lg:flex mt-4 h-[210px] relative overflow-hidden w-full max-w-5xl mx-auto rounded-2xl bg-violet-600 shadow-xl shadow-violet-500/30">
            {" "}
            <img
              src={banner}
              alt=""
              srcset=""
              className="w-full h-full object-cover  pointer-events-none"
            />
            <div className="absolute inset-0 z-10 ">
              <div className="absolute px-50 py-20 ">
                <h1 className="text-3xl font-serif tracking-tight">
                  <span className="font-extrabold">Shared</span>
                  <span className="bg-gradient-to-r from-violet-600 via-purple-700 to-violet-950 bg-clip-text text-transparent font-semibold">
                    By Me
                  </span>
                </h1>
                <p className="text-sm text-gray-600/90 font-medium mb-6 max-w-sm p-2 md:ml-2 sm:ml-0 sm:p-0">
                  Files you have shared with others
                </p>
              </div>
            </div>
          </div>

          {/* Share Section Nav */}
          <div className="flex mt-5 w-full max-w-5xl mx-auto flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 border border-violet-100 rounded-2xl shadow-md shadow-black/5">
            <div className="flex flex-wrap gap-2">
              {items.map((tab) => (
                <button
                  onClick={() => filterDataFunction(tab.text)}
                  key={tab.text}
                  className={`px-4 py-2 flex items-center gap-1.5 transition-all cursor-pointer capitalize text-xs sm:text-sm font-bold rounded-xl ${
                    filter === tab.text?.toLowerCase()
                      ? "bg-violet-600 text-white shadow-sm shadow-violet-500/30"
                      : "bg-slate-50 text-slate-700 hover:bg-violet-50 hover:text-violet-700 border border-slate-200"
                  }`}
                >
                  <span>{tab.icon}</span> {tab.text}
                </button>
              ))}
            </div>
            <div className="bg-slate-100 px-3.5 py-2 rounded-xl font-medium text-xs sm:text-sm text-slate-600 border border-slate-200 cursor-pointer">
              <label htmlFor="sortType" className="text-slate-500 mr-1.5">
                Sort by:
              </label>
              <select
                value={option}
                onChange={(e) => setOption(e.target.value)}
                className="outline-none bg-transparent font-bold text-slate-700 cursor-pointer"
                name="sortType"
                id="sortType"
              >
                <option value="latest">Latest</option>
                <option value="oldest">Oldest</option>
              </select>
            </div>
          </div>

          {/* Recipients List */}
          {sharedListData.length > 0 ? (
            <div className="mt-5 mx-auto w-full max-w-5xl">
              <div className="">
                {(option === "oldest"
                  ? sharedListData
                      .map((data, index) => ({ data, index }))
                      .reverse()
                  : sharedListData.map((data, index) => ({ data, index }))
                ).map(({ data, index }) => (
                  <div
                    key={index}
                    className="bg-white p-4 sm:px-6 border border-violet-100 transition-all rounded-2xl shadow-md shadow-black/15 flex flex-wrap justify-between items-center gap-4"
                  >
                    {/* User Address */}
                    <div className="flex items-center gap-3.5 min-w-[230px]">
                      <div className="bg-violet-100 p-3 rounded-full shrink-0">
                        <User
                          className="text-violet-600 fill-violet-600"
                          size={22}
                        />
                      </div>
                      <div className="flex flex-col">
                        <span
                          onClick={() => handleCopyAddress(index, data.address)}
                          className="font-bold text-sm sm:text-base text-gray-800 font-mono flex items-center gap-2 cursor-pointer hover:text-violet-600 transition-colors"
                          title={copied[index] ? "Copied!" : "Copy Address"}
                        >
                          {data.address.slice(0, 6)}...
                          {data.address.slice(-4)}
                          {copied[index] ? (
                            <Check size={15} className="text-green-600" />
                          ) : (
                            <Copy
                              size={15}
                              className="text-gray-400 hover:text-violet-600 transition-colors"
                            />
                          )}
                        </span>
                        <span className="text-xs text-gray-500 font-semibold flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span>
                            Access {data.access ? "granted" : "revoked"}
                          </span>
                          {data.access ? (
                            <span className="flex items-center gap-1 text-green-600 font-medium">
                              <Circle
                                size={7}
                                className="text-green-500 fill-green-500"
                              />
                              Can view your files
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-red-500 font-medium md:pl-3 sm:pl-0">
                              <Circle
                                size={7}
                                className="text-red-500 fill-red-500"
                              />
                              Access disabled
                            </span>
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Divider */}
                    <div className="hidden sm:block h-10 w-[1px] bg-slate-200"></div>

                    {/* Total Files Shared */}
                    <div className="flex items-center gap-3">
                      <div className="bg-violet-50 p-3 rounded-full shrink-0">
                        <File className="text-violet-600" size={20} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm sm:text-base font-bold text-gray-800">
                          {data.sharedFileLength} Files
                        </span>
                        <span className="text-xs text-gray-500 font-medium">
                          Shared
                        </span>
                      </div>
                    </div>

                    {/* Divider */}
                    <div className="hidden sm:block h-10 w-[1px] bg-slate-200"></div>

                    {/* Shared Date */}
                    <div className="flex items-center gap-3">
                      <div className="bg-violet-50 p-3 rounded-full shrink-0">
                        <Calendar className="text-violet-600" size={20} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-gray-00">
                          {new Date(data.date).toDateString()}
                        </span>
                        <span className="text-xs text-gray-500 font-medium">
                          Shared Date
                        </span>
                      </div>
                    </div>

                    {/* Divider */}
                    <div className="hidden sm:block h-10 w-[1px] bg-slate-200"></div>

                    {/* Active & Details */}
                    <div className="flex gap-5">
                      <div
                        className={`${data.access ? "bg-green-200 " : "bg-red-200"} rounded-4xl px-3 py-2 flex justify-center items-center gap-2`}
                      >
                        <Circle
                          size={8}
                          className={`${data.access ? "text-green-500 fill-green-500" : "text-red-500 fill-red-500"}`}
                        />
                        <span
                          className={`text-sm font-semibold ${data.access ? "text-green-700" : "text-red-700"}`}
                        >
                          {data.access ? "Active" : "Revoked"}
                        </span>
                      </div>

                      <div className="text-sm font-semibold text-violet-700 bg-violet-100 border-violet-500 border-1 rounded-4xl px-3 py-2 cursor-pointer hover:bg-violet-300 flex justify-center items-center gap-1">
                        <Info size={15} className="text-violet-700" />
                        <a href={`/view-details/${data.address}`}>
                          View Details
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center p-4">
              <span className="text-violet-500 text-shadow-lg font-bold">
                All Shared Files Upload here
              </span>
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default SharedByMe;

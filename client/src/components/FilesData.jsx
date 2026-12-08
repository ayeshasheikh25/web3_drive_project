import React from "react";
import { FileCode, Code } from "lucide-react";
function FilesData({
  filesData,
  handleMenuToggle,
  activeMenuIdx,
  handleDeleteFileClick,
  MoreVertical,
  Image,
  Folder,
  FileText,
  Trash2,
  Share,
  handleShareToggle,
  sharedIndex,
  shareAddressRef,
  shareAddressToBlockchain,
}) {
  return (
    <>
      {filesData.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filesData.map((file, idx) => (
            <div
              key={idx}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-slate-300 rounded-2xl p-8 hover:border-violet-400 hover:shadow-xl hover:shadow-violet-100 transition-all group relative"
            >
              <div className="flex justify-between mb-4">
                <div className="p-3 bg-violet-50 rounded-xl text-violet-600">
                  {file.mimetype.includes("image") ? (
                    <Image className="text-violet-700" />
                  ) : file.mimetype.includes("zip") ||
                    file.mimetype.includes("rar") ? (
                    <FileArchive className="text-violet-700" />
                  ) : file.mimetype?.includes("pdf") ||
                    file.mimetype?.includes("document") ||
                    file.mimetype?.includes("msword") ||
                    file.mimetype?.includes("spreadsheet") ||
                    file.mimetype?.includes("presentation") ||
                    file.mimetype?.includes("text") ? (
                    <FileText className="text-violet-700" />
                  ) : (
                    <Code className="text-violet-700" />
                  )}
                </div>

                <div className="relative">
                  <button
                    onClick={(e) => handleMenuToggle(e, idx)}
                    className="text-slate-400 hover:text-violet-600 p-1.5 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <MoreVertical size={18} />
                  </button>
                  {activeMenuIdx === idx && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-0 mt-1 w-32 bg-white border border-slate-100 rounded-xl shadow-xl z-30 overflow-hidden py-1 animate-scale-in"
                    >
                      <button
                        onClick={(e) =>
                          handleDeleteFileClick(e, file.url, file.cid, idx)
                        }
                        className="flex items-center gap-2 w-full px-4 py-2.5 text-left text-xs font-semibold text-red-600 hover:bg-red-50 transition-all cursor-pointer group"
                      >
                        <Trash2
                          size={14}
                          className="text-red-500 group-hover:scale-110 transition-transform"
                        />
                        Delete File
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <h4
                className="font-semibold text-slate-800 text-shadow-sm truncate mb-1 cursor-pointer"
                title={file.name}
              >
                <a
                  href={file.url}
                  target="blank"
                  className="font-bold hover:text-violet-400 hover:text-shadow-2xs"
                >
                  {file.name}
                </a>
              </h4>
              <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
                <span>{`${file.size} MB`}</span>
                <span>{file.createdAt}</span>
              </div>

              <div>
                <button
                  onClick={(e) => handleShareToggle(e, idx)}
                  className=" text-violet-500 text-shadow-lg mt-2 hover:underline cursor-pointer"
                >
                  click to {sharedIndex === idx ? "close" : "share"}
                </button>

                {sharedIndex === idx && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-3 flex items-center gap-2 w-full"
                  >
                    <input
                      ref={shareAddressRef}
                      className="w-full  px-3 py-2 border border-violet-400 text-left text-xs font-mono rounded-lg outline-none focus:ring-2 focus:ring-violet-600 text-slate-700"
                      type="text"
                      placeholder="Enter address to share"
                    />
                    <button
                      onClick={() =>
                        shareAddressToBlockchain(
                          shareAddressRef.current.value,
                          file.url,
                        )
                      }
                      type="button"
                      className="p-2 bg-violet-100 hover:bg-violet-200 text-violet-600 rounded-lg transition-colors cursor-pointer"
                      title="Share File"
                    >
                      <Share size={18} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center p-4">
          <h3 className="text-violet-500 text-shadow-lg font-semibold">
            All files upload here
          </h3>
        </div>
      )}
    </>
  );
}

export default FilesData;

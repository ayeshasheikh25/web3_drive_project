import { CloudUpload, File, XCircle } from "lucide-react";
import { useState } from "react";
import api from "../api/api";
import { useDriveServices } from "../hook/contractServices";

function FileUpload({ inputRef, selectedFile, onFileSelect, setselectedFile }) {
  const { addImage } = useDriveServices();

  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const deleteFile = (e, indextoRemove) => {
    console.log(indextoRemove);
    e.stopPropagation();
    setselectedFile((previousFiles) =>
      previousFiles.filter((item, index) => index != indextoRemove),
    );
  };

  const uploadFiles = async (e) => {
    if (selectedFile.length === 0) {
      alert("Cannot upload empty files");
      return;
    }
    try {
      e.stopPropagation();
      setIsUploading(true);
      const formData = new FormData();

      selectedFile.forEach((file) => {
        formData.append("files", file);
      });

      const response = await api.post(
        "/api/upload",
        formData,
        { withCredentials: true },
        {
          headers: {
            "Content-type": "multipart/form-data",
          },
        },
      );

      const ipfsUrls = response.data?.uploadedFiles;
      console.log(ipfsUrls);
      if (response.status === 200) {
        for (const ipfsUrl of ipfsUrls) {
          await addImage(ipfsUrl.url);
        }
      }
    } catch (err) {
      console.error(
        `Frontend HTTP connection crash log: ${err.response?.data}`,
      );
      console.log(
        "blockchain error during add Image",
        alert(err.message || "Upload failed."),
      );
    } finally {
      alert("File uploaded to IPFS and saved on blockchain!");
      setIsUploading(false);
      setselectedFile([]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isUploading) setIsDragging(true);
  };
  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const handleDrop = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setIsDragging(false);
    console.log(e);
    if (
      !isUploading &&
      e.dataTransfer.files &&
      e.dataTransfer.files.length > 0
    ) {
      onFileSelect(e.dataTransfer.files);
    }
  };
  return (
    // Drang and drop
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`rounded-2xl border-2 border-dashed text-center p-10 transition-all ease-in-out duration-200 ${
        isUploading
          ? "opacity-60 cursor-not-allowed border-slate-300 bg-white"
          : isDragging
            ? "border-violet-600 bg-violet-100/70 scale-[1.01] shadow-md shadow-violet-500/5" // Active Dragging Style
            : "border-slate-300 bg-white hover:border-slate-500 cursor-pointer" // Normal Style
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={(e) => onFileSelect(e.target.files)}
        multiple
      />

      <CloudUpload size={48} className="mx-auto mb-4 text-indigo-500" />

      <h3 className="text-lg font-semibold text-slate-800">
        Drag & Drop your files here
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        Or click to browse files from your computer
      </p>

      {selectedFile.length > 0 &&
        selectedFile.map((file, index) => (
          <div
            key={index}
            className="mt-6 rounded-xl bg-indigo-50 p-4 text-left flex justify-between items-center"
          >
            <div className="flex items-center gap-3">
              <File className="text-indigo-600" />

              <div>
                <p className="font-medium text-slate-800">{file.name}</p>

                <p className="text-sm text-slate-500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>

            <div
              onClick={(e) => deleteFile(e, index)}
              className="hover:scale-[1.5]"
            >
              <XCircle size={16} className={`text-violet-600`} />
            </div>
          </div>
        ))}
      {selectedFile.length > 0 && (
        <div className="p-2 mt-5" onClick={(e) => uploadFiles(e)}>
          <button
            className={`text-white font-bold px-6 py-2 rounded-2xl hover:bg-violet-400 cursor-pointer ${isUploading ? "bg-violet-400" : "bg-violet-600"}`}
          >
            {isUploading ? "Uploading..." : "Upload"}
          </button>
        </div>
      )}
    </div>
  );
}

export default FileUpload;

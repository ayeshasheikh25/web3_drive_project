import { useRef, useState } from "react";

import WelcomeBanner from "../components/WelcomeBanner";
import StatCard from "../components/StatCard";
import FileUpload from "../components/FileUpload";

import { Files, Share2, ShieldCheck } from "lucide-react";
import { Navigate } from "react-router-dom";

function Home() {
  const fileInputRef = useRef(null);
  const [selectedFile, setselectedFile] = useState([]);
  const data = JSON.parse(localStorage.getItem("walletState"));
  console.log(data);
  if (!data) {
    return <Navigate to="/" replace={true} />;
  }

  const handleFileSelect = (files) => {
    if (files) {
      const fileArray = Array.from(files);

      setselectedFile((previousFile) => [...previousFile, ...fileArray]);
    }
  };

  return (
    <div className="space-y-8 p-8">
      <WelcomeBanner />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <StatCard
          title="Files Stored"
          value="0"
          icon={Files}
          color="bg-violet-100"
          iconColor="text-violet-600"
        />

        <StatCard
          title="Shared Items"
          value="0"
          icon={Share2}
          color="bg-green-100"
          iconColor="text-green-600"
        />

        <StatCard
          title="Secure Storage"
          value="100%"
          icon={ShieldCheck}
          color="bg-orange-100"
          iconColor="text-orange-600"
        />
      </div>

      <FileUpload
        inputRef={fileInputRef}
        selectedFile={selectedFile}
        onFileSelect={handleFileSelect}
        setselectedFile={setselectedFile}
      />
    </div>
  );
}

export default Home;

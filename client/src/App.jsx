import { Route, Routes, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Home from "./pages/Home";
import ConnectWalletPage from "./pages/ConnectWalletPage";
import { useContext } from "react";
import { WalletContext } from "./context/WalletContext";
import MyFiles from "./pages/MyFiles";
import SharedByMe from "./pages/SharedByMe";
import ViewDetail from "./components/ViewDetail";
import SharedWithMe from "./pages/SharedWithMe";

function App() {
  const { isWalletConnect, isLoading } = useContext(WalletContext);
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-violet-600"></div>
      </div>
    );
  }

  return (
    <Routes>
      {!isWalletConnect ? (
        <>
          <Route path="/" element={<ConnectWalletPage />} />
        </>
      ) : (
        <Route
          path="/*"
          element={
            <div className="flex min-h-screen bg-slate-50">
              <Sidebar />
              <main className="flex-1 bg-white h-full p-4 m-2 border border-violet-100">
                <Navbar />
                <Routes>
                  <Route path="/home" element={<Home />} />
                  <Route path="/my-files" element={<MyFiles />} />
                  <Route path="/share-with-me" element={<SharedWithMe />} />
                  <Route path="/shared-by-me" element={<SharedByMe />} />
                  <Route
                    path="/view-details/:address"
                    element={<ViewDetail />}
                  />
                </Routes>
              </main>
            </div>
          }
        />
      )}
    </Routes>
  );
}

export default App;

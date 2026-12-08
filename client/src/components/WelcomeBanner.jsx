import React from "react";
import { CloudUpload } from "lucide-react";
import bannerImg from "../assets/banner.jpg"; // Jo image generate hui hai use yahan connect karein

function WelcomeBanner() {
  return (
    <section className="sm:hidden md:flex lg:flex relative overflow-hidden rounded-3xl w-full h-[260px] items-center bg-violet-600 shadow-xl shadow-violet-500/10">
      {/* Background Banner Image */}
      <img
        src={bannerImg}
        alt="Banner Background"
        className="absolute inset-0 w-full h-full object-fill  pointer-events-none"
      />

      <div className="absolute inset-0 bg-gradient-to-r from-violet-950/40 via-violet-900/20 to-transparent" />

      <div className="absolute  px-10 max-w-xl text-white">
        <h1 className="text-3xl font-extrabold tracking-tight mb-2">
          Welcome to your <br />
          <span className="text-violet-200">Decentralized Drive</span>
        </h1>

        <p className="text-sm text-violet-100/90 font-medium mb-6 max-w-sm">
          Secure, private, and fully under your control. Store files directly on
          the blockchain.
        </p>
      </div>
    </section>
  );
}

export default WelcomeBanner;

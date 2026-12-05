
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiCheckCircle, FiClock } from "react-icons/fi";

export default function CheckoutSuccessPage() {
  const [sessionId, setSessionId] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSessionId(params.get("session_id") || "");
  }, []);

  return (
    <main className="min-h-screen bg-[#FFF8F3] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-lg border border-[#F3E3DC]">

        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#F3E3DC]">
          <FiClock className="text-[#B08A55]" size={42} />
        </div>

        <h1 className="mb-3 text-2xl font-extrabold text-[#2C0E05]">
          Payment Processing
        </h1>

        <p className="mb-6 text-sm leading-7 text-gray-600">
          Thank you for ordering from HomeBite!
          Your payment has been submitted. We are waiting
          for payment verification.
        </p>

        {sessionId && (
          <p className="mb-6 break-all rounded-xl bg-[#FFF8F3] p-3 text-xs text-gray-500">
            Session ID: {sessionId}
          </p>
        )}

        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-xl bg-[#2C0E05] px-7 py-3 font-bold text-white transition hover:bg-[#5A291B]"
        >
          Back to Home
        </Link>

      </div>
    </main>
  );
}

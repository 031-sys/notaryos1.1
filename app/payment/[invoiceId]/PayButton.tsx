"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    snap?: {
      pay: (token: string, options?: Record<string, unknown>) => void;
    };
  }
}

interface PayButtonProps {
  invoiceId: string;
  clientKey: string;
  isProduction: boolean;
}

export default function PayButton({
  invoiceId,
  clientKey,
  isProduction,
}: PayButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [snapReady, setSnapReady] = useState(false);
  const scriptRef = useRef<HTMLScriptElement | null>(null);

  useEffect(() => {
    // Guard: only runs in browser
    if (typeof window === "undefined" || typeof document === "undefined") return;

    console.log("ENV:", isProduction ? "production" : "sandbox");
    console.log("Client Key:", clientKey ? "OK" : "MISSING");

    const src = isProduction
      ? "https://app.midtrans.com/snap/snap.js"
      : "https://app.sandbox.midtrans.com/snap/snap.js";

    const script = document.createElement("script");
    script.src = src;
    script.setAttribute("data-client-key", clientKey);
    script.async = true;

    script.onload = () => {
      setSnapReady(true);
    };

    script.onerror = () => {
      console.error("[PayButton] Failed to load Midtrans Snap script");
      setError("Gagal memuat modul pembayaran. Periksa koneksi internet Anda.");
    };

    document.body.appendChild(script);
    scriptRef.current = script;

    return () => {
      // Safely remove the script on unmount
      try {
        if (scriptRef.current && document.body.contains(scriptRef.current)) {
          document.body.removeChild(scriptRef.current);
        }
      } catch (err) {
        console.warn("[PayButton] Could not remove Snap script:", err);
      }
      scriptRef.current = null;
    };
  }, [clientKey, isProduction]);

  async function handlePay() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/payment/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceId }),
      });

      let data: Record<string, unknown> = {};
      try {
        data = (await res.json()) as Record<string, unknown>;
      } catch {
        console.error("[PayButton] Failed to parse API response");
        setError("Respons server tidak valid. Silakan coba lagi.");
        setLoading(false);
        return;
      }

      if (!res.ok) {
        const msg =
          typeof data.error === "string"
            ? data.error
            : typeof data.message === "string"
            ? "Konfigurasi pembayaran belum lengkap / Midtrans tidak terhubung"
            : "Gagal memulai pembayaran.";
        console.error("[PayButton] API error:", data);
        setError(msg);
        setLoading(false);
        return;
      }

      const snapToken = data.snap_token;
      if (!snapToken || typeof snapToken !== "string") {
        console.error("[PayButton] snap_token missing in response:", data);
        setError("Token pembayaran tidak tersedia");
        setLoading(false);
        return;
      }

      if (!window.snap) {
        console.error("[PayButton] window.snap is not available");
        setError("Modul pembayaran belum siap. Coba muat ulang halaman.");
        setLoading(false);
        return;
      }

      window.snap.pay(snapToken, {
        onSuccess: () => {
          window.location.href = "/dashboard";
        },
        onPending: () => {
          window.location.href = "/dashboard";
        },
        onError: (result: unknown) => {
          console.error("[PayButton] Snap payment error:", result);
          setError("Pembayaran gagal. Silakan coba lagi.");
          setLoading(false);
        },
        onClose: () => {
          setLoading(false);
        },
      });
    } catch (err) {
      console.error("[PayButton] Unexpected error:", err);
      setError("Terjadi kesalahan tidak terduga. Silakan coba lagi.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}
      <button
        onClick={handlePay}
        disabled={loading || !snapReady}
        className="w-full bg-gray-900 text-white py-3 rounded-lg text-sm font-semibold hover:bg-gray-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading
          ? "Memproses..."
          : !snapReady
          ? "Memuat modul pembayaran..."
          : "Bayar Sekarang"}
      </button>
    </div>
  );
}

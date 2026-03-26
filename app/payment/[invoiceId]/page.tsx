import { notFound, redirect } from "next/navigation";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/session";
import PayButton from "./PayButton";

interface Props {
  params: { invoiceId: string };
}

export default async function PaymentPage({ params }: Props) {
  const session = await getSession();
  if (!session) redirect("/login");

  let invoice: Awaited<ReturnType<typeof prisma.invoice.findUnique>> = null;
  let dbError = false;

  try {
    invoice = await prisma.invoice.findUnique({
      where: { id: params.invoiceId },
    });
  } catch (err) {
    console.error("[PaymentPage] DB error fetching invoice:", err);
    dbError = true;
  }

  if (dbError) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-md p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">NOTARY OS</h1>
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
            Gagal memuat halaman pembayaran. Silakan coba lagi.
          </div>
          <a
            href="/login"
            className="block mt-6 text-sm text-gray-500 underline"
          >
            Kembali ke Login
          </a>
        </div>
      </main>
    );
  }

  if (!invoice || invoice.tenantId !== session.tenantId) {
    notFound();
  }

  if (invoice.status === "PAID") {
    redirect("/dashboard");
  }

  const clientKey = process.env.MIDTRANS_CLIENT_KEY ?? "";
  const isProduction = process.env.MIDTRANS_ENV === "production";
  const missingClientKey = !clientKey;

  const planLabels: Record<string, string> = {
    BASIC: "BASIC – Rp 190.000 / bulan",
    PRO: "PRO – Rp 290.000 / bulan",
    BUSINESS: "BUSINESS – Rp 390.000 / bulan",
    ENTERPRISE: "ENTERPRISE – Rp 490.000 / bulan",
  };

  const planLabel = planLabels[invoice.planName] ?? invoice.planName;

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-md p-8">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-2">
          NOTARY OS
        </h1>
        <p className="text-center text-gray-500 text-sm mb-8">
          Selesaikan pembayaran untuk mengaktifkan akun Anda
        </p>

        <div className="bg-gray-50 rounded-xl border border-gray-200 p-5 mb-6 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Paket</span>
            <span className="font-semibold text-gray-800">{planLabel}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Total</span>
            <span className="font-bold text-gray-900 text-base">
              Rp {invoice.amount.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Status</span>
            <span className="text-yellow-600 font-medium">
              Menunggu Pembayaran
            </span>
          </div>
        </div>

        {missingClientKey ? (
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 text-sm rounded-lg px-4 py-3">
            Konfigurasi pembayaran belum lengkap. Hubungi administrator.
          </div>
        ) : (
          <PayButton
            invoiceId={invoice.id}
            clientKey={clientKey}
            isProduction={isProduction}
          />
        )}

        <p className="text-center text-xs text-gray-400 mt-4">
          Pembayaran diproses secara aman melalui Midtrans
        </p>
      </div>
    </main>
  );
}

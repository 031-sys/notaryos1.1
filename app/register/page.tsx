import { registerAction } from "../actions/auth";

const PLANS = [
  { value: "FREE", label: "FREE – Gratis (1 staf, 5 transaksi)" },
  { value: "BASIC", label: "BASIC – Rp 190.000 / bulan (3 staf)" },
  { value: "PRO", label: "PRO – Rp 290.000 / bulan (6 staf)" },
  { value: "BUSINESS", label: "BUSINESS – Rp 390.000 / bulan (10 staf)" },
  { value: "ENTERPRISE", label: "ENTERPRISE – Rp 490.000 / bulan (20 staf)" },
];

export default function RegisterPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-md p-8">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-2">
          NOTARY OS
        </h1>
        <p className="text-center text-gray-500 text-sm mb-8">
          Daftar sebagai Notaris
        </p>

        <form action={registerAction as (formData: FormData) => void} className="space-y-4">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Nama Kantor Notaris
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              placeholder="Kantor Notaris Budi Santoso, S.H."
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-800"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="notaris@example.com"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-800"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              placeholder="Minimal 6 karakter"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-800"
            />
          </div>

          <div>
            <label
              htmlFor="plan"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Pilih Paket
            </label>
            <select
              id="plan"
              name="plan"
              defaultValue="FREE"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-800 bg-white"
            >
              {PLANS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-gray-900 text-white py-2 rounded-lg text-sm font-semibold hover:bg-gray-700 transition"
          >
            Daftar Sekarang
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Sudah punya akun?{" "}
          <a href="/login" className="text-gray-800 font-medium underline">
            Masuk
          </a>
        </p>
      </div>
    </main>
  );
}

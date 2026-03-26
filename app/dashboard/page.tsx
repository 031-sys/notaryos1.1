import { redirect } from "next/navigation";
import { getSession } from "../../lib/session";
import { can, getDefaultRoute } from "../../lib/permissions";
import { prisma } from "../../lib/prisma";
import { PLAN_CONFIG, PlanKey } from "../../lib/plan";
import { logoutAction } from "../actions/auth";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const defaultRoute = getDefaultRoute(session);
  if (defaultRoute !== "/dashboard") redirect(defaultRoute);

  let tenant = null;
  let userCount = 0;
  let dbError = false;

  try {
    tenant = await prisma.tenant.findUnique({
      where: { id: session.tenantId },
    });
    userCount = await prisma.user.count({
      where: { tenantId: session.tenantId },
    });
  } catch {
    dbError = true;
  }

  const planKey = (tenant?.plan ?? session.plan) as PlanKey;
  const planConfig = PLAN_CONFIG[planKey] ?? PLAN_CONFIG.FREE;
  const tenantName = tenant?.name ?? session.name;
  const staffLimit = tenant?.staffLimit ?? planConfig.maxStaff;

  const navLinks = [
    { href: "/dashboard", label: "Dashboard", active: true },
    can(session, "process_ajuan") && { href: "/dashboard/ajuan", label: "Ajuan" },
    can(session, "input_client") && { href: "/dashboard/clients", label: "Klien" },
    can(session, "manage_staff") && { href: "/dashboard/staff", label: "Staff" },
  ].filter(Boolean) as { href: string; label: string; active?: boolean }[];

  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <h1 className="text-lg font-bold text-gray-800 tracking-wider">
            NOTARY OS
          </h1>
          <div className="flex gap-4 text-sm">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={
                  link.active
                    ? "text-gray-800 font-semibold border-b-2 border-gray-800 pb-0.5"
                    : "text-gray-500 hover:text-gray-800"
                }
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">{session.email}</span>
          <form action={logoutAction}>
            <button
              type="submit"
              className="text-sm text-gray-500 hover:text-gray-800 underline"
            >
              Keluar
            </button>
          </form>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-1">Dashboard</h2>
        <p className="text-gray-500 text-sm mb-8">
          Selamat datang, {tenantName}
        </p>

        {dbError && (
          <div className="bg-yellow-50 border border-yellow-300 text-yellow-800 text-sm rounded-lg px-4 py-3 mb-6">
            Database belum terhubung. Hubungkan DATABASE_URL untuk melihat data
            lengkap.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard
            label="Nama Kantor"
            value={tenantName}
            icon="🏢"
          />
          <StatCard
            label="Paket Aktif"
            value={planKey}
            sub={
              planConfig.price
                ? `Rp ${planConfig.price.toLocaleString("id-ID")} / bulan`
                : "Gratis"
            }
            icon="📦"
          />
          <StatCard
            label="Batas Staf"
            value={`${staffLimit} staf`}
            icon="👥"
          />
          <StatCard
            label="Jumlah Pengguna"
            value={dbError ? "–" : `${userCount} pengguna`}
            icon="👤"
          />
          {planConfig.maxTransactions !== undefined && (
            <StatCard
              label="Batas Transaksi"
              value={`${planConfig.maxTransactions} transaksi`}
              icon="📋"
            />
          )}
        </div>

        <div className="mt-10">
          <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
            Paket Tersedia
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse bg-white rounded-xl shadow-sm overflow-hidden">
              <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 text-left">Paket</th>
                  <th className="px-4 py-3 text-left">Harga / Bulan</th>
                  <th className="px-4 py-3 text-left">Maks Staf</th>
                  <th className="px-4 py-3 text-left">Maks Transaksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {Object.entries(PLAN_CONFIG).map(([key, cfg]) => (
                  <tr
                    key={key}
                    className={
                      key === planKey ? "bg-gray-50 font-semibold" : ""
                    }
                  >
                    <td className="px-4 py-3">
                      {key}
                      {key === planKey && (
                        <span className="ml-2 text-xs bg-gray-800 text-white px-2 py-0.5 rounded-full">
                          Aktif
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {cfg.price
                        ? `Rp ${cfg.price.toLocaleString("id-ID")}`
                        : "Gratis"}
                    </td>
                    <td className="px-4 py-3">{cfg.maxStaff}</td>
                    <td className="px-4 py-3">
                      {cfg.maxTransactions ?? "Tidak terbatas"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: string;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
      <div className="text-2xl mb-2">{icon}</div>
      <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">
        {label}
      </p>
      <p className="text-lg font-semibold text-gray-800">{value}</p>
      {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
    </div>
  );
}

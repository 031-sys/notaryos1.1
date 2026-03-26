"use server";

import { redirect } from "next/navigation";
import { getSession } from "../../lib/session";
import { can } from "../../lib/permissions";
import {
  createStaff,
  deleteStaff,
  StaffPositionKey,
} from "../../lib/services/staff.service";

async function requireManageStaff() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!can(session, "manage_staff")) redirect("/dashboard");
  return session;
}

export async function createStaffAction(formData: FormData) {
  const session = await requireManageStaff();

  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;
  const position = (formData.get("position") as string) || undefined;
  const phone = (formData.get("phone") as string)?.trim();
  const address = (formData.get("address") as string)?.trim() || undefined;

  if (!email || !password) {
    redirect("/dashboard/staff?error=Email+dan+password+wajib+diisi.");
  }

  if (!phone) {
    redirect("/dashboard/staff?error=Nomor+WhatsApp+wajib+diisi.");
  }

  if (!/^08[0-9]{8,13}$/.test(phone)) {
    redirect("/dashboard/staff?error=Format+nomor+WA+tidak+valid.+Gunakan+format+08xxxxxxxxxx.");
  }

  if (password.length < 6) {
    redirect("/dashboard/staff?error=Password+minimal+6+karakter.");
  }

  try {
    const staff = await createStaff({
      tenantId: session.tenantId,
      email,
      password,
      position: position as StaffPositionKey | undefined,
      phone,
      address,
    });
    redirect(
      `/dashboard/staff?success=Staff+berhasil+dibuat.+Username%3A+${staff.username}`
    );
  } catch (err: unknown) {
    const msg = encodeURIComponent(
      err instanceof Error ? err.message : "Gagal membuat staff."
    );
    redirect(`/dashboard/staff?error=${msg}`);
  }
}

export async function deleteStaffAction(formData: FormData) {
  const session = await requireManageStaff();
  const staffId = formData.get("staffId") as string;

  if (!staffId) {
    redirect("/dashboard/staff?error=ID+staff+tidak+valid.");
  }

  try {
    await deleteStaff(staffId, session.tenantId);
    redirect("/dashboard/staff?success=Staff+berhasil+dihapus.");
  } catch (err: unknown) {
    const msg = encodeURIComponent(
      err instanceof Error ? err.message : "Gagal menghapus staff."
    );
    redirect(`/dashboard/staff?error=${msg}`);
  }
}

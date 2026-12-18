"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { sudahMasuk } from "@/lib/pin";
import { supabaseAdmin } from "@/lib/supabase.admin";
import { redirect } from "next/navigation";

export async function sematkanPesan(formData) {
  if (!(await sudahMasuk())) {
    return;
  }

  const id = formData.get("id");
  const sematkan = formData.get("sematkan") === "ya";

  await supabaseAdmin
    .from("buku_tamu")
    .update({ disematkan: sematkan })
    .eq("id", id);

  revalidatePath("/kelola");
  revalidatePath("/buku-tamu");
  revalidatePath("/");
}

export async function masukKelola(stateSebelum, formData) {
  const pin = formData.get("pin");

  if (pin !== process.env.ADMIN_PIN) {
    return { error: "PIN salah. Coba lagi." };
  }

  const kue = await cookies();
  kue.set("pin_admin", pin, {
    httpOnly: true,
    sameSite: "strict",
    maxAge: 60 * 60,
  });
  return {};
}

export async function keluarKelola() {
  const kue = await cookies();
  kue.delete("pin_admin");
}

export async function hapusPesan(formData) {
  if (!(await sudahMasuk())) {
    return;
  }
  
  const id = formData.get("id");
  await supabaseAdmin.from("buku_tamu").delete().eq("id", id);
  revalidatePath("/kelola");
  revalidatePath("/buku-tamu");
}

export async function hapusProyek(formData) {
  if (!(await sudahMasuk())) {
    return;
  }

  const id = formData.get("id");
  await supabaseAdmin.from("projects").delete().eq("id", id);
  revalidatePath("/kelola");
  revalidatePath("/proyek");
  revalidatePath("/");
}

const daftarKategori = ["HTML", "CSS", "JavaScript", "Next.js"];

function bacaProyek(formData) {
  const bacaTeks = (nama) => {
    const nilai = formData.get(nama);
    return typeof nilai === "string" ? nilai.trim() : "";
  };

  return {
    judul: bacaTeks("judul"),
    slug: bacaTeks("slug"),
    kategori: bacaTeks("kategori"),
    minggu: bacaTeks("minggu"),
    deskripsi: bacaTeks("deskripsi"),
    fitur: bacaTeks("fitur").split("\n").map((f) => f.trim()).filter(Boolean),
    gambar_url: bacaTeks("gambar_url"),
  };
}

function cekProyek(proyek) {
  if (proyek.judul === "" || proyek.slug === "" || proyek.deskripsi === "") {
    return "Judul, slug, dan deskripsi wajib diisi.";
  }
  if (proyek.slug.includes(" ")) {
    return "Slug tidak boleh memakai spasi. Gunakan tanda hubung, contoh: buku-tamu.";
  }
  if (!daftarKategori.includes(proyek.kategori)) {
    return "Kategori harus HTML, CSS, JavaScript, atau Next.js.";
  }
  if (!proyek.gambar_url.startsWith("/") || proyek.gambar_url.startsWith("//")) {
    return "Alamat gambar harus berupa path lokal yang diawali /, contoh: /proyek4.png.";
  }
  return "";
}

function hasilForm(proyek, error) {
  return { proyek, error };
}

function pesanGagalSimpan(error) {
  if (error.code === "23505") {
    return "Slug tersebut sudah dipakai. Gunakan slug yang berbeda.";
  }
  return `Gagal menyimpan proyek: ${error.message}`;
}

export async function tambahProyek(stateSebelum, formData) {
  const proyek = bacaProyek(formData);
  const kesalahan = cekProyek(proyek);

  if (kesalahan) {
    return hasilForm(proyek, kesalahan);
  }
  if (!(await sudahMasuk())) {
    return hasilForm(proyek, "Sesi kelola sudah berakhir. Masuk kembali untuk menyimpan.");
  }

  const { error } = await supabaseAdmin.from("projects").insert(proyek);
  if (error) {
    return hasilForm(proyek, pesanGagalSimpan(error));
  }

  revalidatePath("/kelola");
  revalidatePath("/proyek");
  revalidatePath("/proyek/[slug]", "page");
  revalidatePath("/");
  redirect("/kelola");
}

export async function ubahProyek(stateSebelum, formData) {
  const proyek = bacaProyek(formData);
  const kesalahan = cekProyek(proyek);
  const id = formData.get("id");

  if (kesalahan) {
    return hasilForm(proyek, kesalahan);
  }
  if (typeof id !== "string" || id.trim() === "") {
    return hasilForm(proyek, "ID proyek tidak valid.");
  }
  if (!(await sudahMasuk())) {
    return hasilForm(proyek, "Sesi kelola sudah berakhir. Masuk kembali untuk menyimpan.");
  }

  const { data, error } = await supabaseAdmin
    .from("projects")
    .update(proyek)
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return hasilForm(proyek, pesanGagalSimpan(error));
  }
  if (!data) {
    return hasilForm(proyek, "Proyek tidak ditemukan.");
  }

  revalidatePath("/kelola");
  revalidatePath("/proyek");
  revalidatePath("/proyek/[slug]", "page");
  revalidatePath("/");
  redirect("/kelola");
}

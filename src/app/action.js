"use server";

import { supabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";

export async function kirimpesan(stateSebelum, formData) {
  const nama = formData.get("nama")?.trim() || "";
  const pesan = formData.get("pesan")?.trim() || "";

  if (nama === "" || pesan === "") {
    return {
      error: "Nama dan pesan wajib diisi.",
      nama: nama,
      pesan: pesan,
    };
  }

  const { error } = await supabase
    .from("buku_tamu")
    .insert([{ nama, pesan }]);

  if (error) {
    console.error("Gagal menyimpan pesan buku tamu:", error);
    return {
      error: "Pesan gagal disimpan.",
      nama: nama,
      pesan: pesan,
    };
  }

  revalidatePath("/buku-tamu");
  revalidatePath("/kelola");

  return {
    berhasil: `Terima kasih ${nama}, pesanmu sudah terkirim!`,
  };
}
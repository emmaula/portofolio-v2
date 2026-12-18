import { proyek as proyekStatis } from "@/data/proyek";
import { supabase } from "@/lib/supabase";

function ubahFormatProyek(proyek) {
  return {
    ...proyek,
    gambar: proyek.gambar_url,
  };
}

export async function ambilProyek() {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Gagal memuat proyek: ${error.message}`);
  }

  const proyekDatabase = (data || []).map(ubahFormatProyek);
  const slugDatabase = new Set(proyekDatabase.map((item) => item.slug));

  return [
    ...proyekDatabase,
    ...proyekStatis.filter((item) => !slugDatabase.has(item.slug)),
  ];
}

export async function ambilProyekDenganSlug(slug) {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal memuat proyek: ${error.message}`);
  }

  return data
    ? ubahFormatProyek(data)
    : proyekStatis.find((item) => item.slug === slug);
}

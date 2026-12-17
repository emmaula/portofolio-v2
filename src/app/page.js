import Link from "next/link";
import Hero from "@/components/Hero";
import ProyekCard from "@/components/ProyekCard";
import SkillCard from "@/components/SkillCard";
import { buttonVariants } from "@/components/ui/button";
import { proyek } from "@/data/proyek";
import { keahlian } from "@/data/keahlian";
import { supabase } from "@/lib/supabase";
  
export default async function Home() {
  const { data: skills } = await supabase
    .from("skills")
    .select("*")
    .order("id");
  const { data: proyekTerbaru } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(3);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-12 px-5 py-12 md:px-8 md:py-16">
      <section className="py-2 md:py-4">
        <Hero
          nama="Emmaula Anggraeni Wijaya"
          tagline="Siswa kelas X SMK, calon Junior Web Developer di Kelas Industri UBIG."
        />
      </section>

      <section>
        <h2 className="mb-5 text-2xl font-bold text-primary">
          Keahlian
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {keahlian.map((item) => (
            <SkillCard key={item.slug} nama={item.nama} level={item.level} />
          ))}
        </div>
        <Link
          href="/keahlian"
          className="mt-5 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Lihat semua keahlian
        </Link>
      </section>

      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-primary">
              Proyek Terbaru
            </h2>
            <p className="mt-2 text-slate-600 dark:text-gray-300">
              Beberapa hasil latihan yang saya buat selama mengikuti kelas.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {proyek.slice(0, 3).map((item) => (
            <ProyekCard key={item.slug} proyek={item} />
          ))}
        </div>
       <Link href="/proyek" className={buttonVariants({ size: "lg",
             className: "mt-6" })}>
            Lihat semua proyek
      </Link>
      </section>
    </main>
  );
}
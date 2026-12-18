import FormPin from "@/components/FormPin";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle }
from "@/components/ui/card";
import { sudahMasuk } from "@/lib/pin";
import { supabaseAdmin } from "@/lib/supabase.admin";
import KonfirmasiHapus from "@/components/KonfirmasiHapus";
import { hapusPesan, hapusProyek, keluarKelola, sematkanPesan } from "./actions";
import Link from "next/link";

export const metadata = {
    title: "Kelola Data",
};

export default async function Kelola() {
    if (!(await sudahMasuk())) {
        return (
        <main className="mx-auto w-full max-w-md px-4 py-10">
            <h1 className="text-3xl font-bold text-primary">Kelola Data</h1>
            <p className="mt-3 text-muted-foreground">Halaman ini khusus pemilik portofolio.</p>
                <Card className="mt-6">
                    <CardContent>
                        <FormPin />
                    </CardContent>
                </Card>
            </main>
        );
    }
    
    let { data: daftarPesan, error } = await supabaseAdmin
        .from("buku_tamu")
        .select("*")
        .order("disematkan", { ascending: false })
        .order("create_at", { ascending: false });
    let fiturSematanTersedia = true;

    if (error) {
        const kolomSematanBelumAda =
            error.code === "42703" &&
            error.message.includes('buku_tamu.disematkan');

        if (!kolomSematanBelumAda) {
            throw new Error(`Gagal memuat pesan buku tamu: ${error.message}`);
        }

        const hasilTanpaSematan = await supabaseAdmin
            .from("buku_tamu")
            .select("*")
            .order("created_at", { ascending: false });

        if (hasilTanpaSematan.error) {
            throw new Error(
                `Gagal memuat pesan buku tamu: ${hasilTanpaSematan.error.message}`
            );
        }

        daftarPesan = hasilTanpaSematan.data;
        fiturSematanTersedia = false;
    }

    const hasilDaftarProyek = await supabaseAdmin
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });

    if (hasilDaftarProyek.error) {
        throw new Error(`Gagal memuat proyek: ${hasilDaftarProyek.error.message}`);
    }

    const daftarProyek = hasilDaftarProyek.data;

    return (
        <main className="mx-auto w-full max-w-3xl px-4 py-10">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-primary">Kelola Data</h1>
                <form action={keluarKelola}>
                    <Button type="submit" variant="outline">
                        Keluar
                    </Button>
                </form>
            </div> 

            <div className="mt-8 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-primary">Proyek</h2>
                <Link href="/kelola/baru" className={buttonVariants()}>
                    Tambah Proyek
                </Link>
            </div>
            <div className="mt-4 space-y-3">
                {daftarProyek && daftarProyek.map((item) => (
                    <Card key={item.id} size="sm">
                        <CardHeader>
                            <CardTitle>{item.judul}</CardTitle>
                            <CardDescription>
                                {item.kategori} &middot; {item.minggu}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex gap-2">
                            <Link href={`/kelola/${item.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}> Ubah</Link>
                            <KonfirmasiHapus
                            id={item.id}
                            aksi={hapusProyek}
                            judul="Hapus proyek ini?"
                            keterangan={`Proyek ${item.judul} akan hilang dari halaman Proyek dan Beranda.`}
                        />
                    </CardContent>
                </Card>
            ))}
        </div>

            <h2 className="mt-8 text-2xl font-bold text-primary">Pesan Buku Tamu</h2>
            {!fiturSematanTersedia && (
                <p className="mt-3 text-sm text-muted-foreground" role="alert">
                    Pesan tetap ditampilkan, tetapi fitur sematan belum aktif.
                    Tambahkan kolom disematkan pada tabel buku_tamu di Supabase.
                </p>
            )}
            <div className="mt-4 space-y-4">
                {daftarPesan.length === 0 && (
                    <p className="text-muted-foreground">Belum ada pesan buku tamu.</p>
                )}
                {daftarPesan.map((item) => (
                    <Card key={item.id}>
                        <CardHeader>
                            <CardTitle>{item.nama}</CardTitle>
                            <CardDescription>{item.pesan}</CardDescription>
                            {item.disematkan && <Badge>Disematkan</Badge>}
                        </CardHeader>
                        {fiturSematanTersedia && (
                            <form action={sematkanPesan}>
                                <input type="hidden" name="id" value={item.id} />
                                <input type="hidden" name="sematkan" value={item.disematkan ? "tidak" : "ya"} />
                                <Button type="submit" variant="outline" size="sm">
                                    {item.disematkan ? "Lepas Sematan" : "Sematkan"}
                                </Button>
                            </form>
                        )}
                        <KonfirmasiHapus
                            id={item.id}
                            aksi={hapusPesan}
                            judul="Hapus pesan ini?"
                            keterangan={`Pesan dari ${item.nama} akan dihapus permanen dari buku tamu.`}
                        />
                    </Card>
                ))}
            </div>
        </main>
    );
}
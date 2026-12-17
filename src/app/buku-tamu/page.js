
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";
import FormBukuTamu from "@/components/FormBukuTamu";

export const metadata = {
    title: "Buku Tamu",
    description: "Tinggalkan kesan atau sapaan untuk Emmaula Anggraeni Wijaya.",
};

export default async function BukuTamu() {
    const { data: daftarPesan, error } = await supabase
        .from("buku_tamu")
        .select("id, nama, pesan, disematkan, create_at")
        .order("disematkan", { ascending: false })
        .order("create_at", { ascending: false });

    if (error) {
        throw new Error(`Gagal memuat buku tamu: ${error.message}`);
    }
    
    return (
        <main className="mx-auto w-full max-w-3xl px-4 py-10">
            <h1 className="text-3xl font-bold text-primary md:text-4xl">Buku Tamu</h1>
            <p className="mt-3 text-lg text-muted-foreground">Tinggalkan kesan atau sapaan. Pesanmu langsung tampil di bawah</p>

            <Card className="mt-8">
                <CardContent>
                    <FormBukuTamu />
                </CardContent>
            </Card>
            <h2 className="mt-10 text-2xl font-bold text-primary">Pesan Terbaru</h2>
            <div className="mt-4 space-y-4">
                {daftarPesan && daftarPesan.map((item) => (
                    <Card key={item.id}>
                        <CardHeader>
                            <CardTitle>{item.nama}</CardTitle>
                            <CardDescription>
                                <time dateTime={item.create_at}>
                                    {new Date(item.create_at).toLocaleDateString("id-ID", {
                                        timeZone: "Asia/Jakarta",
                                    })}
                                </time>
                            </CardDescription>
                        </CardHeader>
                        <CardContent>{item.pesan}</CardContent>
                        {item.disematkan && <Badge className="mx-4 mb-4 w-fit">Disematkan</Badge>}
                    </Card>
                ))}
            </div>
        </main>
    );
}
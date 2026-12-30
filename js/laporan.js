import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

import { db } from "./firebase-config.js";

export function initLaporan() {
    const periodeLaporan = document.getElementById("periodeLaporan");
    const isiLaporan = document.getElementById("isiLaporan");

    if (!periodeLaporan || !isiLaporan) return;

    async function tampilkanLaporan() {
        try {
            const snapshot = await getDocs(collection(db, "order"));

            const daftarOrder = snapshot.docs
                .map(dokumen => dokumen.data())
                .filter(order => order.statusOrder !== "DIBATALKAN");

            const sekarang = new Date();
            const periode = periodeLaporan.value;

            const awalHari = new Date(
                sekarang.getFullYear(),
                sekarang.getMonth(),
                sekarang.getDate()
            );

            const awalMinggu = new Date(awalHari);
            const hari = awalMinggu.getDay();

            awalMinggu.setDate(
                awalMinggu.getDate() - (hari === 0 ? 6 : hari - 1)
            );

            const awalBulan = new Date(
                sekarang.getFullYear(),
                sekarang.getMonth(),
                1
            );

            const orderTerpilih = daftarOrder.filter(order => {
                const tanggal = new Date(order.tanggalOrder);

                if (periode === "harian") return tanggal >= awalHari;
                if (periode === "mingguan") return tanggal >= awalMinggu;
                if (periode === "bulanan") return tanggal >= awalBulan;

                return true;
            });

            const totalOmzet = orderTerpilih.reduce(
                (total, order) =>
                    total + Number(order.nominalOrder || 0), 0
            );

            const totalBumdes = orderTerpilih.reduce(
                (total, order) =>
                    total + Number(order.bagianBumdes || 0), 0
            );

            const totalKurir = orderTerpilih.reduce(
                (total, order) =>
                    total + Number(order.bagianKurir || 0), 0
            );

            const sudahSetor = orderTerpilih
                .filter(order => order.statusSetoran === "LUNAS")
                .reduce(
                    (total, order) =>
                        total + Number(order.bagianBumdes || 0), 0
                );

            const belumSetor = totalBumdes - sudahSetor;

            const ringkasanKurir = {};

            orderTerpilih.forEach(order => {
                const nama = order.namaKurir || "Tanpa Nama";

                if (!ringkasanKurir[nama]) {
                    ringkasanKurir[nama] = {
                        jumlahOrder: 0,
                        omzet: 0,
                        bagianKurir: 0,
                        bagianBumdes: 0,
                        sudahSetor: 0,
                        belumSetor: 0
                    };
                }

                const data = ringkasanKurir[nama];

                data.jumlahOrder++;
                data.omzet += Number(order.nominalOrder || 0);
                data.bagianKurir += Number(order.bagianKurir || 0);
                data.bagianBumdes += Number(order.bagianBumdes || 0);

                if (order.statusSetoran === "LUNAS") {
                    data.sudahSetor += Number(order.bagianBumdes || 0);
                } else {
                    data.belumSetor += Number(order.bagianBumdes || 0);
                }
            });

            const rupiah = angka =>
                "Rp" + angka.toLocaleString("id-ID");

            const aman = teks =>
                String(teks ?? "").replace(/[&<>"']/g, karakter => ({
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#39;"
                })[karakter]);

            isiLaporan.innerHTML = `
                <div class="langkah-order">
                    <h3>Ringkasan Laporan</h3>
                    <p>Jumlah Order: ${orderTerpilih.length}</p>
                    <p>Total Omzet: ${rupiah(totalOmzet)}</p>
                    <p>Bagian BUMDes: ${rupiah(totalBumdes)}</p>
                    <p>Bagian Kurir: ${rupiah(totalKurir)}</p>
                    <hr>
                    <p>Sudah Disetor: ${rupiah(sudahSetor)}</p>
                    <p>Belum Disetor: ${rupiah(belumSetor)}</p>
                </div>

                <div class="langkah-order">
                    <h3>Rincian Per Kurir</h3>

                    <div style="overflow-x:auto;">
                        <table class="tabel-order">
                            <thead>
                                <tr>
                                    <th>Nama Kurir</th>
                                    <th>Jumlah Order</th>
                                    <th>Omzet</th>
                                    <th>Bagian Kurir</th>
                                    <th>Bagian BUMDes</th>
                                    <th>Sudah Setor</th>
                                    <th>Belum Setor</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${Object.entries(ringkasanKurir).map(([nama, data]) => `
                                    <tr>
                                        <td>${aman(nama)}</td>
                                        <td>${data.jumlahOrder}</td>
                                        <td>${rupiah(data.omzet)}</td>
                                        <td>${rupiah(data.bagianKurir)}</td>
                                        <td>${rupiah(data.bagianBumdes)}</td>
                                        <td>${rupiah(data.sudahSetor)}</td>
                                        <td>${rupiah(data.belumSetor)}</td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;

        } catch (error) {
            console.error("Gagal memuat laporan:", error);
            isiLaporan.innerHTML =
                "<p>Gagal mengambil laporan dari Firestore.</p>";
        }
    }

    periodeLaporan.addEventListener("change", tampilkanLaporan);

    const tombolMenuLaporan = document.querySelectorAll(
        '#menuNavigasi button[data-halaman="laporan"]'
    );

    tombolMenuLaporan.forEach(tombol => {
        tombol.addEventListener("click", tampilkanLaporan);
    });

    tampilkanLaporan();
}
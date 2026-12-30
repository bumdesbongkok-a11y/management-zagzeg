import {
    collection,
    getDocs,
    updateDoc,
    doc,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

import { db } from "./firebase-config.js";

export function initRiwayat() {
    const tombolRiwayat = document.querySelector(
        '#menuNavigasi button[data-halaman="riwayat"]'
    );

    const tabelRiwayat = document.getElementById("tabelRiwayat");

    if (!tombolRiwayat || !tabelRiwayat) return;

    tombolRiwayat.addEventListener("click", tampilkanRiwayat);

    async function tampilkanRiwayat() {
        try {
            const referensiOrder = query(
                collection(db, "order"),
                orderBy("tanggalOrder", "desc")
            );

            const snapshot = await getDocs(referensiOrder);

            const daftarOrder = snapshot.docs.map(dokumen => ({
                idDokumen: dokumen.id,
                ...dokumen.data()
            }));

            if (daftarOrder.length === 0) {
                tabelRiwayat.innerHTML = "<p>Belum ada data order.</p>";
                return;
            }

            const formatRupiah = angka =>
                "Rp" + Number(angka || 0).toLocaleString("id-ID");

            const aman = teks =>
                String(teks ?? "").replace(/[&<>"']/g, karakter => ({
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#39;"
                })[karakter]);

            tabelRiwayat.innerHTML = `
                <table class="tabel-order">
                    <thead>
                        <tr>
                            <th>No.</th>
                            <th>Tanggal</th>
                            <th>Pelanggan</th>
                            <th>Layanan</th>
                            <th>Kurir</th>
                            <th>Omzet</th>
                            <th>BUMDes</th>
                            <th>Kurir</th>
                            <th>Status</th>
                            <th>Tindakan</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${daftarOrder.map((order, index) => {
                            const status = order.statusOrder === "DIBATALKAN"
                                ? "DIBATALKAN"
                                : order.statusSetoran;

                            const tombolBatal =
                                order.statusSetoran === "BELUM SETOR" &&
                                order.statusOrder !== "DIBATALKAN"
                                    ? `<button type="button" class="batalkanOrder" data-id="${aman(order.idDokumen)}">Batalkan</button>`
                                    : "-";

                            return `
                                <tr>
                                    <td>${index + 1}</td>
                                    <td>${order.tanggalOrder ? new Date(order.tanggalOrder).toLocaleString("id-ID") : "-"}</td>
                                    <td>${aman(order.namaPelanggan)}</td>
                                    <td>${aman(order.jenisOrder)}</td>
                                    <td>${aman(order.namaKurir)}</td>
                                    <td>${formatRupiah(order.nominalOrder)}</td>
                                    <td>${formatRupiah(order.bagianBumdes)}</td>
                                    <td>${formatRupiah(order.bagianKurir)}</td>
                                    <td>${aman(status)}</td>
                                    <td>${tombolBatal}</td>
                                </tr>
                                ${order.statusOrder === "DIBATALKAN"
                                    ? `<tr><td colspan="10">Alasan pembatalan: ${aman(order.alasanPembatalan)}</td></tr>`
                                    : ""}
                            `;
                        }).join("")}
                    </tbody>
                </table>
            `;

            tabelRiwayat.querySelectorAll(".batalkanOrder").forEach(tombol => {
                tombol.addEventListener("click", async () => {
                    const idDokumen = tombol.dataset.id;

                    const alasan = prompt("Masukkan alasan pembatalan order:");

                    if (!alasan || !alasan.trim()) {
                        alert("Alasan pembatalan wajib diisi.");
                        return;
                    }

                    if (!confirm("Yakin ingin membatalkan order ini?")) return;

                    const order = daftarOrder.find(
                        item => item.idDokumen === idDokumen
                    );

                    if (!order) {
                        alert("Data order tidak ditemukan.");
                        return;
                    }

                    if (order.statusSetoran !== "BELUM SETOR") {
                        alert("Order yang sudah disetor tidak dapat dibatalkan.");
                        return;
                    }

                    try {
                        await updateDoc(doc(db, "order", idDokumen), {
                            statusOrder: "DIBATALKAN",
                            alasanPembatalan: alasan.trim()
                        });

                        alert("Order berhasil dibatalkan.");
                        await tampilkanRiwayat();

                    } catch (error) {
                        console.error("Gagal membatalkan order:", error);
                        alert("Gagal membatalkan order. Silakan coba lagi.");
                    }
                });
            });

        } catch (error) {
            console.error("Gagal mengambil riwayat order:", error);
            tabelRiwayat.innerHTML =
                "<p>Gagal memuat riwayat order dari Firestore.</p>";
        }
    }
}
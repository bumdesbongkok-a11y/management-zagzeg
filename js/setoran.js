import {
    collection,
    getDocs,
    doc,
    writeBatch
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

import { db } from "./firebase-config.js";

export function initSetoran() {
    const daftarSetoran = document.getElementById("daftarSetoran");

    if (!daftarSetoran) return;

    async function tampilkanSetoran() {
        try {
            const snapshot = await getDocs(collection(db, "order"));

            const orderBelumSetor = snapshot.docs
                .map(dokumen => ({
                    idDokumen: dokumen.id,
                    ...dokumen.data()
                }))
                .filter(order =>
                    order.statusSetoran === "BELUM SETOR" &&
                    order.statusOrder !== "DIBATALKAN"
                );

            if (orderBelumSetor.length === 0) {
                daftarSetoran.innerHTML =
                    "<p>Belum ada order yang perlu disetorkan.</p>";
                return;
            }

            daftarSetoran.innerHTML = `
                <h3>Order Belum Disetor (${orderBelumSetor.length})</h3>

                <div id="tabelDaftarSetoran">
                    <table class="tabel-order">
                        <thead>
                            <tr>
                                <th>Pilih</th>
                                <th>No.</th>
                                <th>Tanggal</th>
                                <th>Pelanggan</th>
                                <th>Kurir</th>
                                <th>Bagian BUMDes</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${orderBelumSetor.map((order, index) => `
                                <tr>
                                    <td>
                                        <input
                                            type="checkbox"
                                            class="pilihOrderSetoran"
                                            value="${order.idDokumen}"
                                        >
                                    </td>
                                    <td>${index + 1}</td>
                                    <td>${order.tanggalOrder
                                        ? new Date(order.tanggalOrder).toLocaleString("id-ID")
                                        : "-"
                                    }</td>
                                    <td>${order.namaPelanggan || "-"}</td>
                                    <td>${order.namaKurir || "-"}</td>
                                    <td>
                                        Rp${Number(order.bagianBumdes || 0).toLocaleString("id-ID")}
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>

                <div class="langkah-order">
                    <h3>Ringkasan Setoran</h3>

                    <p>
                        Order dipilih:
                        <strong id="jumlahOrderDipilih">0</strong>
                    </p>

                    <p>
                        Total bagian BUMDes:
                        <strong id="totalSetoranDipilih">Rp0</strong>
                    </p>

                    <div class="langkah-order">
                        <h3>Metode Setoran</h3>

                        <label for="metodeSetoran">
                            Pilih metode pembayaran
                        </label>

                        <select id="metodeSetoran">
                            <option value="">-- Pilih Metode --</option>
                            <option value="Tunai">Tunai</option>
                            <option value="DANA">DANA</option>
                        </select>

                        <button type="button" id="konfirmasiSetoran">
                            Konfirmasi Setoran
                        </button>
                    </div>
                </div>
            `;

            const kotakPilihan = daftarSetoran.querySelectorAll(
                ".pilihOrderSetoran"
            );

            function hitungSetoranDipilih() {
                const pilihan = Array.from(kotakPilihan)
                    .filter(kotak => kotak.checked);

                const total = orderBelumSetor
                    .filter(order => pilihan.some(
                        kotak => kotak.value === order.idDokumen
                    ))
                    .reduce(
                        (jumlah, order) =>
                            jumlah + Number(order.bagianBumdes || 0),
                        0
                    );

                document.getElementById("jumlahOrderDipilih").textContent =
                    pilihan.length;

                document.getElementById("totalSetoranDipilih").textContent =
                    "Rp" + total.toLocaleString("id-ID");
            }

            kotakPilihan.forEach(kotak => {
                kotak.addEventListener("change", hitungSetoranDipilih);
            });

            document.getElementById("konfirmasiSetoran")
                .addEventListener("click", async () => {
                    const pilihan = Array.from(kotakPilihan)
                        .filter(kotak => kotak.checked)
                        .map(kotak => kotak.value);

                    const metode = document.getElementById("metodeSetoran").value;

                    if (pilihan.length === 0) {
                        alert("Pilih minimal satu order terlebih dahulu.");
                        return;
                    }

                    if (!metode) {
                        alert("Pilih metode setoran terlebih dahulu.");
                        return;
                    }

                    const konfirmasi = confirm(
                        "Apakah setoran ini benar-benar sudah diterima BUMDes?"
                    );

                    if (!konfirmasi) return;

                    const tombol = document.getElementById("konfirmasiSetoran");
                    tombol.disabled = true;

                    try {
                        const batch = writeBatch(db);
                        const waktuSetoran = new Date().toISOString();

                        pilihan.forEach(idDokumen => {
                            batch.update(
                                doc(db, "order", idDokumen),
                                {
                                    statusSetoran: "LUNAS",
                                    metodeSetoran: metode,
                                    tanggalSetoran: waktuSetoran
                                }
                            );
                        });

                        await batch.commit();

                        alert("Setoran berhasil dikonfirmasi.");
                        await tampilkanSetoran();

                    } catch (error) {
                        console.error("Gagal menyimpan setoran:", error);
                        alert("Setoran gagal disimpan. Silakan periksa Firestore.");
                        tombol.disabled = false;
                    }
                });

        } catch (error) {
            console.error("Gagal mengambil data setoran:", error);
            daftarSetoran.innerHTML =
                "<p>Gagal memuat data setoran dari Firestore.</p>";
        }
    }

    const tombolMenuSetoran = document.querySelectorAll(
        '#menuNavigasi button[data-halaman="setoran"]'
    );

    tombolMenuSetoran.forEach(tombol => {
        tombol.addEventListener("click", tampilkanSetoran);
    });

    tampilkanSetoran();
}
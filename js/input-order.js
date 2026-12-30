import {
    collection,
    addDoc,
    serverTimestamp,
    getDocs
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

import { db } from "./firebase-config.js";
export function initInputOrder() {
    const formOrder = document.getElementById("formOrder");

    if (!formOrder) return;

    let dataOrder = {
	tanggalOrder: new Date().toISOString().slice(0, 10),
    namaPelanggan: "",
    jenisOrder: "",
    namaKurir: "",
	nominalOrder: 0,
	bagianBumdes: 0,
	bagianKurir: 0,
	metodeSetoran: ""
};

    tampilkanLangkahNama();

    function tampilkanLangkahNama() {
        formOrder.innerHTML = `
            <div class="langkah-order">
                <p>Langkah 1 dari 7</p>
<h3>Tanggal Order</h3>

<label for="tanggalOrder">Pilih tanggal order</label>
<input
    type="date"
    id="tanggalOrder"
    value="${dataOrder.tanggalOrder}"
>

                <label for="namaPelanggan">Nama pelanggan</label>
                <input
    type="text"
    id="namaPelanggan"
    placeholder="Masukkan nama pelanggan"
    value="${dataOrder.namaPelanggan}"
>

                <button type="button" id="lanjutOrder">
                    Lanjut
                </button>
            </div>
        `;

        document.getElementById("lanjutOrder")
            .addEventListener("click", () => {
                const nama = document
                    .getElementById("namaPelanggan")
                    .value.trim();

                if (!nama) {
                    alert("Nama pelanggan harus diisi.");
                    return;
                }

                const tanggal = document.getElementById("tanggalOrder").value;

if (!tanggal) {
    alert("Tanggal order harus diisi.");
    return;
}

dataOrder.tanggalOrder = tanggal;
dataOrder.namaPelanggan = nama;

tampilkanLangkahJenis();
            });
    }

    function tampilkanLangkahJenis() {
        formOrder.innerHTML = `
            <div class="langkah-order">
                <p>Langkah 2 dari 6</p>
                <h3>Jenis Layanan</h3>

                <label for="jenisOrder">Pilih jenis layanan</label>
                <select id="jenisOrder">
                    <option value="">-- Pilih Layanan --</option>
                    <option value="Antar barang" ${dataOrder.jenisOrder === "Antar barang" ? "selected" : ""}>Antar barang</option>
                    <option value="Antar jemput penumpang" ${dataOrder.jenisOrder === "Antar jemput penumpang" ? "selected" : ""}>Antar jemput penumpang</option>
                    <option value="Pesan dan antar" ${dataOrder.jenisOrder === "Pesan dan antar" ? "selected" : ""}>Pesan dan antar</option>
                    <option value="Cuci motor" ${dataOrder.jenisOrder === "Cuci motor" ? "selected" : ""}>Cuci motor</option>
                    <option value="Antar-jemput cucian motor" ${dataOrder.jenisOrder === "Antar-jemput cucian motor" ? "selected" : ""}>Antar-jemput cucian motor</option>
                    <option value="Layanan lainnya" ${dataOrder.jenisOrder === "Layanan lainnya" ? "selected" : ""}>Layanan lainnya</option>
                </select>
<button type="button" id="kembaliJenis">
    Kembali
</button>
                <button type="button" id="lanjutJenisOrder">
                    Lanjut
                </button>
            </div>
        `;

      document.getElementById("lanjutJenisOrder")
    .addEventListener("click", () => {
        const jenis = document
            .getElementById("jenisOrder")
            .value;

        if (!jenis) {
            alert("Silakan pilih jenis layanan.");
            return;
        }

        dataOrder.jenisOrder = jenis;

        tampilkanLangkahKurir().catch(error => {
            console.error("Gagal mengambil data kurir:", error);
            alert("Gagal memuat daftar kurir dari Firestore.");
        });
    });

document.getElementById("kembaliJenis")
    .addEventListener("click", () => {
        tampilkanLangkahNama();
    });
}
	
	async function tampilkanLangkahKurir() {
    const snapshot = await getDocs(collection(db, "kurir"));

    const daftarKurirAktif = snapshot.docs
        .map(dokumen => ({
            id: dokumen.id,
            ...dokumen.data()
        }))
        .filter(kurir => kurir.aktif);

    const opsiKurir = daftarKurirAktif.map(kurir => `
        <option value="${kurir.nama}"
            ${dataOrder.namaKurir === kurir.nama ? "selected" : ""}>
            ${kurir.nama}
        </option>
    `).join("");

    formOrder.innerHTML = `
        <div class="langkah-order">
            <p>Langkah 3 dari 7</p>
            <h3>Pilih Kurir</h3>

            <label for="namaKurir">Nama kurir</label>
            <select id="namaKurir">
                <option value="">-- Pilih Kurir --</option>
                ${opsiKurir}
            </select>

            <button type="button" id="kembaliKurir">
                Kembali
            </button>

            <button type="button" id="lanjutKurir">
                Lanjut
            </button>
        </div>
    `;

    document.getElementById("lanjutKurir")
        .addEventListener("click", () => {
            const kurir = document.getElementById("namaKurir").value;

            if (daftarKurirAktif.length === 0) {
                alert("Belum ada kurir aktif. Silakan tambahkan kurir terlebih dahulu.");
                return;
            }

            if (!kurir) {
                alert("Silakan pilih kurir.");
                return;
            }

            dataOrder.namaKurir = kurir;
            tampilkanLangkahNominal();
        });

    document.getElementById("kembaliKurir")
        .addEventListener("click", () => {
            tampilkanLangkahJenis();
        });
}


function tampilkanLangkahNominal() {
    formOrder.innerHTML = `
        <div class="langkah-order">
            <p>Langkah 4 dari 6</p>
            <h3>Nominal Order</h3>

            <label for="nominalOrder">Total pembayaran pelanggan (Rp)</label>
            <input
    type="number"
    id="nominalOrder"
    placeholder="Contoh: 10000"
    min="1"
    value="${dataOrder.nominalOrder || ""}"
>
<button type="button" id="kembaliNominal">
    Kembali
</button>
            <button type="button" id="lanjutNominal">
                Lanjut
            </button>
        </div>
    `;

    document.getElementById("lanjutNominal")
        .addEventListener("click", () => {
            const nominal = Number(
                document.getElementById("nominalOrder").value
            );

            if (!Number.isFinite(nominal) || nominal <= 0) {
                alert("Masukkan nominal order yang benar.");
                return;
            }

            dataOrder.nominalOrder = nominal;

            tampilkanLangkahPembagian();
        });
		document.getElementById("kembaliNominal")
    .addEventListener("click", () => {
        tampilkanLangkahKurir();
    });
}


function tampilkanLangkahPembagian() {
    const persenBumdes =
        dataOrder.jenisOrder === "Cuci motor" ? 50 : 20;

    dataOrder.bagianBumdes =
        dataOrder.nominalOrder * persenBumdes / 100;

    dataOrder.bagianKurir =
        dataOrder.nominalOrder - dataOrder.bagianBumdes;

    formOrder.innerHTML = `
        <div class="langkah-order">
            <p>Langkah 5 dari 6</p>
            <h3>Pembagian Hasil Order</h3>

            <p>Total Order: Rp${dataOrder.nominalOrder.toLocaleString("id-ID")}</p>

            <p>Bagian BUMDes (${persenBumdes}%): 
                Rp${dataOrder.bagianBumdes.toLocaleString("id-ID")}
            </p>

            <p>Bagian Kurir (${100 - persenBumdes}%): 
                Rp${dataOrder.bagianKurir.toLocaleString("id-ID")}
            </p>

<button type="button" id="kembaliPembagian">
    Kembali
</button>

            <button type="button" id="lanjutPembagian">
                Lanjut
            </button>
        </div>
    `;

    document.getElementById("lanjutPembagian")
        .addEventListener("click", () => {
            tampilkanLangkahSetoran();
        });
	document.getElementById("kembaliPembagian")
    .addEventListener("click", () => {
        tampilkanLangkahNominal();
    });
}



function tampilkanLangkahSetoran() {
    formOrder.innerHTML = `
        <div class="langkah-order">
            <p>Langkah 6 dari 7</p>
            <h3>Ringkasan Order</h3>

            <p>Tanggal Order: ${dataOrder.tanggalOrder}</p>
            <p>Nama Pelanggan: ${dataOrder.namaPelanggan}</p>
            <p>Jenis Layanan: ${dataOrder.jenisOrder}</p>
            <p>Nama Kurir: ${dataOrder.namaKurir}</p>

            <hr>

            <p>Total Order:
                Rp${dataOrder.nominalOrder.toLocaleString("id-ID")}
            </p>

            <p>Bagian BUMDes:
                Rp${dataOrder.bagianBumdes.toLocaleString("id-ID")}
            </p>

            <p>Bagian Kurir:
                Rp${dataOrder.bagianKurir.toLocaleString("id-ID")}
            </p>

            <hr>

            <p>Status Setoran: BELUM SETOR</p>

            <button type="button" id="kembaliSetoran">
                Kembali
            </button>

            <button type="button" id="selesaiOrder">
                Konfirmasi Order
            </button>
        </div>
    `;

    document.getElementById("selesaiOrder")
        .addEventListener("click", async () => {
            const tombol = document.getElementById("selesaiOrder");
            tombol.disabled = true;

            try {
                const orderBaru = {
                    ...dataOrder,
                    idOrder:
                        "ORD-" + Date.now() + "-" +
                        Math.random().toString(36).substring(2, 10),
                    statusOrder: "AKTIF",
                    statusSetoran: "BELUM SETOR",
                    tanggalOrder: new Date(
                        dataOrder.tanggalOrder + "T12:00:00"
                    ).toISOString(),
                    tanggalDibuat: serverTimestamp()
                };

                await addDoc(collection(db, "order"), orderBaru);

                alert("Order berhasil disimpan.");

                dataOrder = {
                    tanggalOrder: new Date().toISOString().slice(0, 10),
                    namaPelanggan: "",
                    jenisOrder: "",
                    namaKurir: "",
                    nominalOrder: 0,
                    bagianBumdes: 0,
                    bagianKurir: 0,
                    metodeSetoran: ""
                };

                tampilkanLangkahNama();

            } catch (error) {
                console.error("Gagal menyimpan order:", error);
                alert("Order gagal disimpan. Silakan periksa koneksi dan Firestore.");
                tombol.disabled = false;
            }
        });

    document.getElementById("kembaliSetoran")
        .addEventListener("click", () => {
            tampilkanLangkahPembagian();
        });
}


	
}

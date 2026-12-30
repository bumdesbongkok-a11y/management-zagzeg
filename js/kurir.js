import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    doc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

import { db } from "./firebase-config.js";
export function initKurir() {
    const tombolTambah = document.getElementById("tambahKurir");
    const daftarKurir = document.getElementById("daftarKurir");

    if (!tombolTambah || !daftarKurir) return;

    async function ambilDataKurir() {
    const referensiKurir = collection(db, "kurir");
    const snapshot = await getDocs(referensiKurir);

    return snapshot.docs.map(dokumen => ({
        id: dokumen.id,
        ...dokumen.data()
    }));
}

    async function tampilkanKurir() {
    const dataKurir = await ambilDataKurir();

        if (dataKurir.length === 0) {
            daftarKurir.innerHTML = "<p>Belum ada data kurir.</p>";
            return;
        }

        daftarKurir.innerHTML = dataKurir.map((kurir, index) => `
            <div class="langkah-order">
                <p>Kurir ${index + 1}</p>
                <h3>${kurir.nama}</h3>
                <p>Status: ${kurir.aktif ? "Aktif" : "Tidak Aktif"}</p>
				<button type="button" class="editKurir" data-id="${kurir.id}">
    Edit
</button>

<button type="button" class="ubahStatusKurir" data-id="${kurir.id}">
    ${kurir.aktif ? "Nonaktifkan" : "Aktifkan"}
</button>
            </div>
        `).join("");
		        daftarKurir.querySelectorAll(".ubahStatusKurir").forEach(tombol => {
    tombol.addEventListener("click", async () => {
        const id = tombol.dataset.id;
        const dataTerbaru = await ambilDataKurir();

                const kurir = dataTerbaru.find(item => item.id === id);

                if (!kurir) return;

                kurir.aktif = !kurir.aktif;

                await updateDoc(doc(db, "kurir", id), {
    aktif: kurir.aktif
});

await tampilkanKurir();
            });
        });
		daftarKurir.querySelectorAll(".editKurir").forEach(tombol => {
    tombol.addEventListener("click", async () => {
        const id = tombol.dataset.id;
        const dataTerbaru = await ambilDataKurir();
        const kurir = dataTerbaru.find(item => item.id === id);

        if (!kurir) return;

        const namaBaru = prompt("Ubah nama kurir:", kurir.nama);

        if (namaBaru === null) return;

        if (!namaBaru.trim()) {
            alert("Nama kurir tidak boleh kosong.");
            return;
        }

        await updateDoc(doc(db, "kurir", id), {
    nama: namaBaru.trim()
});

await tampilkanKurir();
alert("Nama kurir berhasil diperbarui.");
    });
});
    }

    tombolTambah.addEventListener("click", async () => {
        daftarKurir.innerHTML = `
            <div class="langkah-order">
                <h3>Tambah Kurir Baru</h3>

                <label for="namaKurirBaru">Nama Kurir</label>
                <input type="text" id="namaKurirBaru"
                    placeholder="Masukkan nama kurir">

                <button type="button" id="simpanKurir">Simpan Kurir</button>
                <button type="button" id="batalKurir">Batal</button>
            </div>
        `;

        document.getElementById("simpanKurir").addEventListener("click", async () => {
            const nama = document.getElementById("namaKurirBaru").value.trim();

            if (!nama) {
                alert("Nama kurir harus diisi.");
                return;
            }

            await addDoc(collection(db, "kurir"), {
    nama: nama,
    aktif: true,
    tanggalDibuat: serverTimestamp()
});

alert("Data kurir berhasil disimpan.");
await tampilkanKurir();
        });

        document.getElementById("batalKurir").addEventListener("click", tampilkanKurir);
    });

    tampilkanKurir();
}

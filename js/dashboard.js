import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

import { db } from "./firebase-config.js";

export function initDashboard() {

    async function tampilkanDashboard() {
        try {
            const snapshot = await getDocs(collection(db, "order"));

            const daftarOrder = snapshot.docs
                .map(dokumen => dokumen.data())
                .filter(order => order.statusOrder !== "DIBATALKAN");

            const totalOrder = daftarOrder.length;

            const totalOmzet = daftarOrder.reduce(
                (total, order) =>
                    total + Number(order.nominalOrder || 0), 0
            );

            const bagianBumdes = daftarOrder.reduce(
                (total, order) =>
                    total + Number(order.bagianBumdes || 0), 0
            );

            const bagianKurir = daftarOrder.reduce(
                (total, order) =>
                    total + Number(order.bagianKurir || 0), 0
            );

            const sudahDisetor = daftarOrder
                .filter(order => order.statusSetoran === "LUNAS")
                .reduce(
                    (total, order) =>
                        total + Number(order.bagianBumdes || 0), 0
                );

            const belumDisetor = bagianBumdes - sudahDisetor;

            const rupiah = angka =>
                "Rp" + angka.toLocaleString("id-ID");

            document.getElementById("totalOrder").textContent = totalOrder;
            document.getElementById("totalOmzet").textContent = rupiah(totalOmzet);
            document.getElementById("bagianBumdes").textContent = rupiah(bagianBumdes);
            document.getElementById("bagianKurir").textContent = rupiah(bagianKurir);
            document.getElementById("sudahDisetor").textContent = rupiah(sudahDisetor);
            document.getElementById("belumDisetor").textContent = rupiah(belumDisetor);

        } catch (error) {
            console.error("Gagal memuat dashboard:", error);
            alert("Gagal mengambil data dashboard dari Firestore.");
        }
    }

    const tombolMenuDashboard = document.querySelectorAll(
        '#menuNavigasi button[data-halaman="dashboard"]'
    );

    tombolMenuDashboard.forEach(tombol => {
        tombol.addEventListener("click", tampilkanDashboard);
    });

    tampilkanDashboard();
}
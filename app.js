
import { initDashboard } from "./js/dashboard.js";
import { initInputOrder } from "./js/input-order.js";
import { initRiwayat } from "./js/riwayat.js";
import { initKurir } from "./js/kurir.js";
import { initSetoran } from "./js/setoran.js";
import { initLaporan } from "./js/laporan.js";

const daftarHalaman = [
    "dashboard",
    "inputOrder",
    "riwayat",
    "kurir",
    "setoran",
    "laporan"
];

function initNavigasi() {
    const tombolMenu = document.querySelectorAll(
        "#menuNavigasi button"
    );

    tombolMenu.forEach(tombol => {
        tombol.addEventListener("click", () => {
            const halamanTujuan = tombol.dataset.halaman;

            daftarHalaman.forEach(nama => {
                const halaman = document.getElementById(nama);

                if (halaman) {
                    halaman.style.display =
                        nama === halamanTujuan ? "block" : "none";
                }
            });

            tombolMenu.forEach(btn => {
                btn.classList.remove("aktif");
            });

            tombol.classList.add("aktif");
        });
    });
}

function initAplikasi() {
    initNavigasi();
    initDashboard();
    initInputOrder();
	initRiwayat();
	initKurir();
	initSetoran();
	initLaporan();

    console.log("ZAGZEG MANAGEMENT siap.");
}

document.addEventListener("DOMContentLoaded", initAplikasi);

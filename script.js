
/* =================================
   KOPILENS JAVASCRIPT
================================= */

// NAVIGASI MENU

function showPage(pageId) {
    document.querySelectorAll(".section").forEach(section => {
        section.classList.remove("active");
    });

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.remove("active");
    });

    const target = document.getElementById(pageId);

    if (target) {
        target.classList.add("active");
    }

    const activeLink = document.querySelector(
        `.nav-link[data-page="${pageId}"]`
    );

    if (activeLink) {
        activeLink.classList.add("active");
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// KLIK MENU SIDEBAR

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", function(event) {
        event.preventDefault();
        showPage(this.dataset.page);
    });
});

// KLIK KARTU DASHBOARD

document.querySelectorAll(".clickable").forEach(card => {
    card.addEventListener("click", function() {
        showPage(this.dataset.target);
    });
});

// KLIK BUTTON NAVIGASI

document.querySelectorAll(".secondary-btn").forEach(button => {
    button.addEventListener("click", function() {
        showPage(this.dataset.target);
    });
});

// PENGATURAN BOBOT

const weightInputs = [
    document.getElementById("w1"),
    document.getElementById("w2"),
    document.getElementById("w3")
];

function getWeights() {
    return weightInputs.map(input => Number(input.value));
}

function updateWeightStatus() {
    const weights = getWeights();

    const validInputs = weights.every(weight =>
        Number.isFinite(weight) &&
        weight >= 0 &&
        weight <= 1
    );

    const total = weights.reduce((sum, weight) => sum + weight, 0);

    const valid = validInputs && Math.abs(total - 1) < 0.000001;

    document.getElementById("weightTotal").textContent =
        (total * 100).toFixed(1) + "%";

    const status = document.getElementById("weightStatus");
    const message = document.getElementById("weightMessage");

    if (valid) {
        status.textContent = "✓ Bobot Valid";
        status.className = "weight-status valid";

        message.textContent =
            "Total bobot sudah sesuai standar WSM (1,00).";
    } else {
        status.textContent = "⚠ Bobot Tidak Valid";
        status.className = "weight-status invalid";

        message.textContent =
            "Pastikan semua bobot antara 0 dan 1 serta totalnya tepat 1,00.";
    }
}

weightInputs.forEach(input => {
    input.addEventListener("input", updateWeightStatus);
});

updateWeightStatus();

// DATA ALTERNATIF

const alternatives = [
    {
        name: "Kopi Susu Dingin",
        demand: "d1",
        margin: "m1",
        investment: "i1"
    },
    {
        name: "Kopi Hitam / Americano",
        demand: "d2",
        margin: "m2",
        investment: "i2"
    },
    {
        name: "Kopi Spesial / Manual Brew",
        demand: "d3",
        margin: "m3",
        investment: "i3"
    }
];

// FUNGSI MENGAMBIL NILAI INPUT

function getValue(id) {
    return Number(document.getElementById(id).value);
}

// PERHITUNGAN WSM

document.getElementById("calculateBtn").addEventListener("click", function() {

    const weights = getWeights();

    const validWeights = weights.every(weight =>
        Number.isFinite(weight) &&
        weight >= 0 &&
        weight <= 1
    );

    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

    if (!validWeights || Math.abs(totalWeight - 1) >= 0.000001) {
        alert("Total bobot harus sama dengan 1,00. Silakan periksa kembali bobot kriteria.");
        updateWeightStatus();
        return;
    }

    // Ambil data alternatif

    const data = alternatives.map(alternative => ({
        name: alternative.name,
        demand: getValue(alternative.demand),
        margin: getValue(alternative.margin),
        investment: getValue(alternative.investment)
    }));

    // Validasi input

    const validData = data.every(item =>
        Number.isFinite(item.demand) &&
        Number.isFinite(item.margin) &&
        Number.isFinite(item.investment) &&
        item.demand >= 1 && item.demand <= 5 &&
        item.margin >= 1 && item.margin <= 5 &&
        item.investment > 0
    );

    if (!validData) {
        alert("Periksa nilai permintaan, margin, dan investasi. Pastikan semua nilai valid.");
        return;
    }

    // Nilai maksimum benefit

    const maxDemand = Math.max(...data.map(item => item.demand));
    const maxMargin = Math.max(...data.map(item => item.margin));

    // Nilai minimum cost

    const minInvestment = Math.min(
        ...data.map(item => item.investment)
    );

    // Normalisasi WSM

    const results = data.map(item => {

        const normDemand = item.demand / maxDemand;

        const normMargin = item.margin / maxMargin;

        const normInvestment = minInvestment / item.investment;

        // Nilai akhir WSM

        const score =
            (normDemand * weights[0]) +
            (normMargin * weights[1]) +
            (normInvestment * weights[2]);

        return {
            name: item.name,
            score: score,
            demand: normDemand,
            margin: normMargin,
            investment: normInvestment
        };
    });

    // Ranking dari nilai tertinggi

    results.sort((a, b) => b.score - a.score);

    // Tampilkan hasil

    let html = "";

    results.forEach((item, index) => {

        const rank = index + 1;

        html += `
            <div class="result-item ${rank === 1 ? "best" : ""}">

                <div>
                    <div class="result-rank">
                        PERINGKAT ${rank}
                        ${rank === 1 ? "🏆 TERBAIK" : ""}
                    </div>

                    <strong>${item.name}</strong>
                </div>

                <div class="result-score">
                    ${item.score.toFixed(4)}
                </div>

            </div>
        `;
    });

    document.getElementById("resultContent").innerHTML = html;

    document.getElementById("resultBox").hidden = false;

    // Simpan hasil terbaik untuk rekomendasi

    const best = results[0];

    document.getElementById("recommendationContent").innerHTML = `
        <div class="recommendation-box">

            <span class="criteria-badge benefit">
                STRATEGI PRIORITAS
            </span>

            <h2>${best.name}</h2>

            <p>
                Alternatif ini memperoleh nilai WSM tertinggi
                berdasarkan bobot dan nilai kriteria yang dimasukkan.
            </p>

            <h3>Nilai WSM: ${best.score.toFixed(4)}</h3>

            <p>
                Strategi ini menjadi pilihan prioritas dalam
                simulasi pengambilan keputusan.
            </p>

        </div>
    `;

    alert("Perhitungan WSM berhasil! Ranking strategi telah diperbarui.");
});

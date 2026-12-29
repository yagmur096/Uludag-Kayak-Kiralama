
// EKİPMAN FİYAT TARİFELERİ
const prices = {
    ski: {
        hourly: 150,
        daily: 600,
        weekly: 3000
    },
    snowboard: {
        hourly: 180,
        daily: 700,
        weekly: 3500
    },
    helmet: {
        daily: 50
    }
};

// HTML ELEMANLARI
const form = document.getElementById("rentalForm");
const customerName = document.getElementById("customerName");
const equipment = document.getElementById("equipment");
const duration = document.getElementById("duration");
const durationCount = document.getElementById("durationCount");
const durationLabel = document.getElementById("durationLabel");
const quantity = document.getElementById("quantity");
const rentalDate = document.getElementById("rentalDate");
const childDiscount = document.getElementById("childDiscount");
const calculatedPrice = document.getElementById("calculatedPrice");
const formMessage = document.getElementById("formMessage");

// TARİHİ AYARLA
function getToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

rentalDate.value = getToday();

// FİYAT HESAPLAMA
function calculatePrice() {
    console.log("Hesaplama fonksiyonu çalıştı");
    const selectedEquipment = equipment.value;
    const selectedDuration = duration.value;

    const count = Math.max(1, Number(durationCount.value) || 1);
    const itemCount = Math.max(1, Number(quantity.value) || 1);

    const equipmentPrices = prices[selectedEquipment];

    let total = 0;

    if (selectedDuration === "hourly") {
        const hourlyTotal = equipmentPrices.hourly * count;

        // Saatlik ücret günlük fiyatı aşamaz.
        total = Math.min(
            hourlyTotal,
            equipmentPrices.daily
        );

    } else if (selectedDuration === "daily") {
        total = equipmentPrices.daily * count;

    } else if (selectedDuration === "weekly") {
        total = equipmentPrices.weekly * count;
    }

    // Ekipman adedi
    total *= itemCount;

    // Çocuk indirimi
    if (childDiscount.checked) {
        total *= 0.70;
    }

    calculatedPrice.textContent =
        total.toLocaleString("tr-TR") + " ₺";

    return total;
}

// KİRALAMA TÜRÜ VE ETİKETLER
function updateDurationOptions() {
    const selectedEquipment = equipment.value;
    const equipmentPrices = prices[selectedEquipment];

    Array.from(duration.options).forEach(option => {
        option.disabled = equipmentPrices[option.value] === undefined;
    });

    if (equipmentPrices[duration.value] === undefined) {
        duration.value = "daily";
    }

    updateDurationLabel();
    calculatePrice();
}

function updateDurationLabel() {
    const labels = {
        hourly: "Saat Sayısı",
        daily: "Gün Sayısı",
        weekly: "Hafta Sayısı"
    };

    durationLabel.textContent = labels[duration.value];
}

// KİRALAMA KAYITLARI
function getRentals() {
    return JSON.parse(localStorage.getItem("uludagRentals")) || [];
}

function saveRentals(rentals) {
    localStorage.setItem("uludagRentals", JSON.stringify(rentals));
}

// GÜNLÜK İSTATİSTİKLER
function updateDashboard() {
    const rentals = getRentals();
    const today = getToday();

    const todayRentals = rentals.filter(
        rental => rental.date === today
    );

    const totalRevenue = todayRentals.reduce(
        (sum, rental) => sum + rental.total,
        0
    );

    document.getElementById("rentalCount").textContent =
        todayRentals.length;

    document.getElementById("totalRevenue").textContent =
        totalRevenue.toLocaleString("tr-TR") + " ₺";
}

// TARİH GÖSTERİMİ
document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// DEĞİŞİKLİKLERDE FİYATI GÜNCELLE
equipment.addEventListener("change", updateDurationOptions);

duration.addEventListener("change", () => {
    updateDurationLabel();
    calculatePrice();
});

durationCount.addEventListener("input", calculatePrice);
quantity.addEventListener("input", calculatePrice);
childDiscount.addEventListener("change", calculatePrice);

// FORM GÖNDERİLDİĞİNDE
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const total = calculatePrice();

    if (!rentalDate.value) {
        formMessage.textContent = "Lütfen kiralama tarihini seçin.";
        formMessage.style.color = "red";
        return;
    }

    const rental = {
        id: Date.now(),
        customer: customerName.value.trim() || "İsimsiz Müşteri",
        equipment: equipment.value,
        duration: duration.value,
        durationCount: Number(durationCount.value),
        quantity: Number(quantity.value),
        childDiscount: childDiscount.checked,
        date: rentalDate.value,
        total: total
    };

    const rentals = getRentals();
    rentals.push(rental);
    saveRentals(rentals);

    formMessage.textContent =
        "✓ Kiralama başarıyla kaydedildi!";

    formMessage.style.color = "green";

    updateDashboard();
renderRentals();
renderDailyReport();
function renderDailyReport() {
    const today = getToday();

    const todayRentals = getRentals().filter(
        rental => rental.date === today
    );

    const revenue = todayRentals.reduce(
        (sum, rental) => sum + rental.total, 0
    );

    const equipmentCounts = {};

    todayRentals.forEach(rental => {
        const name = rental.equipment;

        equipmentCounts[name] =
            (equipmentCounts[name] || 0) + rental.quantity;
    });

    const equipmentNames = {
        ski: "Kayak",
        snowboard: "Snowboard",
        helmet: "Kask"
    };

    let popular = "-";

    const entries = Object.entries(equipmentCounts);

    if (entries.length > 0) {
        entries.sort((a, b) => b[1] - a[1]);
        popular = equipmentNames[entries[0][0]];
    }

    document.getElementById("reportCount").textContent =
        todayRentals.length;

    document.getElementById("reportRevenue").textContent =
        revenue.toLocaleString("tr-TR") + " ₺";

    document.getElementById("popularEquipment").textContent =
        popular;
}

function renderRentals() {
    const rentals = getRentals();
    const tableBody = document.getElementById("rentalTableBody");

    if (!tableBody) return;

    if (rentals.length === 0) {
        tableBody.innerHTML =
            '<tr><td colspan="6">Henüz kayıt bulunmuyor.</td></tr>';
        return;
    }

    const equipmentNames = {
        ski: "Kayak Takımı",
        snowboard: "Snowboard",
        helmet: "Kask"
    };

    const durationNames = {
        hourly: "Saat",
        daily: "Gün",
        weekly: "Hafta"
    };

    tableBody.innerHTML = rentals.map(rental => `
        <tr>
            <td>${rental.customer}</td>
            <td>${equipmentNames[rental.equipment]}</td>
            <td>${rental.durationCount} ${durationNames[rental.duration]}</td>
            <td>${rental.quantity}</td>
            <td>${rental.date}</td>
            <td><strong>${rental.total.toLocaleString("tr-TR")} ₺</strong></td>
        </tr>
    `).join("");
}

    form.reset();

    rentalDate.value = getToday();
    durationCount.value = 1;
    quantity.value = 1;

    updateDurationOptions();
});

// İLK AÇILIŞ
updateDurationOptions();
updateDashboard();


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
const customerPhone = document.getElementById("customerPhone");
const deposit = document.getElementById("deposit");
const submitButton = form.querySelector(".submit-btn");
const cancelEdit = document.getElementById("cancelEdit");
const tableBody = document.getElementById("rentalTableBody");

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

// Düzenlenen kaydın numarası (yeni kayıtta null)
let editingId = null;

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

function formatMoney(value) {
    return value.toLocaleString("tr-TR") + " ₺";
}

// Kullanıcının yazdığı metni tabloda güvenle göstermek için
function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// GÜNLÜK İSTATİSTİKLER
function updateDashboard() {
    const rentals = getRentals();
    const today = getToday();

    const todayRentals = rentals.filter(rental => rental.date === today);

    const revenue = todayRentals.reduce(
        (sum, rental) => sum + rental.total, 0
    );

    // Teslim edilmemiş ekipman sayısı (tüm tarihler)
    const activeCount = rentals
        .filter(rental => !rental.returned)
        .reduce((sum, rental) => sum + rental.quantity, 0);

    document.getElementById("rentalCount").textContent = todayRentals.length;
    document.getElementById("totalRevenue").textContent = formatMoney(revenue);
    document.getElementById("activeCount").textContent = activeCount;
}

// GÜN SONU RAPORU
function renderDailyReport() {
    const today = getToday();
    const todayRentals = getRentals().filter(rental => rental.date === today);

    const revenue = todayRentals.reduce(
        (sum, rental) => sum + rental.total, 0
    );

    const counts = {};

    todayRentals.forEach(rental => {
        counts[rental.equipment] =
            (counts[rental.equipment] || 0) + rental.quantity;
    });

    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);

    document.getElementById("reportCount").textContent = todayRentals.length;
    document.getElementById("reportRevenue").textContent = formatMoney(revenue);
    document.getElementById("popularEquipment").textContent =
        entries.length > 0 ? equipmentNames[entries[0][0]] : "-";
}

// KAYIT TABLOSU
function renderRentals() {
    const rentals = getRentals();

    if (rentals.length === 0) {
        tableBody.innerHTML =
            '<tr><td colspan="9">Henüz kayıt bulunmuyor.</td></tr>';
        return;
    }

    tableBody.innerHTML = rentals.map(rental => `
        <tr>
            <td>${escapeHtml(rental.customer)}<small>${escapeHtml(rental.phone || "")}</small></td>
            <td>${equipmentNames[rental.equipment]}</td>
            <td>${rental.durationCount} ${durationNames[rental.duration]}</td>
            <td>${rental.quantity}</td>
            <td>${rental.date}</td>
            <td><strong>${formatMoney(rental.total)}</strong></td>
            <td>${formatMoney(rental.deposit || 0)}</td>
            <td>
                <button type="button" data-action="status" data-id="${rental.id}"
                    class="status-btn ${rental.returned ? "returned" : ""}"
                    title="Durumu değiştirmek için tıklayın">
                    ${rental.returned ? "Teslim edildi" : "Kirada"}
                </button>
            </td>
            <td class="actions">
                <button type="button" data-action="edit" data-id="${rental.id}">Düzenle</button>
                <button type="button" data-action="delete" data-id="${rental.id}" class="danger">İptal</button>
            </td>
        </tr>
    `).join("");
}

// FİYAT LİSTESİ
function renderPriceList() {
    document.getElementById("priceTableBody").innerHTML =
        Object.entries(prices).map(([key, price]) => `
            <tr>
                <td>${equipmentNames[key]}</td>
                ${["hourly", "daily", "weekly"].map(type =>
                    `<td>${price[type] === undefined ? "—" : formatMoney(price[type])}</td>`
                ).join("")}
            </tr>
        `).join("");
}

function refreshAll() {
    updateDashboard();
    renderRentals();
    renderDailyReport();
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

// FORMU TEMİZLE
function resetForm() {
    editingId = null;
    form.reset();
    rentalDate.value = getToday();
    submitButton.textContent = "+ Kiralamayı Kaydet";
    cancelEdit.hidden = true;
    updateDurationOptions();
}

cancelEdit.addEventListener("click", () => {
    resetForm();
    formMessage.textContent = "";
});

// FORM GÖNDERİLDİĞİNDE
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const total = calculatePrice();

    if (!rentalDate.value) {
        formMessage.textContent = "Lütfen kiralama tarihini seçin.";
        formMessage.style.color = "red";
        return;
    }

    const rentals = getRentals();
    const index = rentals.findIndex(rental => rental.id === editingId);

    const rental = {
        id: index >= 0 ? editingId : Date.now(),
        customer: customerName.value.trim() || "İsimsiz Müşteri",
        phone: customerPhone.value.trim(),
        equipment: equipment.value,
        duration: duration.value,
        durationCount: Number(durationCount.value),
        quantity: Number(quantity.value),
        childDiscount: childDiscount.checked,
        date: rentalDate.value,
        total: total,
        deposit: Number(deposit.value) || 0,
        returned: index >= 0 ? Boolean(rentals[index].returned) : false
    };

    if (index >= 0) {
        rentals[index] = rental;
    } else {
        rentals.push(rental);
    }

    saveRentals(rentals);

    formMessage.textContent = index >= 0
        ? "✓ Kayıt güncellendi!"
        : "✓ Kiralama başarıyla kaydedildi!";
    formMessage.style.color = "green";

    resetForm();
    refreshAll();
});

// TABLODAKİ BUTONLAR
tableBody.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const id = Number(button.dataset.id);
    const rentals = getRentals();
    const rental = rentals.find(item => item.id === id);
    if (!rental) return;

    if (button.dataset.action === "status") {
        rental.returned = !rental.returned;
        saveRentals(rentals);
        refreshAll();

    } else if (button.dataset.action === "delete") {
        if (!confirm(`${rental.customer} kaydı iptal edilip silinsin mi?`)) return;

        saveRentals(rentals.filter(item => item.id !== id));
        if (editingId === id) resetForm();
        refreshAll();

    } else if (button.dataset.action === "edit") {
        editingId = id;
        customerName.value =
            rental.customer === "İsimsiz Müşteri" ? "" : rental.customer;
        customerPhone.value = rental.phone || "";
        equipment.value = rental.equipment;
        duration.value = rental.duration;
        durationCount.value = rental.durationCount;
        quantity.value = rental.quantity;
        childDiscount.checked = rental.childDiscount;
        rentalDate.value = rental.date;
        deposit.value = rental.deposit || 0;

        updateDurationOptions();
        submitButton.textContent = "Değişiklikleri Kaydet";
        cancelEdit.hidden = false;
        formMessage.textContent = "";
        document.getElementById("newRental").scrollIntoView({ behavior: "smooth" });
    }
});

// İLK AÇILIŞ
updateDurationOptions();
renderPriceList();
refreshAll();

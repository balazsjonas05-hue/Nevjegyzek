
// HTML elemek kiválasztása
const contactForm = document.getElementById("contactForm");
const contactList = document.getElementById("contactList");
const searchInput = document.getElementById("searchInput");
const submitButton = document.getElementById("submitButton");
const cancelButton = document.getElementById("cancelButton");
const contactCount = document.getElementById("contactCount");

// Névjegyek betöltése a böngésző tárhelyéről
let contacts = [];

try {
    contacts = JSON.parse(localStorage.getItem("contacts")) || [];

    if (!Array.isArray(contacts)) {
        contacts = [];
    }
} catch (error) {
    contacts = [];
}

// Szerkesztés alatt álló névjegy azonosítója
let editingId = null;

// Névjegyek mentése
function saveContacts() {
    localStorage.setItem("contacts", JSON.stringify(contacts));
}

// Névjegyek megjelenítése
function displayContacts(searchText = "") {

    contactList.innerHTML = "";

    const search = searchText.toLowerCase();

    // Keresés minden fontos adatban
    const filteredContacts = contacts.filter(contact =>

        contact.name.toLowerCase().includes(search) ||
        contact.phone.includes(searchText) ||
        contact.email.toLowerCase().includes(search) ||
        contact.address.toLowerCase().includes(search)

    );

    // Névjegyek számának megjelenítése
    contactCount.textContent =
        "Összes névjegy: " + contacts.length +
        " | Találatok: " + filteredContacts.length;

    // Ha nincs találat
    if (filteredContacts.length === 0) {

        contactList.innerHTML =
            '<p class="empty-message">Nincs megjeleníthető névjegy.</p>';

        return;
    }

    // Névjegyek létrehozása
    filteredContacts.forEach(contact => {

        const card = document.createElement("div");
        card.className = "contact-card";

        const title = document.createElement("h3");
        title.textContent = contact.name;
        card.appendChild(title);

        const phone = document.createElement("p");
        phone.textContent = "Telefon: " + contact.phone;
        card.appendChild(phone);

        const email = document.createElement("p");
        email.textContent =
            "E-mail: " + (contact.email || "Nincs megadva");
        card.appendChild(email);

        const address = document.createElement("p");
        address.textContent =
            "Lakcím: " + (contact.address || "Nincs megadva");
        card.appendChild(address);

        // Szerkesztés gomb
        const editButton = document.createElement("button");
        editButton.textContent = "Szerkesztés";
        editButton.className = "edit-button";

        editButton.addEventListener("click", () => {
            editContact(contact.id);
        });

        card.appendChild(editButton);

        // Törlés gomb
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Törlés";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", () => {
            deleteContact(contact.id);
        });

        card.appendChild(deleteButton);

        contactList.appendChild(card);

    });
}

// Űrlap elküldése
contactForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const address = document.getElementById("address").value.trim();

    // Kötelező mezők ellenőrzése
    if (name === "" || phone === "") {
        alert("A név és a telefonszám megadása kötelező!");
        return;
    }

    // Meglévő névjegy módosítása
    if (editingId !== null) {

        const contact = contacts.find(item => item.id === editingId);

        if (!contact) {
            alert("A névjegy nem található!");
            return;
        }

        contact.name = name;
        contact.phone = phone;
        contact.email = email;
        contact.address = address;

        editingId = null;

    } else {

        // Új névjegy létrehozása
        const newContact = {
            id: Date.now(),
            name: name,
            phone: phone,
            email: email,
            address: address
        };

        contacts.push(newContact);
    }

    // Adatok mentése és frissítése
    saveContacts();
    displayContacts(searchInput.value);

    contactForm.reset();

    submitButton.textContent = "Névjegy mentése";
    cancelButton.hidden = true;

});

// Névjegy szerkesztése
function editContact(id) {

    const contact = contacts.find(item => item.id === id);

    if (!contact) {
        return;
    }

    document.getElementById("name").value = contact.name;
    document.getElementById("phone").value = contact.phone;
    document.getElementById("email").value = contact.email;
    document.getElementById("address").value = contact.address;

    editingId = id;

    submitButton.textContent = "Módosítás mentése";
    cancelButton.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

// Szerkesztés megszakítása
function cancelEdit() {

    editingId = null;

    contactForm.reset();

    submitButton.textContent = "Névjegy mentése";
    cancelButton.hidden = true;

}

// Mégse gomb eseménye
cancelButton.addEventListener("click", cancelEdit);

// Névjegy törlése
function deleteContact(id) {

    const confirmation = confirm(
        "Biztosan törölni szeretnéd ezt a névjegyet?"
    );

    if (!confirmation) {
        return;
    }

    contacts = contacts.filter(contact => contact.id !== id);

    // Ha éppen a törölt névjegyet szerkesztettük
    if (editingId === id) {
        cancelEdit();
    }

    saveContacts();
    displayContacts(searchInput.value);

}

// Keresés
searchInput.addEventListener("input", function() {

    displayContacts(this.value.trim());

});

// Alkalmazás indítása
displayContacts();


// ==========================================
// LOAD MENU ITEMS
// ==========================================

async function loadMenu() {

    const menuContainer = document.getElementById("menu-container");

    try {

        const response = await fetch("/api/menu");

        if (!response.ok) {
            throw new Error("Unable to load menu.");
        }

        const menuItems = await response.json();

        menuContainer.innerHTML = "";

        if (menuItems.length === 0) {
            menuContainer.innerHTML = "<p>No menu items available.</p>";
            return;
        }

        menuItems.forEach(item => {

            const menuCard = document.createElement("div");
            menuCard.className = "menu-card";

            const image = document.createElement("img");
            image.src = item.image
                ? `/images/${encodeURIComponent(item.image)}`
                : "/images/placeholder.jpg";
            image.alt = item.name;
            image.onerror = function () {
                this.style.display = "none";
            };

            const content = document.createElement("div");
            content.className = "menu-card-content";

            const name = document.createElement("h3");
            name.textContent = item.name;

            const description = document.createElement("p");
            description.textContent = item.description || "";

            const price = document.createElement("div");
            price.className = "price";
            price.textContent = `₹${Number(item.price).toFixed(2)}`;

            content.append(name, description, price);
            menuCard.append(image, content);
            menuContainer.appendChild(menuCard);

        });

    } catch (error) {

        console.error("Menu loading error:", error);

        menuContainer.textContent =
            "Unable to load menu. Please try again later.";

    }

}


// ==========================================
// SUBMIT TABLE RESERVATION
// ==========================================

const reservationForm = document.getElementById("reservation-form");

reservationForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const message = document.getElementById("reservation-message");

    const reservationData = {

        customer_name: document.getElementById("customer-name").value.trim(),

        email: document.getElementById("reservation-email").value.trim(),

        phone: document.getElementById("reservation-phone").value.trim(),

        reservation_date: document.getElementById("reservation-date").value,

        reservation_time: document.getElementById("reservation-time").value,

        guests: Number(document.getElementById("reservation-guests").value),

        special_request: document.getElementById("special-request").value.trim()

    };

    try {

        const response = await fetch("/api/reservations", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(reservationData)

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Reservation failed.");
        }

        message.textContent = result.message;
        message.style.color = "green";

        reservationForm.reset();

    } catch (error) {

        message.textContent = error.message;
        message.style.color = "red";

    }

});


// ==========================================
// SUBMIT CONTACT MESSAGE
// ==========================================

const contactForm = document.getElementById("contact-form");

contactForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const responseMessage = document.getElementById("contact-response");

    const contactData = {

        name: document.getElementById("contact-name").value.trim(),

        email: document.getElementById("contact-email").value.trim(),

        subject: document.getElementById("contact-subject").value.trim(),

        message: document.getElementById("contact-message").value.trim()

    };

    try {

        const response = await fetch("/api/contact", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(contactData)

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Message submission failed.");
        }

        responseMessage.textContent = result.message;
        responseMessage.style.color = "green";

        contactForm.reset();

    } catch (error) {

        responseMessage.textContent = error.message;
        responseMessage.style.color = "red";

    }

});


// ==========================================
// INITIALIZE WEBSITE
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    loadMenu();

});

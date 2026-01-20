const ADMIN_PASSWORD = "leaanalaratonkamarijeta2026";

let prijave = JSON.parse(localStorage.getItem("prijave")) || [];
const form = document.getElementById("karaokeForm");
const playlistEl = document.getElementById("playlist");

const guestSection = document.getElementById("guestSection");
const adminSection = document.getElementById("adminSection");
const adminLogin = document.getElementById("adminLogin");

const role = localStorage.getItem("role") || "guest";

// Ako je admin - pokaži admin sekciju
if (role === "admin") {
    adminLogin.style.display = "none";
    guestSection.style.display = "none";
    adminSection.style.display = "block";
}

// status prijava (OPEN / CLOSED)
const status = localStorage.getItem("status") || "OPEN";
document.getElementById("toggleStatusBtn").textContent =
    status === "OPEN" ? "Zatvori prijave" : "Otvori prijave";

// ADMIN login
function adminLogin() {
    const pass = document.getElementById("adminPass").value;

    if (pass === ADMIN_PASSWORD) {
        localStorage.setItem("role", "admin");
        location.reload();
    } else {
        document.getElementById("adminMsg").textContent = "❌ Kriva lozinka!";
    }
}

// Logout
function logout() {
    localStorage.setItem("role", "guest");
    location.reload();
}

// GOST prijava
form.addEventListener("submit", function(e) {
    e.preventDefault();

    // ako su prijave zatvorene
    if (localStorage.getItem("status") === "CLOSED") {
        document.getElementById("guestMsg").textContent = "Prijave su zatvorene.";
        return;
    }

    const table = document.getElementById("tableNumber").value;
    const song = document.getElementById("songName").value;

    prijave.push({ stol: table, pjesma: song });
    prikaziPlaylistu();
    form.reset();

    document.getElementById("guestMsg").textContent = "✅ Prijava poslana!";
});

// Prikaz playlist-e
function prikaziPlaylistu() {
    playlistEl.innerHTML = "";
    prijave.forEach((p, i) => {
        const li = document.createElement("li");
        li.textContent = `${i + 1}. Stol ${p.stol} – ${p.pjesma}`;

        // admin može brisati
        const btnDelete = document.createElement("button");
        btnDelete.textContent = "Obriši";
        btnDelete.style.marginLeft = "10px";
        btnDelete.onclick = () => {
            prijave.splice(i, 1);
            localStorage.setItem("prijave", JSON.stringify(prijave));
            prikaziPlaylistu();
        };
        li.appendChild(btnDelete);

        playlistEl.appendChild(li);
    });

    localStorage.setItem("prijave", JSON.stringify(prijave));

    if (prijave.length > 0) {
        const nextText = `➡️ Sljedeći: Stol ${prijave[0].stol} – ${prijave[0].pjesma}`;
        document.getElementById("next").textContent = nextText;
        localStorage.setItem("nextText", nextText);
    } else {
        const nextText = "➡️ Sljedeći: —";
        document.getElementById("next").textContent = nextText;
        localStorage.setItem("nextText", nextText);
    }
}

// Pronađi karaoke video
const API_KEY = "AIzaSyBFjKrBKDO-Ja4ezIi71sZiKuT9WW0yZxM";

async function pronadiKaraoke(pjesma) {
    const query = encodeURIComponent(pjesma + " karaoke");
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=1&q=${query}&key=${API_KEY}`;
    const res = await fetch(url);
    const data = await res.json();
    return data.items[0].id.videoId;
}

// Pusti sljedeću (samo admin)
async function pustiSljedece() {
    if (localStorage.getItem("role") !== "admin") {
        alert("Samo admin može pustiti sljedeću pjesmu!");
        return;
    }

    if (prijave.length === 0) {
        alert("Nema prijava!");
        return;
    }

    const sljedeca = prijave.shift();
    prikaziPlaylistu();

    const nowText = `🎤 Sada pjeva: Stol ${sljedeca.stol} – ${sljedeca.pjesma}`;
    document.getElementById("now").textContent = nowText;
    localStorage.setItem("nowText", nowText);

    if (prijave.length > 0) {
        const nextText = `➡️ Sljedeći: Stol ${prijave[0].stol} – ${prijave[0].pjesma}`;
        document.getElementById("next").textContent = nextText;
        localStorage.setItem("nextText", nextText);
    } else {
        const nextText = "➡️ Sljedeći: nema više prijava";
        document.getElementById("next").textContent = nextText;
        localStorage.setItem("nextText", nextText);
    }

    const videoId = await pronadiKaraoke(sljedeca.pjesma);
    document.getElementById("player").innerHTML = `
        <iframe src="https://www.youtube.com/embed/${videoId}?autoplay=1" allowfullscreen></iframe>
    `;
}

// Otvori / zatvori prijave (admin)
function toggleStatus() {
    const current = localStorage.getItem("status") || "OPEN";
    const next = current === "OPEN" ? "CLOSED" : "OPEN";
    localStorage.setItem("status", next);

    document.getElementById("toggleStatusBtn").textContent =
        next === "OPEN" ? "Zatvori prijave" : "Otvori prijave";

    alert("Status prijava je sada: " + next);
}

prikaziPlaylistu();




const tg = window.Telegram?.WebApp;

if (tg) {
  tg.ready();
  tg.expand();
}

let points = Number(localStorage.getItem("bd_points") || 0);

const today = new Date().toISOString().slice(0, 10);

function updatePoints() {
  document.getElementById("points").innerText = points;
  localStorage.setItem("bd_points", points);
}

document.getElementById("checkin").onclick = function() {
  if (localStorage.getItem("bd_checkin") === today) {
    alert("Already claimed today!");
    return;
  }

  points += 10;
  localStorage.setItem("bd_checkin", today);
  updatePoints();
  alert("10 demo points added!");
};

document.getElementById("task").onclick = function() {
  if (localStorage.getItem("bd_task") === today) {
    alert("Today's demo task already completed!");
    return;
  }

  points += 5;
  localStorage.setItem("bd_task", today);
  updatePoints();
  alert("5 demo points added!");
};

document.getElementById("referral").onclick = function() {
  alert("Referral feature coming soon!");
};

updatePoints();

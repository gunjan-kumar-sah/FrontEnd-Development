// 🎯 Raksha Bandhan Countdown
function updateCountdown() {
  const rakhiDate = new Date("August 19, 2025 00:00:00").getTime();
  const now = new Date().getTime();
  const diff = rakhiDate - now;

  if (diff < 0) {
    document.getElementById("timer").innerText = "🎉 It's Raksha Bandhan Today!";
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const secs = Math.floor((diff % (1000 * 60)) / 1000);

  document.getElementById("timer").innerText = 
    `${days}d ${hours}h ${mins}m ${secs}s`;

  setTimeout(updateCountdown, 1000);
}

updateCountdown();

// ✨ Button Animation
document.getElementById("sendRakhiBtn").addEventListener("click", () => {
  alert("Your Digital Rakhi has been sent with love! 💌");
});

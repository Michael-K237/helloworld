(function () {
  const greeting = document.getElementById("greeting");
  const form = document.getElementById("name-form");
  const input = document.getElementById("name");
  const time = document.getElementById("time");

  function partOfDay(hour) {
    if (hour < 12) return "morning";
    if (hour < 18) return "afternoon";
    return "evening";
  }

  function updateTime() {
    const now = new Date();
    time.textContent = `Good ${partOfDay(now.getHours())} — it's ${now.toLocaleTimeString()}`;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const name = input.value.trim();
    greeting.textContent = name ? `Hello, ${name}!` : "Hello, World!";
  });

  updateTime();
  setInterval(updateTime, 1000);
})();

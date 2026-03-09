window.TorimCalendar = {
  render(containerId, options) {
    const {
      year,
      month,
      activeDates = [],
      selectedDate = "",
      onSelect = () => {},
      activeClass = "active-date",
    } = options;

    const container = document.getElementById(containerId);
    container.innerHTML = "";

    const weekdays = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];
    const header = document.createElement("div");
    header.className = "calendar-grid";

    weekdays.forEach((weekday) => {
      const dayName = document.createElement("div");
      dayName.className = "weekday";
      dayName.textContent = weekday;
      header.appendChild(dayName);
    });

    container.appendChild(header);

    const grid = document.createElement("div");
    grid.className = "calendar-grid";

    const firstDay = new Date(year, month, 1).getDay();
    const jsToHebrewGridStart = (firstDay + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const activeSet = new Set(activeDates);

    for (let i = 0; i < jsToHebrewGridStart; i += 1) {
      const emptyCell = document.createElement("div");
      emptyCell.className = "day-cell";
      grid.appendChild(emptyCell);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "day-cell inner";
      button.textContent = day;

      if (activeSet.has(dateStr)) {
        button.classList.add(activeClass);
      }

      if (selectedDate === dateStr) {
        button.classList.add("selected-date");
      }

      if (activeSet.has(dateStr)) {
        button.addEventListener("click", () => onSelect(dateStr));
      } else {
        button.disabled = true;
      }

      grid.appendChild(button);
    }

    container.appendChild(grid);
  },
};
const form = document.getElementById("workoutForm");
const exerciseNameInput = document.getElementById("exerciseName");
const repsInput = document.getElementById("reps");
const weightInput = document.getElementById("weight");
const workoutList = document.getElementById("workoutList");
const emptyState = document.getElementById("emptyState");
const sessionCount = document.getElementById("sessionCount");
const totalVolume = document.getElementById("totalVolume");
const clearAllButton = document.getElementById("clearAll");

const STORAGE_KEY = "forge-fitness-workouts";

const formatNumber = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 1,
});

const workouts = loadWorkouts();
render();

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const exerciseName = exerciseNameInput.value.trim();
    const reps = Number(repsInput.value);
    const weight = Number(weightInput.value);

    if (!exerciseName || !Number.isFinite(reps) || !Number.isFinite(weight)) {
        return;
    }

    workouts.unshift({
        id: crypto.randomUUID(),
        exerciseName,
        reps,
        weight,
        createdAt: new Date().toISOString(),
    });

    saveWorkouts();
    render();
    form.reset();
    exerciseNameInput.focus();
});

clearAllButton.addEventListener("click", () => {
    workouts.length = 0;
    saveWorkouts();
    render();
});

function loadWorkouts() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveWorkouts() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts));
}

function render() {
    workoutList.innerHTML = "";

    if (workouts.length === 0) {
        emptyState.hidden = false;
    } else {
        emptyState.hidden = true;
    }

    const totalSets = workouts.length;
    const volume = workouts.reduce((sum, workout) => sum + workout.reps * workout.weight, 0);

    sessionCount.textContent = `${totalSets} workout${totalSets === 1 ? "" : "s"}`;
    totalVolume.textContent = `${formatNumber.format(volume)} lb`;

    workouts.forEach((workout) => {
        const row = document.createElement("tr");
        const volumeValue = workout.reps * workout.weight;
        const timeLabel = formatWorkoutTime(workout.createdAt);

        row.innerHTML = `
      <td><span class="workout-name">${escapeHtml(workout.exerciseName)}</span></td>
      <td>${formatNumber.format(workout.reps)}</td>
      <td>${formatNumber.format(workout.weight)} lb</td>
      <td><span class="volume-pill">${formatNumber.format(volumeValue)} lb</span></td>
      <td class="timestamp">${timeLabel}</td>
    `;

        workoutList.appendChild(row);
    });
}

function formatWorkoutTime(createdAt) {
    const date = new Date(createdAt);

    if (Number.isNaN(date.getTime())) {
        return "Just now";
    }

    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
    }).format(date);
}

function escapeHtml(value) {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

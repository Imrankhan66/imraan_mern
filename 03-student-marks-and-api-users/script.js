/* Part 1: Student marks using forEach(), filter(), map() and reduce() */
const marks = [78, 45, 32, 90, 65];

function calculateAverage(values) {
  if (values.length === 0) return 0;
  const total = values.reduce((sum, mark) => sum + mark, 0);
  return total / values.length;
}

function renderResults() {
  const passedStudents = marks.filter((mark) => mark >= 40);
  const updatedMarks = marks.map((mark) => mark + 5);

  // forEach() is used to visit every mark; collect a display string.
  const visitedMarks = [];
  marks.forEach((mark, index) => visitedMarks.push(`${index + 1}. ${mark}`));

  document.querySelector("#studentCount").textContent = marks.length;
  document.querySelector("#passedCount").textContent = passedStudents.length;
  document.querySelector("#averageMarks").textContent = calculateAverage(marks).toFixed(1).replace(/\.0$/, "");
  document.querySelector("#originalMarks").textContent = visitedMarks.join(" · ");
  document.querySelector("#passedMarks").textContent = passedStudents.join(", ");
  document.querySelector("#updatedMarks").textContent = updatedMarks.join(", ");
}

document.querySelector("#recalculateBtn").addEventListener("click", renderResults);
renderResults();

/* Part 2: Fetch API with async/await, loading state and error handling */
const fetchUsersBtn = document.querySelector("#fetchUsersBtn");
const usersContainer = document.querySelector("#usersContainer");
const statusMessage = document.querySelector("#status");

async function getUsers() {
  fetchUsersBtn.disabled = true;
  fetchUsersBtn.textContent = "Loading...";
  statusMessage.textContent = "Loading users...";
  statusMessage.classList.remove("error");
  usersContainer.replaceChildren();

  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/users");
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const users = await response.json();
    if (!Array.isArray(users)) {
      throw new Error("The API returned data in an unexpected format.");
    }

    const fragment = document.createDocumentFragment();
    users.forEach((user) => {
      const card = document.createElement("article");
      card.className = "user-card";

      const name = document.createElement("h3");
      name.textContent = user.name || "Name unavailable";

      const email = document.createElement("p");
      email.innerHTML = "<strong>Email:</strong> ";
      email.append(document.createTextNode(user.email || "Not available"));

      const phone = document.createElement("p");
      phone.innerHTML = "<strong>Phone:</strong> ";
      phone.append(document.createTextNode(user.phone || "Not available"));

      card.append(name, email, phone);
      fragment.append(card);
    });

    usersContainer.append(fragment);
    statusMessage.textContent = `${users.length} users loaded successfully.`;
  } catch (error) {
    console.error("Unable to fetch users:", error);
    statusMessage.textContent = "Unable to load users. Check your internet connection and try again.";
    statusMessage.classList.add("error");
  } finally {
    fetchUsersBtn.disabled = false;
    fetchUsersBtn.textContent = "Fetch Users";
  }
}

fetchUsersBtn.addEventListener("click", getUsers);

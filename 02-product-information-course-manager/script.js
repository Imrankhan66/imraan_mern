/* Product Information: quantity-based price calculation */
const unitPrice = 800;
const quantityInput = document.querySelector("#quantity");
const calculateBtn = document.querySelector("#calculateBtn");
const totalOutput = document.querySelector("#total");
const quantityError = document.querySelector("#quantityError");

calculateBtn.addEventListener("click", () => {
  const quantity = Number(quantityInput.value);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 25) {
    quantityError.textContent = "Enter a whole number between 1 and 25.";
    totalOutput.textContent = "Total: —";
    return;
  }
  quantityError.textContent = "";
  totalOutput.textContent = `Total: ₹${(unitPrice * quantity).toLocaleString("en-IN")}`;
});

/* Array operations requested in the assignment */
let courses = ["MERN Stack Development", "Web Development", "Database Management", "Cloud Computing"];

function renderCourses() {
  document.querySelector("#courseCount").textContent = courses.length;
  const list = document.querySelector("#courseList");
  list.replaceChildren();
  courses.forEach((course) => {
    const item = document.createElement("li");
    item.textContent = course;
    list.append(item);
  });
}

document.querySelector("#addCourseBtn").addEventListener("click", () => {
  const field = document.querySelector("#newCourse");
  const courseName = field.value.trim();
  const message = document.querySelector("#courseMessage");

  if (!courseName) {
    message.textContent = "Please enter a course name.";
    return;
  }
  if (courses.some((course) => course.toLowerCase() === courseName.toLowerCase())) {
    message.textContent = "That course is already in the list.";
    return;
  }
  courses.push(courseName);
  renderCourses();
  field.value = "";
  message.textContent = `"${courseName}" was added successfully.`;
});

renderCourses();
console.log("MERN Stack Development available:", courses.includes("MERN Stack Development"));

/* Object operations requested in the assignment */
let product = { name: "Wireless Mouse", price: 800, category: "Computer Accessories", stock: 25 };

function renderProduct() {
  document.querySelector("#objectName").textContent = product.name;
  document.querySelector("#objectPrice").textContent = product.price;
  document.querySelector("#objectBrand").textContent = product.brand ?? "Not added";
  document.querySelector("#productOutput").textContent = JSON.stringify(product, null, 2);
}
document.querySelector("#updateProductBtn").addEventListener("click", () => {
  product.price = 750;
  product.brand = "Logitech";
  renderProduct();
});
renderProduct();

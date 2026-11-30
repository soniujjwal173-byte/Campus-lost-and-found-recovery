const categories = { electronics: "Electronics", documents: "Documents & ID", books: "Books", bags: "Bags & Accessories", clothing: "Clothing", others: "Keys & Others" };
const icons = { electronics: "💻", documents: "🪪", books: "📚", bags: "🎒", clothing: "👕", others: "🔑" };
const statuses = ["reported", "review", "matched", "returned"];
const statusNames = ["Reported", "Under Review", "Matched", "Returned"];
const stepNames = ["Reported", "Review", "Matched", "Returned"];
const locations = ["Main Gate", "Library", "Cafeteria", "Block A", "Block B", "Block C", "Hostel", "Sports Ground", "Parking Area", "Other"];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const sampleItems = [
  { id: "LF-1001", type: "lost",  name: "Blue Laptop Backpack",     category: "bags",        location: "Library",            date: "2026-10-02", status: "review",   description: "Navy blue backpack with a laptop inside and a small panda keychain." },
  { id: "LF-1002", type: "found", name: "Student ID Card",          category: "documents",   location: "Main Gate",          date: "2026-10-03", status: "matched",  description: "College ID card of a second-year B.Tech student, found near the security desk." },
  { id: "LF-1003", type: "lost",  name: "Wireless Earbuds",         category: "electronics", location: "Cafeteria",          date: "2026-10-04", status: "reported", description: "White earbuds in a black charging case with a scratch on the lid." },
  { id: "LF-1004", type: "found", name: "Scientific Calculator",    category: "electronics", location: "Block B, Exam Hall", date: "2026-10-05", status: "returned", description: "Black scientific calculator left on a desk after the internal exam." },
  { id: "LF-1005", type: "found", name: "Bunch of Keys",            category: "others",      location: "Parking Area",       date: "2026-10-06", status: "review",   description: "Three keys on a ring with a red tag, found near the two-wheeler parking." },
  { id: "LF-1006", type: "lost",  name: "Data Structures Textbook", category: "books",       location: "Block C, Room 204",  date: "2026-10-07", status: "reported", description: "Green hardcover textbook with the owner's name written on the first page." },
  { id: "LF-1007", type: "found", name: "Grey Hoodie",              category: "clothing",    location: "Sports Ground",      date: "2026-10-08", status: "returned", description: "Grey zip-up hoodie, size M, left on the bleachers after practice." },
  { id: "LF-1008", type: "lost",  name: "Silver Wrist Watch",       category: "bags",        location: "Gym",                date: "2026-10-09", status: "reported", description: "Silver analog watch with a metal strap and a cracked corner on the dial." }
];

let items = [];

const searchBox = document.getElementById("search");
const filterCat = document.getElementById("filter-category");
const filterType = document.getElementById("filter-type");
const filterStatus = document.getElementById("filter-status");
const reportForm = document.getElementById("report-form");
const reportAlert = document.getElementById("report-alert");
const updateForm = document.getElementById("update-form");
const updateAlert = document.getElementById("update-alert");

function saveData() {
  localStorage.setItem("lostFoundItems", JSON.stringify(items));
}

function loadData() {
  const saved = localStorage.getItem("lostFoundItems");
  if (saved !== null) {
    items = JSON.parse(saved);
  } else {
    items = sampleItems;
    saveData();
  }
}

function count(field, value) {
  let n = 0;
  for (let i = 0; i < items.length; i++) {
    if (items[i][field] === value) {
      n = n + 1;
    }
  }
  return n;
}

function safeText(text) {
  return String(text).split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;");
}

function formatDate(isoDate) {
  const parts = isoDate.split("-");
  return parts[2] + " " + months[parts[1] - 1] + " " + parts[0];
}
function makeNewId() {
  let highest = 1000;
  for (let i = 0; i < items.length; i++) {
    const number = Number(items[i].id.substring(3));
    if (number > highest) {
      highest = number;
    }
  }
  return "LF-" + (highest + 1);
}

function showMessage(box, type, text) {
  box.className = "alert " + type;
  box.textContent = text;
  box.scrollIntoView();
}

function hideMessage(box) {
  box.className = "alert";
}

function makeStat(icon, number, label, color) {
  return '<div class="stat ' + color + '"><span>' + icon + "</span><b>" + number + "</b><small>" + label + "</small></div>";
}

function makeBar(label, number, total, color) {
  let percent = 0;
  if (total > 0) {
    percent = number * 100 / total;
  }
  return "<li><span>" + label + '</span><i><em class="' + color + '" style="width:' + percent + '%"></em></i><b>' + number + "</b></li>";
}

function showDashboard() {
  const total = items.length;
  const returned = count("status", "returned");

  document.getElementById("stats").innerHTML =
    makeStat("📋", total, "Total Reports", "") +
    makeStat("😟", count("type", "lost"), "Lost Items", "red") +
    makeStat("😊", count("type", "found"), "Found Items", "green") +
    makeStat("⏳", total - returned, "Pending Recovery", "orange") +
    makeStat("✅", returned, "Returned", "teal");

  let categoryHtml = "";
  for (let key in categories) {
    categoryHtml = categoryHtml + makeBar(categories[key], count("category", key), total, "");
  }
  document.getElementById("category-bars").innerHTML = categoryHtml;

  let statusHtml = "";
  for (let i = 0; i < statuses.length; i++) {
    let color = "";
    if (statuses[i] === "returned") {
      color = "green-bar";
    }
    statusHtml = statusHtml + makeBar(statusNames[i], count("status", statuses[i]), total, color);
  }
  document.getElementById("status-bars").innerHTML = statusHtml;

  let rate = 0;
  if (total > 0) {
    rate = Math.round(returned * 100 / total);
  }
  document.getElementById("recovery-rate").textContent = "Recovery rate: " + rate + "% (" + returned + " of " + total + " items returned)";
}

function makeCard(item) {
  const now = statuses.indexOf(item.status);

  let steps = "";
  for (let i = 0; i < stepNames.length; i++) {
    let css = "";
    if (i <= now) {
      css = "done";
    }
    steps = steps + '<li class="' + css + '">' + stepNames[i] + "</li>";
  }

  let typeName = "Found";
  if (item.type === "lost") {
    typeName = "Lost";
  }

  return '<article class="item ' + item.type + '">' +
           '<div class="top"><span class="icon">' + icons[item.category] + '</span><span class="tag ' + item.type + '">' + typeName + "</span></div>" +
           "<h3>" + safeText(item.name) + "</h3>" +
           '<ul class="meta">' +
             "<li><b>ID:</b> " + item.id + "</li>" +
             "<li><b>Category:</b> " + categories[item.category] + "</li>" +
             "<li><b>Location:</b> " + safeText(item.location) + "</li>" +
             "<li><b>Date:</b> " + formatDate(item.date) + "</li>" +
           "</ul>" +
           '<p class="desc">' + safeText(item.description) + "</p>" +
           '<span class="badge ' + item.status + '">' + statusNames[now] + "</span>" +
           '<ol class="steps">' + steps + "</ol>" +
         "</article>";
}

function showItems() {
  const text = searchBox.value.trim().toLowerCase();
  let html = "";
  let shown = 0;

  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i];
    const words = (item.id + " " + item.name + " " + item.location + " " + item.description).toLowerCase();

    const matchSearch = text === "" || words.indexOf(text) !== -1;
    const matchCat = filterCat.value === "" || filterCat.value === item.category;
    const matchType = filterType.value === "" || filterType.value === item.type;
    const matchStatus = filterStatus.value === "" || filterStatus.value === item.status;

    if (matchSearch && matchCat && matchType && matchStatus) {
      html = html + makeCard(item);
      shown = shown + 1;
    }
  }
  document.getElementById("item-grid").innerHTML = html;
  document.getElementById("result-count").textContent = "Showing " + shown + " of " + items.length + " items";
}

function showAll() {
  showDashboard();
  showItems();
}

function submitReport(event) {
  event.preventDefault();
  const f = reportForm.elements;

  const newItem = {
    id: makeNewId(),
    type: f.report_type.value,
    name: f.item_name.value.trim(),
    category: f.category.value,
    location: f.location.value,
    date: f.date.value,
    description: f.description.value.trim(),
    status: "reported",
    reporter: { name: f.full_name.value.trim(), collegeId: f.college_id.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim() }
  };

  items.push(newItem);
  saveData();
  showAll();
  reportForm.reset();
  showMessage(reportAlert, "success", "Report submitted successfully! Your reference ID is " + newItem.id + ". Keep it to follow the progress.");
}

function submitUpdate(event) {
  event.preventDefault();
  const f = updateForm.elements;
  const id = f.item_id.value.trim().toUpperCase();
  const newStatus = f.new_status.value;

  let item = null;
  for (let i = 0; i < items.length; i++) {
    if (items[i].id === id) {
      item = items[i];
    }
  }
  if (item === null) {
    showMessage(updateAlert, "error", "No record found with Item ID " + id + ". Check the ID shown on the item card.");
    return;
  }

  const oldIndex = statuses.indexOf(item.status);
  const newIndex = statuses.indexOf(newStatus);
  if (newIndex <= oldIndex) {
    showMessage(updateAlert, "error", "Item " + id + " is already at " + statusNames[oldIndex] + ". Choose a later status.");
    return;
  }

  item.status = newStatus;
  if (item.history === undefined) {
    item.history = [];
  }
  item.history.push({ status: newStatus, by: f.updated_by.value.trim(), email: f.update_email.value.trim(), remarks: f.remarks.value.trim() });

  saveData();
  showAll();
  updateForm.reset();
  showMessage(updateAlert, "success", "Status updated successfully! Item " + id + " moved from " + statusNames[oldIndex] + " to " + statusNames[newIndex] + ".");
}


for (let key in categories) {
  const option = '<option value="' + key + '">' + categories[key] + "</option>";
  filterCat.innerHTML += option;
  reportForm.elements.category.innerHTML += option;
}
for (let i = 0; i < locations.length; i++) {
  reportForm.elements.location.innerHTML += "<option>" + locations[i] + "</option>";
}

searchBox.addEventListener("input", showItems);
filterCat.addEventListener("change", showItems);
filterType.addEventListener("change", showItems);
filterStatus.addEventListener("change", showItems);
reportForm.addEventListener("submit", submitReport);
updateForm.addEventListener("submit", submitUpdate);
reportForm.addEventListener("input", function () { hideMessage(reportAlert); });
updateForm.addEventListener("input", function () { hideMessage(updateAlert); });


reportForm.elements.date.max = new Date().toLocaleDateString("en-CA");

loadData();
showAll();

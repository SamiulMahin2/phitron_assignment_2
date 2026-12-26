const API = "https://www.thecocktaildb.com/api/json/v1/1/search.php";
const MAX_GROUP = 7;

const $ = (id) => document.getElementById(id);
const group = new Map(); // drink id -> drink name
let shown = [];          // drinks currently on screen
let latestRequest = 0;   // ignores slow, outdated responses

// Creates an element; textContent keeps API text from being read as HTML
function make(tag, className = "", text = "") {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
}

function loadDrinks(params, limit) {
  const request = ++latestRequest;
  shown = [];
  $("drinks").replaceChildren();
  $("status").textContent = "Loading drinks…";

  fetch(`${API}?${new URLSearchParams(params)}`)
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((data) => {
      if (request !== latestRequest) return;
      // The API returns null (or a message) when nothing matches
      shown = Array.isArray(data.drinks) ? data.drinks.slice(0, limit) : [];
      $("status").textContent = shown.length ? "" : "Not found. Try another drink name.";
      renderDrinks();
    })
    .catch(() => {
      if (request !== latestRequest) return;
      $("status").textContent = "Couldn’t load drinks. Check your connection and search again.";
    });
}

function renderDrinks() {
  const cards = shown.map((drink) => {
    const col = make("div", "col");
    const card = make("article", "drink h-100 d-flex flex-column");

    const img = make("img");
    img.src = `${drink.strDrinkThumb}/medium`;
    img.alt = drink.strDrink;
    img.loading = "lazy";

    const body = make("div", "p-3 d-flex flex-column flex-grow-1");
    const instructions = drink.strInstructions || "No instructions";
    const short = instructions.length > 15 ? `${instructions.slice(0, 15)}…` : instructions;

    const actions = make("div", "d-flex flex-wrap gap-2 mt-auto");
    const added = group.has(drink.idDrink);
    const addBtn = make("button", "btn btn-sm btn-main", added ? "Added" : "Add to group");
    addBtn.disabled = added;
    addBtn.addEventListener("click", () => addToGroup(drink));

    const detailsBtn = make("button", "btn btn-sm btn-outline-secondary", "Details");
    detailsBtn.addEventListener("click", () => showDetails(drink));

    actions.append(addBtn, detailsBtn);
    body.append(
      make("h3", "h6", drink.strDrink),
      make("p", "small text-secondary mb-1", `Category: ${drink.strCategory || "Unknown"}`),
      make("p", "small", `Instructions: ${short}`),
      actions
    );
    card.append(img, body);
    col.append(card);
    return col;
  });

  $("drinks").replaceChildren(...cards);
}

function addToGroup(drink) {
  if (group.size >= MAX_GROUP) {
    alert(`You can’t add more than ${MAX_GROUP} drinks to a group.`);
    return;
  }
  group.set(drink.idDrink, drink.strDrink);
  renderGroup();
  renderDrinks();
}

function renderGroup() {
  const items = [...group].map(([id, name]) => {
    const li = make("li");
    const row = make("div", "d-flex justify-content-between align-items-center gap-2");
    const remove = make("button", "btn-close small");
    remove.setAttribute("aria-label", `Remove ${name}`);
    remove.addEventListener("click", () => {
      group.delete(id);
      renderGroup();
      renderDrinks();
    });
    row.append(make("span", "", name), remove);
    li.append(row);
    return li;
  });

  $("group-list").replaceChildren(...items);
  $("count").textContent = group.size;
  $("empty").hidden = group.size > 0;
}

function showDetails(drink) {
  // Ingredients are stored as 15 separate numbered fields
  const ingredients = [];
  for (let i = 1; i <= 15; i++) {
    const item = drink[`strIngredient${i}`];
    if (!item) continue;
    const measure = drink[`strMeasure${i}`] || "";
    ingredients.push(`${measure} ${item}`.trim());
  }

  const details = [
    ["Category", drink.strCategory],
    ["Type", drink.strAlcoholic],
    ["Glass", drink.strGlass],
    ["IBA class", drink.strIBA],
    ["Tags", drink.strTags],
    ["Ingredients", ingredients.join(", ")],
    ["Instructions", drink.strInstructions]
  ];

  $("details-title").textContent = drink.strDrink;
  $("details-img").src = `${drink.strDrinkThumb}/medium`;
  $("details-img").alt = drink.strDrink;
  $("details-list").replaceChildren(
    ...details.flatMap(([label, value]) => [
      make("dt", "col-sm-4", label),
      make("dd", "col-sm-8", value || "Not listed")
    ])
  );

  bootstrap.Modal.getOrCreateInstance($("details")).show();
}

$("search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("search-input").value.trim();
  if (name) {
    loadDrinks({ s: name });
  } else {
    loadDrinks({ f: "a" }, 10); // empty search restores the default list
  }
});

// First visit: 10 drinks
loadDrinks({ f: "a" }, 10);
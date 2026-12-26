let drinksContainer = document.getElementById("drinks");
let groupContainer = document.getElementById("group-list");
let statusText = document.getElementById("status");
let detailsModal = new bootstrap.Modal(document.getElementById("details"));

let apiUrl = "https://www.thecocktaildb.com/api/json/v1/1/search.php";
let allDrinks = [];   //drinks showing on the screen
let groupDrinks = []; //drinks added to the group
let searchNumber = 0; //to ignore the result of an old search

//preloader
let preLoader = () => {
    drinksContainer.innerHTML = "";
    statusText.innerText = "Loading drinks…";
}

//load drinks
let loadDrinks = (url, limit) => {
    preLoader();
    searchNumber++;
    let currentSearch = searchNumber;

    fetch(url)
        .then(res => res.json())
        .then(data => {
            if (currentSearch !== searchNumber) return;

            if (Array.isArray(data.drinks)) {
                allDrinks = data.drinks.slice(0, limit);
                statusText.innerText = "";
            } else {
                allDrinks = [];
                statusText.innerText = "Not found. Try another drink name.";
            }
            showDrinks();
        })
        .catch(() => {
            if (currentSearch !== searchNumber) return;
            statusText.innerText = "Couldn’t load drinks. Check your connection and search again.";
        })
}

//load default 10 drinks
let loadDefaultDrinks = () => {
    loadDrinks(`${apiUrl}?f=a`, 10);
}

//show drinks
let showDrinks = () => {
    drinksContainer.innerHTML = "";
    allDrinks.forEach(drink => {
        let instructions = drink.strInstructions || "No instructions";
        if (instructions.length > 15) {
            instructions = instructions.slice(0, 15) + "…";
        }

        let isAdded = groupDrinks.find(item => item.idDrink === drink.idDrink);

        drinksContainer.innerHTML += `
            <div class="col">
                <div class="drink h-100 d-flex flex-column">
                    <img src="${drink.strDrinkThumb}/medium" alt="${drink.strDrink}">
                    <div class="p-3 d-flex flex-column flex-grow-1">
                        <h3 class="h6">${drink.strDrink}</h3>
                        <p class="small text-secondary mb-1">Category: ${drink.strCategory}</p>
                        <p class="small">Instructions: ${instructions}</p>
                        <div class="d-flex flex-wrap gap-2 mt-auto">
                            <button id="${drink.idDrink}" class="add-btn btn btn-sm btn-main" ${isAdded ? "disabled" : ""}>${isAdded ? "Added" : "Add to group"}</button>
                            <button id="${drink.idDrink}" class="details-btn btn btn-sm btn-outline-secondary">Details</button>
                        </div>
                    </div>
                </div>
            </div>
        `
    })
}

//add to group and details buttons functionality
drinksContainer.addEventListener("click", (event) => {
    let drink = allDrinks.find(item => item.idDrink === event.target.id);

    if (event.target.classList.contains("add-btn")) {
        addToGroup(drink);
    }
    if (event.target.classList.contains("details-btn")) {
        showDrinkDetails(drink);
    }
})

//add to group
let addToGroup = (drink) => {
    if (groupDrinks.length >= 7) {
        alert("You can’t add more than 7 drinks to a group.");
        return;
    }
    groupDrinks.push(drink);
    showGroup();
    showDrinks();
}

//show group
let showGroup = () => {
    groupContainer.innerHTML = "";
    groupDrinks.forEach(drink => {
        groupContainer.innerHTML += `
            <li>
                <div class="d-flex justify-content-between align-items-center gap-2">
                    <span>${drink.strDrink}</span>
                    <button id="${drink.idDrink}" class="remove-btn btn-close small" aria-label="Remove"></button>
                </div>
            </li>
        `
    })
    document.getElementById("count").innerText = groupDrinks.length;
    document.getElementById("empty").hidden = groupDrinks.length > 0;
}

//remove from group
groupContainer.addEventListener("click", (event) => {
    if (event.target.classList.contains("remove-btn")) {
        groupDrinks = groupDrinks.filter(item => item.idDrink !== event.target.id);
        showGroup();
        showDrinks();
    }
})

//show drink details
let showDrinkDetails = (drink) => {
    let ingredients = [];
    for (let i = 1; i <= 15; i++) {
        let ingredient = drink[`strIngredient${i}`];
        let measure = drink[`strMeasure${i}`] || "";
        if (ingredient) {
            ingredients.push(`${measure} ${ingredient}`.trim());
        }
    }

    document.getElementById("details-title").innerText = drink.strDrink;
    document.getElementById("details-img").src = `${drink.strDrinkThumb}/medium`;
    document.getElementById("details-img").alt = drink.strDrink;
    document.getElementById("details-list").innerHTML = `
        <dt class="col-sm-4">Category</dt>
        <dd class="col-sm-8">${drink.strCategory}</dd>
        <dt class="col-sm-4">Type</dt>
        <dd class="col-sm-8">${drink.strAlcoholic || "Not listed"}</dd>
        <dt class="col-sm-4">Glass</dt>
        <dd class="col-sm-8">${drink.strGlass || "Not listed"}</dd>
        <dt class="col-sm-4">IBA class</dt>
        <dd class="col-sm-8">${drink.strIBA || "Not listed"}</dd>
        <dt class="col-sm-4">Tags</dt>
        <dd class="col-sm-8">${drink.strTags || "Not listed"}</dd>
        <dt class="col-sm-4">Ingredients</dt>
        <dd class="col-sm-8">${ingredients.join(", ")}</dd>
        <dt class="col-sm-4">Instructions</dt>
        <dd class="col-sm-8">${drink.strInstructions || "Not listed"}</dd>
    `;
    detailsModal.show();
}

//search drinks
document.getElementById("search-form").addEventListener("submit", (event) => {
    event.preventDefault();
    let searchText = document.getElementById("search-input").value.trim();

    if (searchText) {
        loadDrinks(`${apiUrl}?s=${encodeURIComponent(searchText)}`);
    } else {
        loadDefaultDrinks();
    }
})

loadDefaultDrinks();
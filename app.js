var API_ALL_URL = "https://dummyjson.com/recipes?limit=100";
var API_SEARCH_URL = "https://dummyjson.com/recipes/search?q=";

var searchForm = document.getElementById("searchForm");
var searchInput = document.getElementById("searchInput");
var message = document.getElementById("message");
var results = document.getElementById("results");
var categoriesBox = document.getElementById("categories");
var detailsBox = document.getElementById("details");
var allRecipes = [];
var shownRecipes = [];
var activeCategory = "All";

function setMessage(text) {
  message.textContent = text;
}

function getText(value) {
  if (value === undefined || value === null || value === "") {
    return "Not available";
  }
  return value;
}

function getCategory(recipe) {
  if (recipe.mealType && recipe.mealType.length > 0) {
    return recipe.mealType[0];
  }
  return "Other";
}

function createRecipeCard(recipe, index) {
  var image = getText(recipe.image);
  var name = getText(recipe.name);
  var category = getText(getCategory(recipe));
  var cuisine = getText(recipe.cuisine);
  var rating = getText(recipe.rating);

  return (
    '<div class="card" data-index="' + index + '">' +
    '<img src="' + image + '" alt="' + name + '">' +
    '<div class="card-body">' +
    "<h3>" + name + "</h3>" +
    '<p class="small-text">Category: ' + category + "</p>" +
    '<p class="small-text">Cuisine: ' + cuisine + "</p>" +
    '<p class="small-text">Rating: ' + rating + "</p>" +
    "</div>" +
    "</div>"
  );
}

function renderRecipes(list) {
  var html = "";
  var i;

  for (i = 0; i < list.length; i = i + 1) {
    html = html + createRecipeCard(list[i], i);
  }

  if (!html) {
    html = "<p>No recipes to show.</p>";
  }
  results.innerHTML = html;
}

function renderCategories(list) {
  var categoryMap = {};
  var categoryList = ["All"];
  var i;
  var category;
  var html = "";

  for (i = 0; i < list.length; i = i + 1) {
    category = getCategory(list[i]);
    if (!categoryMap[category]) {
      categoryMap[category] = true;
      categoryList.push(category);
    }
  }

  for (i = 0; i < categoryList.length; i = i + 1) {
    html =
      html +
      '<button class="cat-btn' + (categoryList[i] === activeCategory ? " active" : "") + '" data-category="' + categoryList[i] + '">' +
      categoryList[i] +
      "</button>";
  }

  categoriesBox.innerHTML = html;
}

function buildListHtml(items) {
  var html = "";
  var i;
  if (items && items.length > 0) {
    for (i = 0; i < items.length; i = i + 1) {
      html = html + "<li>" + items[i] + "</li>";
    }
  } else {
    html = "<li>Not available</li>";
  }
  return html;
}

function showDefaultDetails() {
  detailsBox.className = "details";
  detailsBox.innerHTML = "<h2>Recipe Details</h2><p class=\"small-text\">Click any recipe card to see details.</p>";
}

function showRecipeDetailsOnly(recipe) {
  var image = getText(recipe.image);
  var name = getText(recipe.name);
  var cuisine = getText(recipe.cuisine);
  var difficulty = getText(recipe.difficulty);
  var rating = getText(recipe.rating);
  var prepTime = getText(recipe.prepTimeMinutes);
  var cookTime = getText(recipe.cookTimeMinutes);
  var servings = getText(recipe.servings);
  var calories = getText(recipe.caloriesPerServing);
  var ingredients = buildListHtml(recipe.ingredients);
  var instructions = buildListHtml(recipe.instructions);

  detailsBox.className = "details details-full";
  detailsBox.innerHTML =
    '<button id="backBtn" class="back-btn" type="button">Back to recipes</button>' +
    "<h2>" + name + "</h2>" +
    '<img src="' + image + '" alt="' + name + '">' +
    '<p class="small-text">Category: ' + getText(getCategory(recipe)) + "</p>" +
    '<p class="small-text">Cuisine: ' + cuisine + "</p>" +
    '<p class="small-text">Difficulty: ' + difficulty + "</p>" +
    '<p class="small-text">Rating: ' + rating + "</p>" +
    '<p class="small-text">Prep Time: ' + prepTime + " mins</p>" +
    '<p class="small-text">Cook Time: ' + cookTime + " mins</p>" +
    '<p class="small-text">Servings: ' + servings + "</p>" +
    '<p class="small-text">Calories/Serving: ' + calories + "</p>" +
    "<h3>Ingredients</h3>" +
    '<ul class="list">' + ingredients + "</ul>" +
    "<h3>Instructions</h3>" +
    '<ol class="list">' + instructions + "</ol>";

  results.style.display = "none";
  categoriesBox.style.display = "none";
  setMessage('Showing details for "' + name + '".');
}

function showRecipeList() {
  results.style.display = "grid";
  categoriesBox.style.display = "block";
  showDefaultDetails();
  setMessage("Showing " + shownRecipes.length + " recipe(s) in " + activeCategory + ".");
}

function applyCategoryFilter(category) {
  var filtered = [];
  var i;
  activeCategory = category;

  if (category === "All") {
    shownRecipes = allRecipes.slice();
  } else {
    for (i = 0; i < allRecipes.length; i = i + 1) {
      if (getCategory(allRecipes[i]) === category) {
        filtered.push(allRecipes[i]);
      }
    }
    shownRecipes = filtered;
  }

  renderCategories(allRecipes);
  renderRecipes(shownRecipes);
  showRecipeList();
}

function loadRecipes(url, successMessage) {
  var xhr = new XMLHttpRequest();
  setMessage("Loading...");

  xhr.open("GET", url, true);
  xhr.onreadystatechange = function () {
    var data;
    if (xhr.readyState !== 4) {
      return;
    }

    if (xhr.status >= 200 && xhr.status < 300) {
      data = JSON.parse(xhr.responseText);

      if (!data.recipes || data.recipes.length === 0) {
        setMessage("No recipes found.");
        return;
      }

      allRecipes = data.recipes;
      shownRecipes = data.recipes.slice();
      activeCategory = "All";
      renderCategories(allRecipes);
      renderRecipes(shownRecipes);
      showRecipeList();
      setMessage(successMessage + " " + shownRecipes.length + " recipe(s).");
    } else {
      setMessage("Error loading recipes.");
    }
  };

  xhr.onerror = function () {
    setMessage("Network error. Please check your internet.");
  };

  xhr.send();
}

function searchRecipes(query) {
  var url = API_SEARCH_URL + encodeURIComponent(query);
  loadRecipes(url, "Found");
}

searchForm.addEventListener("submit", function (event) {
  var query = searchInput.value.trim();
  event.preventDefault();

  if (!query) {
    setMessage("Please enter a recipe name.");
    return;
  }

  searchRecipes(query);
});

categoriesBox.addEventListener("click", function (event) {
  var category = event.target.getAttribute("data-category");
  if (!category) {
    return;
  }
  applyCategoryFilter(category);
});

results.addEventListener("click", function (event) {
  var card = event.target;
  var index;

  while (card && card !== results) {
    if (card.className && (" " + card.className + " ").indexOf(" card ") !== -1) {
      break;
    }
    card = card.parentNode;
  }

  if (!card || card === results) {
    return;
  }

  index = Number(card.getAttribute("data-index"));
  if (shownRecipes[index]) {
    showRecipeDetailsOnly(shownRecipes[index]);
  }
});

detailsBox.addEventListener("click", function (event) {
  if (event.target && event.target.id === "backBtn") {
    showRecipeList();
  }
});

loadRecipes(API_ALL_URL, "Loaded");

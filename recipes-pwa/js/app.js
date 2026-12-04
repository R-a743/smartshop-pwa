const API_URL = "https://dummyjson.com/recipes?limit=50";

const recipeList = document.getElementById("recipeList");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const refreshBtn = document.getElementById("refreshBtn");
const message = document.getElementById("message");
const detailView = document.getElementById("detailView");
const recipeDetail = document.getElementById("recipeDetail");
const backBtn = document.getElementById("backBtn");

let recipes = [];

async function fetchRecipes() {
    message.textContent = "Tarifler yükleniyor...";
    recipeList.innerHTML = "";

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Tarifler alınamadı.");
        }

        const data = await response.json();
        recipes = data.recipes;

        createCategories();
        displayRecipes(recipes);

        message.textContent = `${recipes.length} tarif bulundu.`;
    } catch (error) {
        message.textContent = "Tarifler yüklenirken hata oluştu.";
        console.error("API Hatası:", error);
    }
}

function createCategories() {
    const categories = [
        ...new Set(recipes.map(recipe => recipe.cuisine))
    ];

    categoryFilter.innerHTML =
        '<option value="">Tüm kategoriler</option>';

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
}

function displayRecipes(recipeData) {
    recipeList.innerHTML = "";

    if (recipeData.length === 0) {
        message.textContent = "Aradığınız tarif bulunamadı.";
        return;
    }

    recipeData.forEach(recipe => {
        const card = document.createElement("article");
        card.className = "recipe-card";

        card.innerHTML = `
            <img src="${recipe.image}" alt="${recipe.name}">
            <div class="recipe-card-content">
                <h3>${recipe.name}</h3>
                <p>🌍 ${recipe.cuisine}</p>
                <p>⏱️ ${recipe.prepTimeMinutes + recipe.cookTimeMinutes} dakika</p>
                <p>⭐ ${recipe.rating}</p>
                <button class="detail-btn">Tarifi İncele</button>
            </div>
        `;

        card.querySelector(".detail-btn").addEventListener("click", () => {
            showRecipeDetail(recipe.id);
        });

        recipeList.appendChild(card);
    });
}

function filterRecipes() {
    const searchText = searchInput.value.toLowerCase();
    const selectedCategory = categoryFilter.value;

    const filtered = recipes.filter(recipe => {
        const matchesSearch =
            recipe.name.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "" ||
            recipe.cuisine === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    displayRecipes(filtered);
    detailView.hidden = true;
    recipeList.hidden = false;
}

function showRecipeDetail(id) {
    const recipe = recipes.find(item => item.id === id);

    if (!recipe) return;

    recipeList.hidden = true;
    detailView.hidden = false;
    message.textContent = "";

    recipeDetail.innerHTML = `
        <h2>${recipe.name}</h2>
        <img src="${recipe.image}" alt="${recipe.name}">

        <p>🌍 Mutfak: ${recipe.cuisine}</p>
        <p>⏱️ Hazırlık: ${recipe.prepTimeMinutes} dakika</p>
        <p>🍳 Pişirme: ${recipe.cookTimeMinutes} dakika</p>
        <p>⭐ Puan: ${recipe.rating}</p>
        <p>🍽️ Porsiyon: ${recipe.servings}</p>

        <h3>Malzemeler</h3>
        <ul>
            ${recipe.ingredients.map(item => `<li>${item}</li>`).join("")}
        </ul>

        <h3>Hazırlanışı</h3>
        <ol>
            ${recipe.instructions.map(item => `<li>${item}</li>`).join("")}
        </ol>
    `;
}

searchInput.addEventListener("input", filterRecipes);
categoryFilter.addEventListener("change", filterRecipes);

refreshBtn.addEventListener("click", () => {
    detailView.hidden = true;
    recipeList.hidden = false;
    fetchRecipes();
});

backBtn.addEventListener("click", () => {
    detailView.hidden = true;
    recipeList.hidden = false;
});

fetchRecipes();
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js")
            .then(registration => {
                console.log("Service Worker kaydedildi:", registration.scope);
            })
            .catch(error => {
                console.error("Service Worker hatası:", error);
            });
    });
}
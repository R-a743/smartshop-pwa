
const API_URL = "https://dummyjson.com/products?limit=100";

// HTML elemanları
const productList = document.getElementById("productList");
const searchInput = document.getElementById("searchInput");
const message = document.getElementById("message");
const refreshBtn = document.getElementById("refreshBtn");

const detailView = document.getElementById("detailView");
const productDetail = document.getElementById("productDetail");
const backBtn = document.getElementById("backBtn");

const categoryFilter = document.getElementById("categoryFilter");
const sortSelect = document.getElementById("sortSelect");
const favoritesBtn = document.getElementById("favoritesBtn");
const themeBtn = document.getElementById("themeBtn");

let products = [];
let showFavoritesOnly = false;

let favorites = JSON.parse(
    localStorage.getItem("smartshop-favorites") || "[]"
);

let cart = JSON.parse(
    localStorage.getItem("smartshop-cart") || "[]"
);

// Sepet butonunu oluştur
const cartBtn = document.createElement("button");
cartBtn.id = "cartBtn";
cartBtn.textContent = "🛒 Sepetim (0)";

document.querySelector(".action-buttons").appendChild(cartBtn);

// Tema ayarları
function applyTheme(theme) {
    document.body.classList.toggle("dark-theme", theme === "dark");

    themeBtn.textContent = theme === "dark"
        ? "☀️ Açık Temaya Geç"
        : "🌙 Koyu Temaya Geç";
}

// Kayıtlı temayı yükle
applyTheme(localStorage.getItem("smartshop-theme") || "light");

// Tema değiştirme
themeBtn.addEventListener("click", function () {
    const newTheme = document.body.classList.contains("dark-theme")
        ? "light"
        : "dark";

    localStorage.setItem("smartshop-theme", newTheme);
    applyTheme(newTheme);
});

// Sepet sayısını güncelle
function updateCartButton() {
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartBtn.textContent = `🛒 Sepetim (${total})`;
}

// Sepete ürün ekle
function addToCart(productId) {
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: productId,
            quantity: 1
        });
    }

    localStorage.setItem("smartshop-cart", JSON.stringify(cart));
    updateCartButton();

    alert("Ürün sepetinize eklendi!");
}

// Sepeti görüntüle
cartBtn.addEventListener("click", function () {
    if (cart.length === 0) {
        alert("Sepetiniz şu anda boş.");
        return;
    }

    let cartText = "SEPETİM\n\n";
    let totalPrice = 0;

    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);

        if (product) {
            const itemTotal = product.price * item.quantity;
            totalPrice += itemTotal;

            cartText += `${product.title}\n`;
            cartText += `Adet: ${item.quantity}\n`;
            cartText += `Tutar: $${itemTotal.toFixed(2)}\n\n`;
        }
    });

    cartText += `Toplam: $${totalPrice.toFixed(2)}`;

    alert(cartText);
});

// Favorileri kaydet
function saveFavorites() {
    localStorage.setItem(
        "smartshop-favorites",
        JSON.stringify(favorites)
    );
}

// Ürünleri getir
async function fetchProducts() {
    message.textContent = "Ürünler yükleniyor...";
    refreshBtn.disabled = true;

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("API bağlantı hatası");
        }

        const data = await response.json();
        products = data.products;

        loadCategories();
        applyFilters();
        updateCartButton();

        message.textContent = `${products.length} ürün yüklendi.`;

    } catch (error) {
        console.error(error);
        message.textContent =
            "Ürünler yüklenemedi. İnternet bağlantınızı kontrol ediniz.";
    } finally {
        refreshBtn.disabled = false;
    }
}

// Kategorileri yükle
function loadCategories() {
    const categories = [...new Set(
        products.map(product => product.category)
    )];

    categoryFilter.replaceChildren();

    const allOption = document.createElement("option");
    allOption.value = "";
    allOption.textContent = "Tüm Kategoriler";
    categoryFilter.appendChild(allOption);

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
}

// Filtreleme ve sıralama
function applyFilters() {
    let filteredProducts = [...products];

    const searchText = searchInput.value
        .trim()
        .toLocaleLowerCase("tr-TR");

    if (searchText) {
        filteredProducts = filteredProducts.filter(product =>
            product.title.toLocaleLowerCase("tr-TR").includes(searchText)
        );
    }

    if (categoryFilter.value) {
        filteredProducts = filteredProducts.filter(product =>
            product.category === categoryFilter.value
        );
    }

    if (showFavoritesOnly) {
        filteredProducts = filteredProducts.filter(product =>
            favorites.includes(product.id)
        );
    }

    if (sortSelect.value === "low") {
        filteredProducts.sort((a, b) => a.price - b.price);
    }

    if (sortSelect.value === "high") {
        filteredProducts.sort((a, b) => b.price - a.price);
    }

    renderProducts(filteredProducts);

    message.textContent =
        `${filteredProducts.length} ürün gösteriliyor.`;
}

// Ürünleri ekrana yazdır
function renderProducts(productArray) {
    productList.replaceChildren();

    if (productArray.length === 0) {
        message.textContent = "Ürün bulunamadı.";
        return;
    }

    productArray.forEach(product => {
        const card = document.createElement("article");
        card.className = "product-card";

        const image = document.createElement("img");
        image.src = product.thumbnail;
        image.alt = product.title;

        const title = document.createElement("h3");
        title.textContent = product.title;

        const category = document.createElement("span");
        category.className = "category";
        category.textContent = product.category;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent = `$${product.price.toFixed(2)}`;

        const favoriteButton = document.createElement("button");
        favoriteButton.className = "favorite-btn";

        function updateFavoriteText() {
            favoriteButton.textContent = favorites.includes(product.id)
                ? "❤️ Favorilerden Çıkar"
                : "♡ Favorilere Ekle";
        }

        updateFavoriteText();

        favoriteButton.addEventListener("click", function () {
            if (favorites.includes(product.id)) {
                favorites = favorites.filter(id => id !== product.id);
            } else {
                favorites.push(product.id);
            }

            saveFavorites();
            applyFilters();
        });

        const cartButton = document.createElement("button");
        cartButton.textContent = "🛒 Sepete Ekle";

        cartButton.addEventListener("click", function () {
            addToCart(product.id);
        });

        const detailButton = document.createElement("button");
        detailButton.textContent = "İncele";

        detailButton.addEventListener("click", function () {
            showProductDetail(product.id);
        });

        card.append(
            image,
            title,
            category,
            price,
            favoriteButton,
            cartButton,
            detailButton
        );

        productList.appendChild(card);
    });
}

// Arama
searchInput.addEventListener("input", applyFilters);

// Kategori filtreleme
categoryFilter.addEventListener("change", applyFilters);

// Fiyat sıralama
sortSelect.addEventListener("change", applyFilters);

// Favorileri göster
favoritesBtn.addEventListener("click", function () {
    showFavoritesOnly = !showFavoritesOnly;

    favoritesBtn.textContent = showFavoritesOnly
        ? "Tüm Ürünleri Göster"
        : "❤️ Favorilerim";

    applyFilters();
});

// Ürün detayları
function showProductDetail(productId) {
    const product = products.find(item => item.id === productId);

    if (!product) return;

    productList.hidden = true;
    detailView.hidden = false;

    document.querySelector(".search-area").hidden = true;
    message.hidden = true;

    productDetail.replaceChildren();

    const image = document.createElement("img");
    image.src = product.thumbnail;
    image.alt = product.title;

    const title = document.createElement("h2");
    title.textContent = product.title;

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = `$${product.price.toFixed(2)}`;

    const description = document.createElement("p");
    description.textContent = product.description;

    const category = document.createElement("p");
    category.textContent = `Kategori: ${product.category}`;

    const rating = document.createElement("p");
    rating.textContent = `Puan: ${product.rating} / 5`;

    const stock = document.createElement("p");
    stock.textContent = `Stok: ${product.stock}`;

    const favoriteButton = document.createElement("button");
    favoriteButton.textContent = favorites.includes(product.id)
        ? "❤️ Favorilerden Çıkar"
        : "♡ Favorilere Ekle";

    favoriteButton.addEventListener("click", function () {
        if (favorites.includes(product.id)) {
            favorites = favorites.filter(id => id !== product.id);
        } else {
            favorites.push(product.id);
        }

        saveFavorites();

        favoriteButton.textContent = favorites.includes(product.id)
            ? "❤️ Favorilerden Çıkar"
            : "♡ Favorilere Ekle";
    });

    const cartButton = document.createElement("button");
    cartButton.textContent = "🛒 Sepete Ekle";

    cartButton.addEventListener("click", function () {
        addToCart(product.id);
    });

    productDetail.append(
        image,
        title,
        price,
        description,
        category,
        rating,
        stock,
        favoriteButton,
        cartButton
    );

    window.scrollTo(0, 0);
}

// Geri dön
backBtn.addEventListener("click", function () {
    detailView.hidden = true;
    productList.hidden = false;

    document.querySelector(".search-area").hidden = false;
    message.hidden = false;

    applyFilters();
});

// Ürünleri yenile
refreshBtn.addEventListener("click", function () {
    searchInput.value = "";
    categoryFilter.value = "";
    sortSelect.value = "";
    showFavoritesOnly = false;

    favoritesBtn.textContent = "❤️ Favorilerim";

    fetchProducts();
});

// Başlangıç
updateCartButton();
fetchProducts();

// Service Worker kaydı
if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
        navigator.serviceWorker.register("./sw.js")
            .then(function (registration) {
                console.log(
                    "Service Worker kaydedildi:",
                    registration.scope
                );
            })
            .catch(function (error) {
                console.error(
                    "Service Worker kaydedilemedi:",
                    error
                );
            });
    });
}

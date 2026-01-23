const API_KEY = "a08f775a9a1ca277c8cc723936062684";
const url = "https://gnews.io/api/v4/search?q=";

let allArticles = [];
let currentIndex = 0;
const articlesPerPage = 12;
let curSelectedNav = null;

// Load default news
window.addEventListener("load", () => {
    fetchNews("India");
});

// Fetch news from GNews API
async function fetchNews(query) {
    try {
        const res = await fetch(
            `${url}${query}&lang=en&country=us&max=50&apikey=${API_KEY}`
        );
        const data = await res.json();
        console.log(data);

        if (!data.articles) return;

        allArticles = data.articles.filter(article => article.image);
        currentIndex = 0;
        bindData();
    } catch (error) {
        console.error("Error fetching news:", error);
    }
}

// Bind news cards
function bindData() {
    const cardsContainer = document.getElementById("cards-container");
    const newsCardTemplate = document.getElementById("template-news-card");

    cardsContainer.innerHTML = "";

    const slicedArticles = allArticles.slice(0, articlesPerPage);
    slicedArticles.forEach(article => {
        const cardClone = newsCardTemplate.content.cloneNode(true);
        fillDataINCard(cardClone, article);
        cardsContainer.appendChild(cardClone);
    });

    allArticles.length > articlesPerPage
        ? showSeeMoreButton()
        : removeSeeMoreButton();
}

// Fill card data
function fillDataINCard(cardClone, article) {
    const newsImg = cardClone.querySelector(".news-img");
    const newsTitle = cardClone.querySelector(".news-title");
    const newsSource = cardClone.querySelector(".news-source");
    const newsDesc = cardClone.querySelector(".news-desc");

    newsImg.src = article.image;
    newsTitle.innerText = article.title || "No title available";
    newsDesc.innerText = article.description || "No description available";

    const date = new Date(article.publishedAt).toLocaleString("en-US");

    newsSource.innerText = `${article.source.name || "Unknown"} • ${date}`;

    cardClone.firstElementChild.addEventListener("click", () => {
        window.open(article.url, "_blank");
    });
}

// Navigation click
function onNavItemClick(id) {
    fetchNews(id);
    const navItem = document.getElementById(id);

    if (curSelectedNav) {
        curSelectedNav.classList.remove("active");
    }
    curSelectedNav = navItem;
    curSelectedNav.classList.add("active");
}

// See More button
function showSeeMoreButton() {
    removeSeeMoreButton();

    const btn = document.createElement("button");
    btn.id = "see-more-btn";
    btn.innerText = "See More";

    Object.assign(btn.style, {
        margin: "20px auto",
        display: "block",
        padding: "10px 20px",
        backgroundColor: "#00ffd0",
        border: "none",
        borderRadius: "5px",
        cursor: "pointer",
        fontWeight: "bold",
    });

    btn.addEventListener("click", () => {
        const cardsContainer = document.getElementById("cards-container");
        const newsCardTemplate = document.getElementById("template-news-card");

        const nextBatch = allArticles.slice(
            currentIndex + articlesPerPage,
            currentIndex + 2 * articlesPerPage
        );

        nextBatch.forEach(article => {
            const cardClone = newsCardTemplate.content.cloneNode(true);
            fillDataINCard(cardClone, article);
            cardsContainer.appendChild(cardClone);
        });

        currentIndex += articlesPerPage;

        if (currentIndex + articlesPerPage >= allArticles.length) {
            removeSeeMoreButton();
        }
    });

    document.querySelector("main").appendChild(btn);
}

// Remove See More button
function removeSeeMoreButton() {
    const oldBtn = document.getElementById("see-more-btn");
    if (oldBtn) oldBtn.remove();
}

// Search functionality
const searchButton = document.querySelector(".search-button");
const searchInput = document.querySelector(".news-input");

searchButton.addEventListener("click", () => {
    const query = searchInput.value.trim();
    if (!query) return;

    fetchNews(query);

    if (curSelectedNav) {
        curSelectedNav.classList.remove("active");
        curSelectedNav = null;
    }
});

// Hide loader
window.addEventListener("load", () => {
    const loader = document.getElementById("loader");
    if (loader) loader.style.display = "none";
});

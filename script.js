const API_KEY = "a08f775a9a1ca277c8cc723936062684";
const url = "https://newsapi.org/v2/everything?q=";

let allArticles = [];
let currentIndex = 0;
const articlesPerPage = 12;
let curSelectedNav = null;

window.addEventListener("load", () => fetchNews("India"));

async function fetchNews(query) {
    const res = await fetch(`${url}${query}&apiKey=${API_KEY}`);
    const data = await res.json();
    console.log(data);
    allArticles = data.articles.filter(article => article.urlToImage);
    currentIndex = 0;
    bindData();
}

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

    if (allArticles.length > articlesPerPage) {
        showSeeMoreButton();
    } else {
        removeSeeMoreButton();
    }
}

function fillDataINCard(cardClone, article) {
    const newsImg = cardClone.querySelector("img.news-img");
    const newsTitle = cardClone.querySelector("h3.news-title");
    const newsSource = cardClone.querySelector("h6.news-source");
    const newsDesc = cardClone.querySelector("p.news-desc");

    newsImg.src = article.urlToImage;
    newsTitle.innerHTML = article.title || "No Title";
    newsDesc.innerHTML = article.description || "No Description";

    const date = new Date(article.publishedAt).toLocaleString("en-US", {
        timeZone: "Asia/Jakarta",
    });

    newsSource.innerHTML = `${article.source.name || "Unknown"} • ${date}`;

    cardClone.firstElementChild.addEventListener("click", () => {
        window.open(article.url, "_blank");
    });
}

function onNavItemClick(id) {
    fetchNews(id);
    const navItem = document.getElementById(id);
    if (curSelectedNav) {
        curSelectedNav.classList.remove("active");
    }
    curSelectedNav = navItem;
    curSelectedNav.classList.add("active");
}

function showSeeMoreButton() {
    removeSeeMoreButton();

    const btn = document.createElement("button");
    btn.id = "see-more-btn";
    btn.innerText = "See More";
    btn.style.margin = "20px auto";
    btn.style.display = "block";
    btn.style.padding = "10px 20px";
    btn.style.backgroundColor = "#00ffd0";
    btn.style.border = "none";
    btn.style.borderRadius = "5px";
    btn.style.cursor = "pointer";
    btn.style.fontWeight = "bold";
    btn.style.boxShadow = "0 0 10px #00ffd0, 0 0 20px rgba(0,0,0,0.5)";
    btn.style.transition = "transform 0.3s";
    btn.addEventListener("mouseover", () => btn.style.transform = "scale(1.05)");
    btn.addEventListener("mouseout", () => btn.style.transform = "scale(1)");

    btn.addEventListener("click", () => {
        const cardsContainer = document.getElementById("cards-container");
        const newsCardTemplate = document.getElementById("template-news-card");

        const nextBatch = allArticles.slice(currentIndex + articlesPerPage, currentIndex + 2 * articlesPerPage);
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

function removeSeeMoreButton() {
    const oldBtn = document.getElementById("see-more-btn");
    if (oldBtn) oldBtn.remove();
}

// SEARCH BUTTON FUNCTIONALITY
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
// Remove loader when content is fully loaded
window.addEventListener("load", () => {
    const loader = document.getElementById("loader");
    loader.style.display = "none";
});


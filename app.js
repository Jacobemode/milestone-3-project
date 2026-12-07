const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const genreFilter = document.getElementById("genreFilter");
const sortRating = document.getElementById("sortRating");
const showResults = document.getElementById("showResults");
const showDetails = document.getElementById("showDetails");
const statusMessage = document.getElementById("status");

let shows = [];

searchForm.addEventListener("submit", function(event) {
    event.preventDefault();
    searchShows();
});

genreFilter.addEventListener("change", displayShows);
sortRating.addEventListener("change", displayShows);

async function searchShows() {
    const query = searchInput.value.trim();

    if (!query) {
        statusMessage.textContent = "Please enter a show name.";
        return;
    }

    statusMessage.textContent = "Loading shows...";
    showResults.replaceChildren();
    showDetails.textContent = "Select a show to view more information.";

    try {
        const response = await fetch(
            `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`
        );

        if (!response.ok) {
            throw new Error("Unable to retrieve shows.");
        }

        const data = await response.json();

        shows = data.map(item => item.show);

        displayShows();

    } catch (error) {
        shows = [];
        statusMessage.textContent =
            "Unable to load shows. Please try again.";
    }
}

function displayShows() {
    let filteredShows = [...shows];

    const selectedGenre = genreFilter.value;
    const selectedSort = sortRating.value;

    if (selectedGenre !== "All") {
        filteredShows = filteredShows.filter(show =>
            show.genres.includes(selectedGenre)
        );
    }

    if (selectedSort === "high") {
        filteredShows.sort((a, b) =>
            (b.rating.average ?? -1) - (a.rating.average ?? -1)
        );
    }

    if (selectedSort === "low") {
        filteredShows.sort((a, b) =>
            (a.rating.average ?? Infinity) -
            (b.rating.average ?? Infinity)
        );
    }

    showResults.replaceChildren();

    if (filteredShows.length === 0) {
        statusMessage.textContent = "No shows found.";
        return;
    }

    statusMessage.textContent =
        `${filteredShows.length} show(s) found.`;

    filteredShows.forEach(show => {
        const card = document.createElement("article");
        card.className = "show-card";

        const title = document.createElement("h3");
        title.textContent = show.name;

        const rating = document.createElement("p");
        rating.textContent =
            `Rating: ${show.rating.average ?? "Not rated"}`;

        const button = document.createElement("button");
        button.textContent = "View Details";
        button.setAttribute(
            "aria-label",
            `View details for ${show.name}`
        );

        button.addEventListener("click", function() {
            displayDetails(show);
        });

        card.append(createImage(show), title, rating, button);
        showResults.appendChild(card);
    });
}

function createImage(show) {
    if (show.image) {
        const image = document.createElement("img");
        image.src = show.image.medium;
        image.alt = `${show.name} poster`;
        return image;
    }

    const placeholder = document.createElement("p");
    placeholder.className = "image-placeholder";
    placeholder.textContent = "No image available";
    return placeholder;
}

function displayDetails(show) {
    showDetails.replaceChildren();

    const container = document.createElement("div");
    container.className = "details-content";

    const information = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = show.name;

    const genres = document.createElement("p");
    genres.textContent =
        `Genres: ${show.genres.join(", ") || "Not available"}`;

    const rating = document.createElement("p");
    rating.textContent =
        `Rating: ${show.rating.average ?? "Not rated"}`;

    const summary = document.createElement("p");

    const parser = new DOMParser();
    const description = parser.parseFromString(
        show.summary || "No description available.",
        "text/html"
    );

    summary.textContent =
        `Summary: ${description.body.textContent}`;

    information.append(title, genres, rating, summary);

    container.append(createImage(show), information);

    showDetails.appendChild(container);

    document.getElementById("detailsSection").scrollIntoView({
        behavior: "smooth"
    });
}

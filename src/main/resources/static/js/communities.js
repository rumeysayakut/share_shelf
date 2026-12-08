
document.addEventListener("DOMContentLoaded", () => {
    const grid = document.getElementById("communityGrid");
    const loading = document.getElementById("communityLoading");
    const empty = document.getElementById("communityEmpty");
    const searchEmpty = document.getElementById("communitySearchEmpty");
    const errorBox = document.getElementById("communityError");
    const searchInput = document.getElementById("communitySearch");
    const filterSelect = document.getElementById("communityVisibilityFilter");
    const count = document.getElementById("communityCount");

    let communities = [];

    async function getToken() {
        try {
            await window.shareShelfAuth.refreshAccessToken();
            return window.shareShelfAuth.getAccessToken();
        } catch (error) {
            return null;
        }
    }

    async function loadCommunities() {
        try {
            const token = await getToken();
            const headers = {};

            if (token) {
                headers.Authorization = `Bearer ${token}`;
            }

            const response = await fetch("/api/communities", {
                method: "GET",
                headers,
                credentials: "same-origin"
            });

            if (!response.ok) {
                throw new Error("Topluluklar yüklenemedi.");
            }

            communities = await response.json();

            if (!Array.isArray(communities)) {
                communities = [];
            }

            loading.hidden = true;
            renderCommunities();

        } catch (error) {
            loading.hidden = true;
            errorBox.textContent = error.message;
            errorBox.hidden = false;
        }
    }

    function createCommunityCard(community) {
        const card = document.createElement("article");
        card.className = "community-card";

        const cover = document.createElement("div");
        cover.className = "community-card-cover";

        if (community.coverImageUrl) {
            const image = document.createElement("img");
            image.src = community.coverImageUrl;
            image.alt = community.name || "Topluluk kapağı";
            image.loading = "lazy";
            cover.appendChild(image);
        } else {
            cover.textContent = "📚";
        }

        const content = document.createElement("div");
        content.className = "community-card-content";

        const visibility = document.createElement("span");
        visibility.className = "community-visibility-badge";
        visibility.textContent =
            community.visibility === "PRIVATE" ? "🔒 Özel" : "🌍 Herkese açık";

        const title = document.createElement("h3");
        title.textContent = community.name || "İsimsiz topluluk";

        const description = document.createElement("p");
        description.textContent =
            community.description || "Bu topluluk için henüz açıklama eklenmemiş.";

        const meta = document.createElement("div");
        meta.className = "community-card-meta";

        const creator = document.createElement("span");
        creator.textContent = community.createdByName
            ? `Oluşturan: ${community.createdByName}`
            : "ShareShelf topluluğu";

        const members = document.createElement("span");
        members.textContent = community.memberCount != null
            ? `${community.memberCount} üye`
            : "";

        meta.append(creator, members);

        const link = document.createElement("a");
        link.className = "community-card-button";
        link.href = `/communities/${community.id}`;
        link.textContent = "Topluluğu Gör";

        content.append(visibility, title, description, meta, link);
        card.append(cover, content);

        return card;
    }

    function renderCommunities() {
        const searchText = searchInput.value.trim().toLocaleLowerCase("tr-TR");
        const selectedVisibility = filterSelect.value;

        const filtered = communities.filter(community => {
            const name = (community.name || "").toLocaleLowerCase("tr-TR");
            const description = (community.description || "").toLocaleLowerCase("tr-TR");

            const matchesSearch =
                name.includes(searchText) || description.includes(searchText);

            const matchesVisibility =
                selectedVisibility === "ALL" ||
                community.visibility === selectedVisibility;

            return matchesSearch && matchesVisibility;
        });

        grid.replaceChildren();
        count.textContent = `${filtered.length} topluluk`;

        empty.hidden = communities.length !== 0;
        searchEmpty.hidden = communities.length === 0 || filtered.length !== 0;

        filtered.forEach(community => {
            grid.appendChild(createCommunityCard(community));
        });
    }

    searchInput.addEventListener("input", renderCommunities);
    filterSelect.addEventListener("change", renderCommunities);

    loadCommunities();
});

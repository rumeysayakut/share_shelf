
document.addEventListener("DOMContentLoaded", () => {
    const communityId = window.communityId;
    const loading = document.getElementById("communityDetailLoading");
    const content = document.getElementById("communityDetailContent");
    const errorBox = document.getElementById("communityDetailError");
    const actions = document.getElementById("communityDetailActions");

    async function getToken() {
        try {
            await window.shareShelfAuth.refreshAccessToken();
            return window.shareShelfAuth.getAccessToken();
        } catch (error) {
            return null;
        }
    }

    async function request(url, method = "GET") {
        const token = await getToken();
        const headers = {};

        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        if (method !== "GET") {
            headers["X-XSRF-TOKEN"] =
                await window.shareShelfAuth.getCsrfToken();
        }

        const response = await fetch(url, {
            method,
            headers,
            credentials: "same-origin"
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                data.message ||
                data.detail ||
                data.title ||
                "İşlem gerçekleştirilemedi."
            );
        }

        return data;
    }

    function showError(message) {
        errorBox.textContent = message;
        errorBox.hidden = false;
    }

    function renderCommunity(community) {
        document.title = `${community.name} | ShareShelf`;

        document.getElementById("communityDetailName").textContent =
            community.name || "İsimsiz topluluk";

        document.getElementById("communityDetailDescription").textContent =
            community.description || "";

        document.getElementById("communityDetailVisibility").textContent =
            community.visibility === "PRIVATE"
                ? "🔒 Özel topluluk"
                : "🌍 Herkese açık";

        document.getElementById("communityDetailCreator").textContent =
            community.createdByName
                ? `Oluşturan: ${community.createdByName}`
                : "";

        document.getElementById("communityDetailMemberCount").textContent =
            community.memberCount != null
                ? `${community.memberCount} üye`
                : "";

        const cover = document.getElementById("communityDetailCover");
        cover.replaceChildren();

        if (community.coverImageUrl) {
            const image = document.createElement("img");
            image.src = community.coverImageUrl;
            image.alt = community.name || "Topluluk kapağı";
            cover.appendChild(image);
        } else {
            cover.textContent = "📚";
        }

        actions.replaceChildren();

        if (!window.communityAuthenticated) {
            const loginLink = document.createElement("a");
            loginLink.href = "/login";
            loginLink.className = "community-primary-button";
            loginLink.textContent = "Katılmak İçin Giriş Yap";
            actions.appendChild(loginLink);
            return;
        }

        if (community.visibility === "PUBLIC") {
            const joinButton = document.createElement("button");
            joinButton.type = "button";
            joinButton.className = "community-primary-button";
            joinButton.textContent = "Topluluğa Katıl";

            joinButton.addEventListener("click", async () => {
                joinButton.disabled = true;
                joinButton.textContent = "Katılınıyor...";

                try {
                    await request(`/api/communities/${communityId}/join`, "POST");
                    joinButton.textContent = "Topluluğa Katıldın";
                    joinButton.classList.add("community-joined-button");
                } catch (error) {
                    showError(error.message);
                    joinButton.disabled = false;
                    joinButton.textContent = "Topluluğa Katıl";
                }
            });

            actions.appendChild(joinButton);
        }
    }

    async function loadCommunity() {
        try {
            const community = await request(`/api/communities/${communityId}`);
            loading.hidden = true;
            content.hidden = false;
            renderCommunity(community);
        } catch (error) {
            loading.hidden = true;
            showError(error.message);
        }
    }

    loadCommunity();
});

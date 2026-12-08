
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("communityCreateForm");
    const button = document.getElementById("communityCreateButton");
    const errorBox = document.getElementById("communityCreateError");

    form.addEventListener("submit", async event => {
        event.preventDefault();

        errorBox.hidden = true;
        errorBox.textContent = "";

        const name = document.getElementById("communityName").value.trim();
        const description = document.getElementById("communityDescription").value.trim();
        const coverImageUrl = document.getElementById("communityCoverImage").value.trim();
        const visibility = document.querySelector('input[name="visibility"]:checked').value;

        if (!name || !description) {
            errorBox.textContent = "Lütfen topluluk adı ve açıklamasını doldur.";
            errorBox.hidden = false;
            return;
        }

        button.disabled = true;
        button.textContent = "Topluluk oluşturuluyor...";

        try {
            await window.shareShelfAuth.refreshAccessToken();

            const token = window.shareShelfAuth.getAccessToken();
            const csrfToken = await window.shareShelfAuth.getCsrfToken();

            const response = await fetch("/api/communities", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                    "X-XSRF-TOKEN": csrfToken
                },
                credentials: "same-origin",
                body: JSON.stringify({
                    name,
                    description,
                    coverImageUrl: coverImageUrl || null,
                    visibility
                })
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    result.message ||
                    result.detail ||
                    result.title ||
                    "Topluluk oluşturulamadı."
                );
            }

            if (!result.id) {
                throw new Error("Topluluk oluşturuldu ancak sunucudan topluluk bilgisi alınamadı.");
            }

            window.location.href = `/communities/${result.id}`;

        } catch (error) {
            errorBox.textContent = error.message;
            errorBox.hidden = false;
        } finally {
            button.disabled = false;
            button.textContent = "Topluluğu Oluştur";
        }
    });
});

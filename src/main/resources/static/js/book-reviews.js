
document.addEventListener("DOMContentLoaded", () => {
    const section = document.querySelector(".book-reviews-section");

    if (!section) {
        return;
    }

    const bookId = section.dataset.bookId;
    const currentUserId = section.dataset.currentUserId;

    const reviewsList = document.getElementById("reviewsList");
    const averageRating = document.getElementById("averageRating");
    const averageStars = document.getElementById("averageStars");
    const reviewCount = document.getElementById("reviewCount");
    const reviewsTotal = document.getElementById("reviewsTotal");

    const reviewForm = document.getElementById("reviewForm");
    const reviewRating = document.getElementById("reviewRating");
    const reviewComment = document.getElementById("reviewComment");
    const reviewSubmitButton = document.getElementById("reviewSubmitButton");
    const reviewFormTitle = document.getElementById("reviewFormTitle");
    const reviewFormMessage = document.getElementById("reviewFormMessage");
    const cancelReviewEdit = document.getElementById("cancelReviewEdit");

    let editingReviewId = null;

    function createElement(tag, className, text) {
        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined) {
            element.textContent = text;
        }

        return element;
    }

    async function readResponse(response) {
        if (response.status === 204) {
            return null;
        }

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

    async function reviewRequest(url, method, body) {
        await window.shareShelfAuth.refreshAccessToken();

        const token = window.shareShelfAuth.getAccessToken();
        const csrfToken = await window.shareShelfAuth.getCsrfToken();

        const options = {
            method,
            headers: {
                "Authorization": `Bearer ${token}`,
                "X-XSRF-TOKEN": csrfToken
            },
            credentials: "same-origin"
        };

        if (body !== undefined) {
            options.headers["Content-Type"] = "application/json";
            options.body = JSON.stringify(body);
        }

        const response = await fetch(url, options);

        return readResponse(response);
    }

    async function loadReviews() {
        try {
            const [reviewsResponse, ratingResponse] = await Promise.all([
                fetch(`/api/book-reviews/book/${bookId}`),
                fetch(`/api/book-reviews/book/${bookId}/rating`)
            ]);

            const reviews = await readResponse(reviewsResponse);
            const rating = await readResponse(ratingResponse);

            renderRating(rating);
            renderReviews(reviews);
        } catch (error) {
            reviewsList.replaceChildren(
                createElement("p", "review-error", error.message)
            );
        }
    }

    function renderRating(rating) {
        const average = Number(rating.averageRating || 0);

        averageRating.textContent = average.toFixed(1);
        averageStars.textContent = "★".repeat(Math.round(average)) +
            "☆".repeat(5 - Math.round(average));

        reviewCount.textContent = rating.reviewCount === 0
            ? "Henüz değerlendirme yok"
            : `${rating.reviewCount} değerlendirme`;

        reviewsTotal.textContent = `${rating.reviewCount} yorum`;
    }

    function renderReviews(reviews) {
        reviewsList.replaceChildren();

        if (!reviews || reviews.length === 0) {
            reviewsList.appendChild(
                createElement(
                    "div",
                    "reviews-empty",
                    "Bu kitap için henüz yorum yapılmamış. İlk değerlendirmeyi sen yap!"
                )
            );
            return;
        }

        reviews.forEach(review => {
            reviewsList.appendChild(createReviewCard(review));
        });
    }

    function createReviewCard(review) {
        const card = createElement("article", "review-card");

        const header = createElement("div", "review-card-header");
        const userInfo = createElement("div", "review-user-info");

        const fullName = `${review.firstName || ""} ${review.lastName || ""}`.trim();

        userInfo.appendChild(
            createElement("strong", "review-user-name", fullName || "ShareShelf Okuru")
        );

        const date = review.createdAt
            ? new Date(review.createdAt).toLocaleDateString("tr-TR")
            : "";

        userInfo.appendChild(
            createElement("span", "review-date", date)
        );

        const rating = createElement(
            "div",
            "review-card-rating",
            "★".repeat(review.rating) + "☆".repeat(5 - review.rating)
        );

        header.append(userInfo, rating);
        card.appendChild(header);

        if (review.comment && review.comment.trim()) {
            card.appendChild(
                createElement("p", "review-comment", review.comment)
            );
        }

        if (currentUserId && String(review.userId) === String(currentUserId)) {
            const actions = createElement("div", "review-card-actions");

            const editButton = createElement("button", "review-edit-button", "Düzenle");
            editButton.type = "button";
            editButton.addEventListener("click", () => {
                startEditing(review);
            });

            const deleteButton = createElement("button", "review-delete-button", "Sil");
            deleteButton.type = "button";
            deleteButton.addEventListener("click", () => {
                deleteReview(review.id);
            });

            actions.append(editButton, deleteButton);
            card.appendChild(actions);
        }

        return card;
    }

    function startEditing(review) {
        editingReviewId = review.id;

        reviewRating.value = String(review.rating);
        reviewComment.value = review.comment || "";

        reviewFormTitle.textContent = "Değerlendirmeni Düzenle";
        reviewSubmitButton.textContent = "Değişiklikleri Kaydet";
        cancelReviewEdit.hidden = false;
        reviewFormMessage.textContent = "";

        reviewForm.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }

    function resetReviewForm() {
        editingReviewId = null;

        if (reviewForm) {
            reviewForm.reset();
        }

        reviewFormTitle.textContent = "Kitabı Değerlendir";
        reviewSubmitButton.textContent = "Değerlendirmeyi Gönder";
        cancelReviewEdit.hidden = true;
        reviewFormMessage.textContent = "";
    }

    async function deleteReview(reviewId) {
        const confirmed = window.confirm(
            "Değerlendirmeni silmek istediğine emin misin?"
        );

        if (!confirmed) {
            return;
        }

        try {
            await reviewRequest(
                `/api/book-reviews/${reviewId}`,
                "DELETE"
            );

            if (String(editingReviewId) === String(reviewId)) {
                resetReviewForm();
            }

            await loadReviews();
        } catch (error) {
            window.alert(error.message);
        }
    }

    if (reviewForm) {
        reviewForm.addEventListener("submit", async event => {
            event.preventDefault();

            reviewSubmitButton.disabled = true;
            reviewSubmitButton.textContent = "Gönderiliyor...";
            reviewFormMessage.textContent = "";

            const requestData = {
                bookId: Number(bookId),
                rating: Number(reviewRating.value),
                comment: reviewComment.value.trim()
            };

            try {
                if (editingReviewId) {
                    await reviewRequest(
                        `/api/book-reviews/${editingReviewId}`,
                        "PUT",
                        requestData
                    );
                } else {
                    await reviewRequest(
                        "/api/book-reviews",
                        "POST",
                        requestData
                    );
                }

                resetReviewForm();
                await loadReviews();
            } catch (error) {
                reviewFormMessage.textContent = error.message;
                reviewFormMessage.classList.add("error");
            } finally {
                reviewSubmitButton.disabled = false;

                if (editingReviewId) {
                    reviewSubmitButton.textContent = "Değişiklikleri Kaydet";
                } else {
                    reviewSubmitButton.textContent = "Değerlendirmeyi Gönder";
                }
            }
        });

        cancelReviewEdit.addEventListener("click", resetReviewForm);
    }

    loadReviews();
});

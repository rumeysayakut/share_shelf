
document.addEventListener("DOMContentLoaded", () => {
    const communityId = window.communityId;
    const loading = document.getElementById("communityDetailLoading");
    const content = document.getElementById("communityDetailContent");
    const errorBox = document.getElementById("communityDetailError");
    const actions = document.getElementById("communityDetailActions");
    const activities = document.getElementById("communityActivities");

    let chatRefreshTimer = null;

    async function request(url, method = "GET", body = null) {
        let token = null;

        try {
            await window.shareShelfAuth.refreshAccessToken();
            token = window.shareShelfAuth.getAccessToken();
        } catch (error) {
            if (method !== "GET") {
                throw new Error("Bu işlem için giriş yapmalısınız.");
            }
        }

        const headers = {};

        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        if (body !== null) {
            headers["Content-Type"] = "application/json";
        }

        if (method !== "GET") {
            headers["X-XSRF-TOKEN"] =
                await window.shareShelfAuth.getCsrfToken();
        }

        const response = await fetch(url, {
            method,
            headers,
            credentials: "same-origin",
            body: body === null ? null : JSON.stringify(body)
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

    function showMessage(elementId, message, isError = false) {
        const element = document.getElementById(elementId);
        element.textContent = message;
        element.classList.toggle("error", isError);
    }

    function formatDate(value) {
        return new Date(value).toLocaleString("tr-TR", {
            dateStyle: "short",
            timeStyle: "short"
        });
    }

    function createElement(tag, className, text) {
        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined && text !== null) {
            element.textContent = text;
        }

        return element;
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
            community.creatorName
                ? `Oluşturan: ${community.creatorName}`
                : "";

        document.getElementById("communityDetailMemberCount").textContent =
            `${community.memberCount} üye`;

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
            const loginLink = createElement(
                "a",
                "community-primary-button",
                "Katılmak İçin Giriş Yap"
            );

            loginLink.href = "/login";
            actions.appendChild(loginLink);
            return;
        }

        if (community.currentUserMember) {
            activities.hidden = false;
            loadAllActivities();
            return;
        }

        if (community.visibility === "PUBLIC") {
            const joinButton = createElement(
                "button",
                "community-primary-button",
                "Topluluğa Katıl"
            );

            joinButton.type = "button";

            joinButton.addEventListener("click", async () => {
                joinButton.disabled = true;
                joinButton.textContent = "Katılınıyor...";

                try {
                    await request(
                        `/api/communities/${communityId}/join`,
                        "POST"
                    );

                    window.location.reload();
                } catch (error) {
                    showError(error.message);
                    joinButton.disabled = false;
                    joinButton.textContent = "Topluluğa Katıl";
                }
            });

            actions.appendChild(joinButton);
        } else {
            actions.appendChild(createElement(
                "p",
                "activity-private-info",
                "Bu özel topluluğun içeriklerini görmek için üye olmalısın."
            ));
        }
    }

    function setupTabs() {
        const tabs = document.querySelectorAll(".activity-tab");

        tabs.forEach(tab => {
            tab.addEventListener("click", () => {
                tabs.forEach(item => item.classList.remove("active"));
                tab.classList.add("active");

                document.querySelectorAll(".activity-panel").forEach(panel => {
                    panel.hidden = true;
                });

                const selectedPanel = document.getElementById(
                    `${tab.dataset.tab}Panel`
                );

                selectedPanel.hidden = false;

                if (tab.dataset.tab === "messages") {
                    loadMessages();
                }

                if (tab.dataset.tab === "polls") {
                    loadPolls();
                }
            });
        });
    }

    async function loadAllActivities() {
        setupTabs();
        createPollBookInput();

        await Promise.all([
            loadPolls(),
            loadMessages()
        ]);

        if (chatRefreshTimer) {
            clearInterval(chatRefreshTimer);
        }

        chatRefreshTimer = setInterval(() => {
            const messagesPanel = document.getElementById("messagesPanel");

            if (!messagesPanel.hidden) {
                loadMessages();
            }
        }, 5000);
    }

    function createPollBookInput() {
        const container = document.getElementById("pollBooksContainer");
        const addButton = document.getElementById("addPollBookButton");

        container.replaceChildren();

        function addBook() {
            const bookItem = createElement("div", "poll-book-item");
            const fields = createElement("div", "poll-book-fields");

            const titleLabel = createElement("label", "", "Kitap adı");
            const titleInput = document.createElement("input");
            titleInput.type = "text";
            titleInput.maxLength = 200;
            titleInput.placeholder = "Kitabın adını yaz";
            titleInput.required = true;
            titleInput.className = "poll-book-title";

            const authorLabel = createElement("label", "", "Yazar");
            const authorInput = document.createElement("input");
            authorInput.type = "text";
            authorInput.maxLength = 150;
            authorInput.placeholder = "Yazarın adını yaz";
            authorInput.required = true;
            authorInput.className = "poll-book-author";

            titleLabel.appendChild(titleInput);
            authorLabel.appendChild(authorInput);

            fields.appendChild(titleLabel);
            fields.appendChild(authorLabel);

            const removeButton = createElement(
                "button",
                "poll-book-remove",
                "Kaldır"
            );

            removeButton.type = "button";
            removeButton.addEventListener("click", () => {
                if (container.children.length > 1) {
                    bookItem.remove();
                } else {
                    titleInput.value = "";
                    authorInput.value = "";
                }
            });

            bookItem.appendChild(fields);
            bookItem.appendChild(removeButton);
            container.appendChild(bookItem);
        }

        addBook();

        addButton.onclick = addBook;
    }

    async function loadPolls() {
        const list = document.getElementById("pollsList");
        const empty = document.getElementById("pollsEmpty");

        try {
            const polls = await request(
                `/api/communities/${communityId}/polls`
            );

            list.replaceChildren();
            empty.hidden = polls.length > 0;

            polls.forEach(poll => {
                const card = createElement("article", "poll-card");

                card.appendChild(createElement(
                    "h3",
                    "poll-title",
                    poll.title
                ));

                card.appendChild(createElement(
                    "p",
                    "poll-date",
                    `${formatDate(poll.startsAt)} – ${formatDate(poll.endsAt)}`
                ));

                card.appendChild(createElement(
                    "p",
                    "poll-creator",
                    `Oluşturan: ${poll.createdByName}`
                ));

                card.appendChild(createElement(
                    "span",
                    poll.active ? "poll-status active" : "poll-status",
                    poll.active ? "Oylama devam ediyor" : "Oylama sona erdi"
                ));

                const options = createElement("div", "poll-options");

                poll.options.forEach(option => {
                    const optionCard = createElement("div", "poll-option");
                    const optionInfo = createElement("div", "poll-option-info");

                    optionInfo.appendChild(createElement(
                        "strong",
                        "",
                        `${option.title} – ${option.author}`
                    ));

                    optionInfo.appendChild(createElement(
                        "span",
                        "poll-vote-count",
                        `${option.voteCount} oy`
                    ));

                    const voteButton = createElement(
                        "button",
                        option.currentUserVote
                            ? "activity-vote-button selected"
                            : "activity-vote-button",
                        option.currentUserVote ? "Oyun" : "Oy Ver"
                    );

                    voteButton.type = "button";
                    voteButton.disabled = !poll.active;

                    voteButton.addEventListener("click", async () => {
                        voteButton.disabled = true;

                        try {
                            await request(
                                `/api/communities/${communityId}/polls/${poll.id}/votes`,
                                "POST",
                                { optionId: option.optionId }
                            );

                            await loadPolls();
                        } catch (error) {
                            showError(error.message);
                            voteButton.disabled = false;
                        }
                    });

                    optionCard.appendChild(optionInfo);
                    optionCard.appendChild(voteButton);
                    options.appendChild(optionCard);
                });

                card.appendChild(options);
                list.appendChild(card);
            });
        } catch (error) {
            showError(error.message);
        }
    }

    document.getElementById("pollForm").addEventListener(
        "submit",
        async event => {
            event.preventDefault();

            const form = event.currentTarget;
            const button = form.querySelector('button[type="submit"]');
            const bookItems = document.querySelectorAll(".poll-book-item");

            const books = Array.from(bookItems).map(item => ({
                title: item.querySelector(".poll-book-title").value.trim(),
                author: item.querySelector(".poll-book-author").value.trim()
            }));

            if (books.length === 0 || books.some(book => !book.title || !book.author)) {
                showMessage(
                    "pollFormMessage",
                    "Her kitap için kitap adı ve yazar bilgisi girmelisin.",
                    true
                );
                return;
            }

            const title = document.getElementById("pollTitle").value.trim();

            if (!title) {
                showMessage(
                    "pollFormMessage",
                    "Oylama başlığı girmelisin.",
                    true
                );
                return;
            }

            const startsAt = document.getElementById("pollStartsAt").value;
            const endsAt = document.getElementById("pollEndsAt").value;

            if (!startsAt || !endsAt || startsAt >= endsAt) {
                showMessage(
                    "pollFormMessage",
                    "Bitiş tarihi başlangıç tarihinden sonra olmalıdır.",
                    true
                );
                return;
            }

            button.disabled = true;

            try {
                await request(
                    `/api/communities/${communityId}/polls`,
                    "POST",
                    {
                        title,
                        startsAt,
                        endsAt,
                        books
                    }
                );

                form.reset();
                createPollBookInput();

                showMessage(
                    "pollFormMessage",
                    "Oylama başarıyla oluşturuldu."
                );

                await loadPolls();
            } catch (error) {
                showMessage("pollFormMessage", error.message, true);
            } finally {
                button.disabled = false;
            }
        }
    );

    async function loadMessages() {
        const list = document.getElementById("communityMessages");
        const shouldScroll =
            list.scrollHeight - list.scrollTop <= list.clientHeight + 100;

        try {
            const messages = await request(
                `/api/communities/${communityId}/messages`
            );

            list.replaceChildren();

            messages.forEach(message => {
                const item = createElement("article", "community-chat-message");
                const header = createElement("div", "chat-message-header");

                header.appendChild(createElement(
                    "strong",
                    "",
                    message.senderName
                ));

                header.appendChild(createElement(
                    "time",
                    "",
                    formatDate(message.createdAt)
                ));

                item.appendChild(header);

                item.appendChild(createElement(
                    "p",
                    "chat-message-content",
                    message.content
                ));

                list.appendChild(item);
            });

            if (shouldScroll) {
                list.scrollTop = list.scrollHeight;
            }
        } catch (error) {
            showMessage("chatFormMessage", error.message, true);
        }
    }

    document.getElementById("communityMessageForm").addEventListener(
        "submit",
        async event => {
            event.preventDefault();

            const input = document.getElementById("communityMessageInput");
            const button = event.currentTarget.querySelector("button");
            const message = input.value.trim();

            if (!message) {
                return;
            }

            button.disabled = true;

            try {
                await request(
                    `/api/communities/${communityId}/messages`,
                    "POST",
                    { content: message }
                );

                input.value = "";
                showMessage("chatFormMessage", "");
                await loadMessages();
            } catch (error) {
                showMessage("chatFormMessage", error.message, true);
            } finally {
                button.disabled = false;
            }
        }
    );

    async function loadCommunity() {
        try {
            const community = await request(
                `/api/communities/${communityId}`
            );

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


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

                if (tab.dataset.tab === "suggestions") {
                    loadSuggestions();
                }
            });
        });
    }

    async function loadAllActivities() {
        setupTabs();
        await Promise.all([
            loadSuggestions(),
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

    async function loadSuggestions() {
        const list = document.getElementById("suggestionsList");
        const empty = document.getElementById("suggestionsEmpty");

        try {
            const suggestions = await request(
                `/api/communities/${communityId}/suggestions`
            );

            list.replaceChildren();
            empty.hidden = suggestions.length > 0;

            suggestions.forEach(suggestion => {
                const card = createElement("article", "suggestion-card");

                if (suggestion.coverImageUrl) {
                    const image = document.createElement("img");
                    image.src = suggestion.coverImageUrl;
                    image.alt = suggestion.title;
                    image.className = "suggestion-cover";
                    card.appendChild(image);
                } else {
                    card.appendChild(createElement(
                        "div",
                        "suggestion-cover suggestion-cover-placeholder",
                        "📖"
                    ));
                }

                const details = createElement("div", "suggestion-details");
                details.appendChild(createElement("h3", "", suggestion.title));
                details.appendChild(createElement(
                    "p",
                    "suggestion-author",
                    suggestion.author
                ));

                if (suggestion.reason) {
                    details.appendChild(createElement(
                        "p",
                        "suggestion-reason",
                        suggestion.reason
                    ));
                }

                details.appendChild(createElement(
                    "span",
                    "suggestion-owner",
                    `Öneren: ${suggestion.suggestedByName}`
                ));

                card.appendChild(details);
                list.appendChild(card);
            });
        } catch (error) {
            showError(error.message);
        }
    }

    document.getElementById("suggestionForm").addEventListener(
        "submit",
        async event => {
            event.preventDefault();

            const button = event.currentTarget.querySelector("button");
            button.disabled = true;

            try {
                await request(
                    `/api/communities/${communityId}/suggestions`,
                    "POST",
                    {
                        title: document.getElementById("suggestionTitle").value.trim(),
                        author: document.getElementById("suggestionAuthor").value.trim(),
                        coverImageUrl: document.getElementById("suggestionCover").value.trim() || null,
                        reason: document.getElementById("suggestionReason").value.trim() || null
                    }
                );

                event.currentTarget.reset();
                showMessage("suggestionFormMessage", "Kitap önerin eklendi.");
                await loadSuggestions();
            } catch (error) {
                showMessage("suggestionFormMessage", error.message, true);
            } finally {
                button.disabled = false;
            }
        }
    );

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

                const title = poll.period === "WEEKLY"
                    ? "Haftalık Kitap Oylaması"
                    : "Aylık Kitap Oylaması";

                card.appendChild(createElement("h3", "poll-title", title));
                card.appendChild(createElement(
                    "p",
                    "poll-date",
                    `${formatDate(poll.startsAt)} – ${formatDate(poll.endsAt)}`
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
                        "",
                        `${option.voteCount} oy`
                    ));

                    optionCard.appendChild(optionInfo);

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
                                { suggestionId: option.suggestionId }
                            );

                            await loadPolls();
                        } catch (error) {
                            showError(error.message);
                            voteButton.disabled = false;
                        }
                    });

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

            const button = event.currentTarget.querySelector("button");
            button.disabled = true;

            try {
                await request(
                    `/api/communities/${communityId}/polls`,
                    "POST",
                    {
                        period: document.getElementById("pollPeriod").value,
                        startsAt: document.getElementById("pollStartsAt").value,
                        endsAt: document.getElementById("pollEndsAt").value
                    }
                );

                showMessage("pollFormMessage", "Oylama oluşturuldu.");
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
        const shouldScroll = list.scrollHeight - list.scrollTop <= list.clientHeight + 100;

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

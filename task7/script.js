class PostModel {
    constructor() {
        this.API_URL = 'https://jsonplaceholder.typicode.com/posts';
        this.POSTS_PER_PAGE = 10;
        this.TOTAL_POSTS = 100;

        this.allPosts = [];
        this.loadedCount = 0;
        this.isLoading = false;
        this.searchQuery = '';
    }

    async loadMore() {
        if (this.isLoading || this.loadedCount >= this.TOTAL_POSTS) {
            return 'done';
        }

        this.isLoading = true;

        try {
            const url = `${this.API_URL}?_start=${this.loadedCount}&_limit=${this.POSTS_PER_PAGE}`;
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error('Сервер вернул ошибку ' + response.status);
            }

            const posts = await response.json();

            if (posts.length === 0) {
                this.isLoading = false;
                return 'empty';
            }

            this.allPosts = this.allPosts.concat(posts);
            this.loadedCount += posts.length;
            this.isLoading = false;

            return this.loadedCount >= this.TOTAL_POSTS ? 'done' : 'success';
        } catch (error) {
            this.isLoading = false;
            throw error;
        }
    }

    setSearchQuery(query) {
        this.searchQuery = query.trim().toLowerCase();
    }

    getFilteredPosts() {
        if (!this.searchQuery) {
            return this.allPosts;
        }
        return this.allPosts.filter(post => post.title.toLowerCase().includes(this.searchQuery));
    }
}


class PostView {
    constructor() {
        this.postsContainer = document.getElementById('postsContainer');
        this.loader = document.getElementById('loader');
        this.endMessage = document.getElementById('endMessage');
        this.errorMessage = document.getElementById('errorMessage');
        this.errorText = document.getElementById('errorText');
        this.retryBtn = document.getElementById('retryBtn');
        this.searchInput = document.getElementById('searchInput');
        this.postCount = document.getElementById('postCount');

        this.debounceTimer = null;
    }

    renderPosts(posts, totalLoaded, searchQuery) {
        this.postsContainer.innerHTML = '';
        this.updatePostCount(posts.length, totalLoaded, searchQuery);

        posts.forEach(post => {
            this.postsContainer.appendChild(this.createPostCard(post));
        });
    }

    updatePostCount(shown, total, searchQuery) {
        if (searchQuery) {
            this.postCount.textContent = shown + ' из ' + total + ' постов';
        } else {
            this.postCount.textContent = total + ' постов';
        }
    }

    createPostCard(post) {
        const card = document.createElement('div');
        card.className = 'post-card';

        const header = document.createElement('div');
        header.className = 'post-header';

        const idBadge = document.createElement('span');
        idBadge.className = 'post-id';
        idBadge.textContent = '#' + post.id;

        const author = document.createElement('span');
        author.className = 'post-author';
        author.innerHTML = 'Автор: <strong>user ' + post.userId + '</strong>';

        header.appendChild(idBadge);
        header.appendChild(author);

        const title = document.createElement('h3');
        title.className = 'post-title';
        title.textContent = this.capitalizeFirst(post.title);

        const body = document.createElement('p');
        body.className = 'post-body';
        body.textContent = this.capitalizeFirst(post.body);

        card.appendChild(header);
        card.appendChild(title);
        card.appendChild(body);

        return card;
    }

    capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    showLoader() {
        this.loader.classList.remove('hidden');
    }

    hideLoader() {
        this.loader.classList.add('hidden');
    }

    showEndMessage() {
        this.endMessage.classList.remove('hidden');
    }

    showError(message) {
        this.errorText.textContent = message;
        this.errorMessage.classList.remove('hidden');
    }

    hideError() {
        this.errorMessage.classList.add('hidden');
    }
}


class PostController {
    constructor(model, view) {
        this.model = model;
        this.view = view;

        this.SCROLL_THRESHOLD = 200;
        this.DEBOUNCE_DELAY = 300;
    }

    init() {
        this.view.retryBtn.addEventListener('click', () => this.handleRetry());
        this.view.searchInput.addEventListener('input', () => this.handleSearch());
        window.addEventListener('scroll', () => this.handleScroll());

        this.loadInitial();
    }

    async loadInitial() {
        this.view.showLoader();
        try {
            await this.model.loadMore();
            this.view.renderPosts(
                this.model.getFilteredPosts(),
                this.model.loadedCount,
                this.model.searchQuery
            );
        } catch (error) {
            this.view.showError(error.message || 'Не удалось загрузить посты');
        } finally {
            this.view.hideLoader();
        }
    }

    async handleScroll() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight;
        const clientHeight = document.documentElement.clientHeight;

        if (scrollHeight - scrollTop - clientHeight <= this.SCROLL_THRESHOLD) {
            if (this.model.isLoading) return;

            this.view.showLoader();
            this.view.hideError();

            try {
                const status = await this.model.loadMore();

                this.view.renderPosts(
                    this.model.getFilteredPosts(),
                    this.model.loadedCount,
                    this.model.searchQuery
                );

                if (status === 'done' || status === 'empty') {
                    this.view.showEndMessage();
                }
            } catch (error) {
                this.view.showError(error.message || 'Не удалось загрузить посты');
            } finally {
                this.view.hideLoader();
            }
        }
    }

    handleSearch() {
        clearTimeout(this.view.debounceTimer);

        const inputLength = this.view.searchInput.value.length;

        const dynamicDelay = inputLength <= 5 ? 2000 : 300;

        this.view.debounceTimer = setTimeout(() => {
            this.model.setSearchQuery(this.view.searchInput.value);

            this.view.renderPosts(
                this.model.getFilteredPosts(),
                this.model.loadedCount,
                this.model.searchQuery
            );
        }, dynamicDelay);
    }

    async handleRetry() {
        this.view.hideError();
        this.view.showLoader();

        try {
            await this.model.loadMore();
            this.view.renderPosts(
                this.model.getFilteredPosts(),
                this.model.loadedCount,
                this.model.searchQuery
            );
        } catch (error) {
            this.view.showError(error.message || 'Не удалось загрузить посты');
        } finally {
            this.view.hideLoader();
        }
    }
}


const model = new PostModel();
const view = new PostView();
const controller = new PostController(model, view);

controller.init();

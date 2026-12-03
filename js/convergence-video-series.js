(function () {
    const convergenceVideoRail = document.getElementById('convergence-series-grid');
    const convergenceVideoPrevious = document.getElementById('convergence-series-prev');
    const convergenceVideoNext = document.getElementById('convergence-series-next');

    if (convergenceVideoRail && convergenceVideoPrevious && convergenceVideoNext) {
        const convergenceVideoCards = Array.from(convergenceVideoRail.querySelectorAll('.convergence-series-card'));
        const dots = document.querySelector('.convergence-series-dots');
        const dotButtons = dots ? Array.from(dots.querySelectorAll('button')) : [];

        const updateConvergenceVideoControls = () => {
            const maxScroll = convergenceVideoRail.scrollWidth - convergenceVideoRail.clientWidth;
            convergenceVideoPrevious.disabled = convergenceVideoRail.scrollLeft <= 1;
            convergenceVideoNext.disabled = convergenceVideoRail.scrollLeft >= maxScroll - 1;
            const railRect = convergenceVideoRail.getBoundingClientRect();
            convergenceVideoCards.forEach((card, index) => {
                if (!dotButtons[index]) return;
                const cardRect = card.getBoundingClientRect();
                const visibleWidth = Math.max(0, Math.min(cardRect.right, railRect.right) - Math.max(cardRect.left, railRect.left));
                dotButtons[index].setAttribute('aria-pressed', String(visibleWidth >= cardRect.width / 2));
            });
        };

        const scrollToCard = (card, behavior = 'smooth') => {
            const targetLeft = convergenceVideoRail.scrollLeft
                + card.getBoundingClientRect().left
                - convergenceVideoRail.getBoundingClientRect().left
                - 2;
            convergenceVideoRail.scrollTo({ left: targetLeft, behavior });
        };

        const scrollConvergenceVideos = (direction) => {
            const railRect = convergenceVideoRail.getBoundingClientRect();
            let currentIndex = 0;
            let closestDistance = Infinity;

            convergenceVideoCards.forEach((card, index) => {
                const distance = Math.abs(card.getBoundingClientRect().left - railRect.left - 2);
                if (distance < closestDistance) {
                    closestDistance = distance;
                    currentIndex = index;
                }
            });

            const targetCard = convergenceVideoCards[currentIndex + direction];
            if (!targetCard) return;
            scrollToCard(targetCard);
        };

        convergenceVideoCards.forEach((card, index) => {
            const video = card.querySelector('video');
            const playButton = card.querySelector('.convergence-video-play');
            if (video && playButton) {
                playButton.hidden = false;
                playButton.addEventListener('click', () => {
                    video.play().catch((error) => console.error('Unable to play video:', error));
                });
                video.addEventListener('play', () => { playButton.hidden = true; });
                video.addEventListener('ended', () => { playButton.hidden = false; });
            }
            if (dotButtons[index]) {
                dotButtons[index].addEventListener('click', () => scrollToCard(card));
            }
        });

        if (dots) dots.hidden = false;

        const showLinkedVideo = () => {
            const linkedCard = convergenceVideoCards.find((card) => `#${card.id}` === window.location.hash);
            if (linkedCard) scrollToCard(linkedCard, 'auto');
        };

        convergenceVideoPrevious.addEventListener('click', () => scrollConvergenceVideos(-1));
        convergenceVideoNext.addEventListener('click', () => scrollConvergenceVideos(1));
        convergenceVideoRail.addEventListener('scroll', updateConvergenceVideoControls, { passive: true });
        window.addEventListener('resize', updateConvergenceVideoControls);
        window.addEventListener('hashchange', showLinkedVideo);
        showLinkedVideo();
        updateConvergenceVideoControls();
    }
})();

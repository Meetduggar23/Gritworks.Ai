// Disable browser scroll restoration
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}

document.addEventListener('DOMContentLoaded', () => {
    // Restart blog intro animation on reload / bfcache
    window.addEventListener('pageshow', (event) => {
        const body = document.body;
        if (!body || !body.classList || !body.classList.contains('blog-intro')) return;
        body.classList.remove('blog-intro');
        requestAnimationFrame(() => body.classList.add('blog-intro'));
    });

    /* HEADER SCROLL EFFECT */
    const header = document.querySelector('.header');
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const mobileNavbar = document.querySelector('.navbar');
    const navBackdrop = document.querySelector('.nav-backdrop');
    let navCloseTimer = null;

    const scrollToSectionTarget = (targetId) => {
        if (!targetId || targetId === "#") return false;

        let target = document.querySelector(targetId);
        if (!target && targetId.startsWith('#industry-')) {
            target = document.querySelector('#industry');
        }
        if (!target) return false;

        const headerOffset = header ? header.offsetHeight + 32 : 32;
        const elementPosition = target.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = elementPosition - headerOffset;

        window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
        });

        target.classList.add('jump-target');
        setTimeout(() => target.classList.remove('jump-target'), 1200);
        return true;
    };

    const setActiveNavLink = (activeLink) => {
        const navLinks = document.querySelectorAll('.navbar a');
        if (!navLinks.length) return;

        navLinks.forEach((link) => link.classList.remove('active'));

        if (!activeLink) return;

        const directLink = activeLink.closest('.navbar a');
        if (directLink) {
            directLink.classList.add('active');
        }
    };

    const closeMobileNav = () => {
        if (!mobileNavbar || !mobileMenuBtn || !navBackdrop) return;
        if (navCloseTimer) {
            clearTimeout(navCloseTimer);
            navCloseTimer = null;
        }
        mobileNavbar.classList.remove('open');
        mobileNavbar.classList.add('closing');
        navBackdrop.classList.remove('open');
        mobileMenuBtn.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('nav-open');
        mobileNavbar.querySelectorAll('.nav-item.open').forEach((item) => item.classList.remove('open'));
        navCloseTimer = setTimeout(() => {
            mobileNavbar.classList.remove('closing');
            navCloseTimer = null;
        }, 780);
    };

    const openMobileNav = () => {
        if (!mobileNavbar || !mobileMenuBtn || !navBackdrop) return;
        if (navCloseTimer) {
            clearTimeout(navCloseTimer);
            navCloseTimer = null;
        }
        mobileNavbar.classList.remove('closing');
        mobileNavbar.querySelectorAll('.nav-item.open').forEach((item) => item.classList.remove('open'));
        mobileNavbar.scrollTop = 0;
        mobileNavbar.classList.add('open');
        navBackdrop.classList.add('open');
        mobileMenuBtn.classList.add('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'true');
        document.body.classList.add('nav-open');
    };

    if (mobileMenuBtn && mobileNavbar && navBackdrop) {
        mobileMenuBtn.addEventListener('click', () => {
            if (mobileNavbar.classList.contains('open')) {
                closeMobileNav();
            } else {
                openMobileNav();
            }
        });

        navBackdrop.addEventListener('click', closeMobileNav);

        mobileNavbar.querySelectorAll('.nav-item > a').forEach((navLink) => {
            navLink.addEventListener('click', (event) => {
                const parentItem = navLink.parentElement;
                const dropdown = parentItem ? parentItem.querySelector('.dropdown') : null;
                if (window.innerWidth <= 1024 && dropdown) {
                    event.preventDefault();
                    event.stopImmediatePropagation();
                    const alreadyOpen = parentItem.classList.contains('open');
                    mobileNavbar.querySelectorAll('.nav-item.open').forEach((item) => {
                        if (item !== parentItem) item.classList.remove('open');
                    });
                    if (!alreadyOpen) {
                        parentItem.classList.add('open');
                    } else {
                        parentItem.classList.remove('open');
                    }
                    return;
                }

                if (window.innerWidth > 1024 && dropdown) {
                    const alreadyOpen = parentItem.classList.contains('open');
                    if (!alreadyOpen) {
                        event.preventDefault();
                        mobileNavbar.querySelectorAll('.nav-item.open').forEach((item) => {
                            if (item !== parentItem) item.classList.remove('open');
                        });
                        parentItem.classList.add('open');
                        return;
                    }
                    parentItem.classList.remove('open');
                }

                closeMobileNav();
            });
        });

        mobileNavbar.querySelectorAll('.dropdown a').forEach((dropdownLink) => {
            dropdownLink.addEventListener('click', () => {
                if (window.innerWidth <= 1024) {
                    mobileNavbar.querySelectorAll('.nav-item.open').forEach((item) => item.classList.remove('open'));
                    setTimeout(closeMobileNav, 50);
                }
            });
        });

        document.addEventListener('click', (event) => {
            if (!mobileNavbar.contains(event.target) && !mobileMenuBtn.contains(event.target)) {
                mobileNavbar.querySelectorAll('.nav-item.open').forEach((item) => item.classList.remove('open'));
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 1024) {
                closeMobileNav();
            }
        });
    }

    window.addEventListener('scroll', () => {
        if (header) {
            header.classList.toggle('scrolled', window.scrollY > 50);
        }
    });

    /* SMOOTH SCROLL */
    document.querySelectorAll("a[href^='#']").forEach(link => {
        link.addEventListener("click", function (e) {
            if (e.defaultPrevented) return;
            const targetId = this.getAttribute("href");

            if (!targetId || targetId === "#") return;

            let target = document.querySelector(targetId);
            const isIndustryHash = targetId.startsWith("#industry-");
            const industryKey = isIndustryHash ? targetId.replace("#industry-", "") : "";

            if (!target && isIndustryHash) {
                target = document.querySelector("#industry");
            }
            if (!target) return;

            e.preventDefault();
            if (industryKey) {
                activateIndustryTab(industryKey);
                history.replaceState(null, "", targetId);
            }

            scrollToSectionTarget(targetId);
        });
    });


    /* TABS */
    const tabs = document.querySelectorAll(".sidebar p");
    const blocks = document.querySelectorAll(".content-block");

    if (tabs.length && blocks.length) {
        tabs.forEach((tab, index) => {
            tab.addEventListener("click", () => {
                if (!blocks[index]) return;
                tabs.forEach(t => t.classList.remove("active"));
                tab.classList.add("active");
                blocks.forEach(b => b.style.display = "none");
                blocks[index].style.display = "block";
            });
        });

        blocks.forEach((b, i) => {
            b.style.display = i === 0 ? "block" : "none";
        });
    }

    /* INDUSTRY SHOWCASE */
    const industryTabs = document.querySelectorAll('.industry-tab');
    const industryPanel = document.querySelector('.industry-panel');
    const industryPanelIcon = document.getElementById('industryPanelIcon');
    const industryPanelTitle = document.getElementById('industryPanelTitle');
    const industryPanelText = document.getElementById('industryPanelText');

    const industryContent = {
        financial: {
            icon: 'fa-building-columns',
            title: 'Financial services',
            text: 'Support onboarding, KYC, loan processing, fraud review, statements, identity verification, and document-heavy operations.'
        },
        insurance: {
            icon: 'fa-shield-halved',
            title: 'Insurance',
            text: 'Provision realistic claims packets, supporting documents, customer records, and edge-case scenarios for automation and testing.'
        },
        healthcare: {
            icon: 'fa-heart-pulse',
            title: 'Healthcare',
            text: 'Enable privacy-safe work across medical records, claims-related documents, intake forms, and healthcare workflow validation'
        }
    };

    function activateIndustryTab(key) {
        const content = industryContent[key];
        const targetTab = Array.from(industryTabs).find(tab => tab.dataset.industry === key);

        if (!content || !targetTab || !industryPanel || !industryPanelIcon || !industryPanelTitle || !industryPanelText) {
            return;
        }

        industryTabs.forEach(item => {
            item.classList.remove('active');
            item.setAttribute('aria-selected', 'false');
        });

        targetTab.classList.add('active');
        targetTab.setAttribute('aria-selected', 'true');

        industryPanel.classList.add('is-switching');

        setTimeout(() => {
            industryPanelIcon.innerHTML = `<i class="fa-solid ${content.icon}"></i>`;
            industryPanelTitle.textContent = content.title;
            industryPanelText.textContent = content.text;
            industryPanel.classList.remove('is-switching');
        }, 170);
    }

    if (industryTabs.length && industryPanel && industryPanelIcon && industryPanelTitle && industryPanelText) {
        industryTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const key = tab.dataset.industry;
                if (!key) return;
                activateIndustryTab(key);
            });
        });

        const hashMatch = window.location.hash.match(/^#industry-(financial|insurance|healthcare)$/);
        if (hashMatch && hashMatch[1]) {
            activateIndustryTab(hashMatch[1]);
        }
    }

    const dataTypeHashTargets = ['#documents', '#images', '#audio-transcripts', '#structured-outputs'];
    if (dataTypeHashTargets.includes(window.location.hash)) {
        setTimeout(() => {
            scrollToSectionTarget(window.location.hash);
        }, 100);
    }

    /* REVEAL ON SCROLL */
    const revealElements = document.querySelectorAll('.reveal');
    const bubbleElements = document.querySelectorAll('.user-bubble');
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    revealElements.forEach(el => revealObserver.observe(el));

    const bubbleObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('bubble-visible');
            } else {
                entry.target.classList.remove('bubble-visible');
            }
        });
    }, {
        threshold: 0.2,
        rootMargin: '0px 0px -12% 0px'
    });

    bubbleElements.forEach(el => bubbleObserver.observe(el));

    /* BUBBLE POPUP: HOVER/CURSOR + TOUCH (NO CLICK REQUIRED) */
    if (bubbleElements.length) {
        const isCompactView = () => window.innerWidth <= 1024;
        let touchPopupTimer = null;

        const closeAllBubblePopups = () => {
            bubbleElements.forEach((bubble) => bubble.classList.remove('show-popup'));
        };

        bubbleElements.forEach((bubble) => {
            bubble.addEventListener('pointerenter', () => {
                if (!isCompactView()) return;
                bubble.classList.add('show-popup');
            });

            bubble.addEventListener('pointerleave', () => {
                if (!isCompactView()) return;
                bubble.classList.remove('show-popup');
            });

            bubble.addEventListener('touchstart', () => {
                if (!isCompactView()) return;
                closeAllBubblePopups();
                bubble.classList.add('show-popup');
                if (touchPopupTimer) clearTimeout(touchPopupTimer);
                touchPopupTimer = setTimeout(() => {
                    bubble.classList.remove('show-popup');
                }, 1800);
            }, { passive: true });
        });

        document.addEventListener('touchstart', (event) => {
            if (!isCompactView()) return;
            const touchedBubble = event.target.closest('.user-bubble');
            if (!touchedBubble) {
                closeAllBubblePopups();
            }
        }, { passive: true });

        window.addEventListener('resize', closeAllBubblePopups);
    }

    /* PLATFORM STEPS SLIDER (MOBILE) */
    const platformSteps = document.querySelector('.platform-steps');
    const platformStepCards = platformSteps ? platformSteps.querySelectorAll('.platform-step') : [];

    if (platformSteps && platformStepCards.length) {
        platformStepCards.forEach((card) => card.classList.add('step-show'));
    }
});

/* ================= LIGHTBOX FUNCTIONALITY ================= */
window.openModal = function(imgSrc) {
    const modal = document.getElementById("imageModal");
    const modalImg = document.getElementById("modalImg");
    if (modal && modalImg) {
        modal.style.display = "flex";
        setTimeout(() => modalImg.classList.add("show"), 10);
        modalImg.src = imgSrc;
    }
}

window.closeModal = function() {
    const modal = document.getElementById("imageModal");
    const modalImg = document.getElementById("modalImg");
    if (modal && modalImg) {
        modalImg.classList.remove("show");
        setTimeout(() => modal.style.display = "none", 300);
    }
}

/* ================= CHAT BOT ================= */

const qa = [
    { q: "Why not use masked data?", a: "Masked data still has compliance overhead and delays in approval workflows." },
    { q: "What's wrong with mock data?", a: "Mock data is unrealistic and misses the subtle edge cases found in real enterprise datasets." },
    { q: "Why is manual QA slow?", a: "Manual QA is slow, costly, and simply doesn't scale with modern rapid release cycles." },
    { q: "Is data sharing difficult?", a: "Yes, data sharing across teams and jurisdictions is heavily restricted by privacy laws." },
    { q: "What's the real problem?", a: "Enterprises lack fast, safe, and realistic test data for their AI and analytics teams." },
    { q: "How realistic is the data?", a: "GritMold produces datasets that reflect the structure, variability, and complexity of real enterprise workflows, including degraded inputs, inconsistencies, and edge cases." },
    { q: "Do you only work with synthetic data?", a: "No. GritMold supports both sanitized data and synthetic data generation. Enterprises can sanitize existing data, generate new data from scratch, or use sanitized data to generate broader synthetic coverage." },
    { q: "Can this be used beyond model training?", a: "Yes. Teams use GritMold for analytics, testing, QA, benchmarking, validation, workflow simulations, and secure data sharing." },
    { q: "Does data leave our environment?", a: "GritMold is designed for deployment models where data can remain within your environment." },
    { q: "What formats do you support?", a: "GritMold supports enterprise documents, images, audio and transcripts, along with structured outputs for downstream pipelines." },
    { q: "Can this help with edge cases?", a: "Yes. GritMold can generate rare scenarios, degraded inputs, anomalies, fraud cases, and other production-relevant conditions that are usually underrepresented in real datasets." }
];

let asked = new Set();
let timeouts = [];

/* HELPERS */
function getSuggestions(lastAskedIdx) {
    // Return ALL questions EXCEPT the one just asked
    return qa.map((item, idx) => ({ ...item, idx }))
             .filter(item => item.idx !== lastAskedIdx);
}

function showNextSuggestions(lastAskedIdx) {
    const suggestionsContainer = document.getElementById("chatSuggestions");
    if (!suggestionsContainer) return;

    // Suggestions are at the TOP now
    const nextBatch = getSuggestions(lastAskedIdx);
    
    // Header for suggestions
    suggestionsContainer.innerHTML = '<div class="suggestion-header">Suggestions</div>';
    
    const questionsDiv = document.createElement("div");
    questionsDiv.className = "questions";
    
    nextBatch.forEach(item => {
        const btn = document.createElement("button");
        btn.textContent = item.q;
        btn.onclick = () => ask(item.idx);
        questionsDiv.appendChild(btn);
    });

    suggestionsContainer.appendChild(questionsDiv);
    // Scroll suggestions to top
    suggestionsContainer.scrollTop = 0;
}

function dismissTooltip(event) {
    if (event) event.stopPropagation();
    const tooltip = document.getElementById("chatTooltip");
    if (tooltip) tooltip.style.display = "none";
}

function toggleChat() {
    const windowEl = document.getElementById("chatbotWindow");
    const trigger = document.getElementById("chatTrigger");
    const tooltip = document.getElementById("chatTooltip");
    if (!windowEl) return;

    windowEl.classList.toggle("active");

    // Hide tooltip when opened
    if (tooltip && windowEl.classList.contains("active")) {
        tooltip.style.display = "none";
    }

    // Hide notification dot when opened
    if (trigger) {
        const dot = trigger.querySelector(".notification-dot");
        if (dot && windowEl.classList.contains("active")) {
            dot.style.display = "none";
        }
    }
}

/* ASK FUNCTION */
let sessionId = 0;

function ask(index) {
    const chat = document.getElementById("chatBody");
    const suggestionsContainer = document.getElementById("chatSuggestions");
    if (!chat) return;

    const mySession = sessionId;

    // User Message
    const user = document.createElement("div");
    user.className = "msg user";
    user.textContent = qa[index].q;
    chat.appendChild(user);
    chat.scrollTop = chat.scrollHeight;

    // Clear top suggestions while thinking
    if (suggestionsContainer) {
        suggestionsContainer.style.opacity = "0.5";
        suggestionsContainer.style.pointerEvents = "none";
    }

    // Bot "Typing" indicator
    const typing = document.createElement("div");
    typing.className = "msg bot typing";
    typing.innerHTML = "<span></span><span></span><span></span>";
    
    const tTyping = setTimeout(() => {
        if (sessionId !== mySession) return;
        chat.appendChild(typing);
        chat.scrollTop = chat.scrollHeight;
    }, 400);

    const bot = document.createElement("div");
    bot.className = "msg bot";
    bot.textContent = qa[index].a;

    const tResponse = setTimeout(() => {
        if (sessionId !== mySession) return;
        if (typing.parentNode) typing.remove();
        chat.appendChild(bot);
        chat.scrollTop = chat.scrollHeight;

        // Re-enable and update top suggestions
        if (suggestionsContainer) {
            suggestionsContainer.style.opacity = "1";
            suggestionsContainer.style.pointerEvents = "auto";
            showNextSuggestions(index);
        }
    }, 1500); 

    timeouts.push(tTyping, tResponse);

    asked.add(index);
}


function clearChat() {
    const chat = document.getElementById("chatBody");
    const suggestionsContainer = document.getElementById("chatSuggestions");
    if (!chat) return;

    sessionId++;
    timeouts.forEach(t => clearTimeout(t));
    timeouts = [];

    // Reset Chat Body
    chat.innerHTML = `
        <div class="chat-intro">
            Hello! I'm the Grit Agent. What would you like to know about our data access solutions?
        </div>
    `;

    // Reset Top Suggestions
    if (suggestionsContainer) {
        suggestionsContainer.innerHTML = `
            <div class="suggestion-header">Suggestions</div>
            <div class="questions">
                <button onclick="ask(0)">Why not use masked data?</button>
                <button onclick="ask(1)">What's wrong with mock data?</button>
                <button onclick="ask(2)">Why is manual QA slow?</button>
                <button onclick="ask(3)">Is data sharing difficult?</button>
                <button onclick="ask(4)">What's the real problem?</button>
                <button onclick="ask(5)">How realistic is the data?</button>
                <button onclick="ask(6)">Do you only work with synthetic data?</button>
                <button onclick="ask(7)">Can this be used beyond model training?</button>
                <button onclick="ask(8)">Does data leave our environment?</button>
                <button onclick="ask(9)">What formats do you support?</button>
                <button onclick="ask(10)">Can this help with edge cases?</button>
            </div>
        `;
    }

    chat.scrollTop = 0;
    asked.clear();
}

/* OK MAKE FUNCTIONS GLOBAL (CRITICAL FIX) */
window.ask = ask;
window.clearChat = clearChat;
window.toggleChat = toggleChat;

/* ================= SLIDER ================= */
const slider = document.getElementById("slider");

let sliderAnimating = false;
let sliderDirection = null;

function getVisibleCards() {
    return window.innerWidth <= 768 ? 1 : 3;
}

function getImageCards() {
    if (!slider) return [];
    return Array.from(slider.children).filter((card) => card.classList.contains("mac-card"));
}

function getRealImageCards() {
    return getImageCards();
}

function getSliderStep() {
    const cards = getImageCards();
    if (!slider || cards.length === 0) return 0;
    const style = window.getComputedStyle(slider);
    const gap = parseFloat(style.columnGap || style.gap || "0") || 0;
    return cards[0].offsetWidth + gap;
}

function resetSliderTransform() {
    if (!slider) return;
    slider.style.transition = "none";
    slider.style.transform = "translateX(0px)";
    // Force reflow so transition can be re-enabled reliably.
    void slider.offsetWidth;
    slider.style.transition = "";
}

function slideRight() {
    const realCount = getRealImageCards().length;
    if (realCount <= getVisibleCards()) return;
    if (sliderAnimating) return;

    sliderAnimating = true;
    sliderDirection = "right";
    slider.style.transform = `translateX(-${getSliderStep()}px)`;
}

function slideLeft() {
    if (!slider) return;
    const realCount = getRealImageCards().length;
    if (realCount <= getVisibleCards()) return;
    if (sliderAnimating) return;

    const cards = getImageCards();
    const lastCard = cards[cards.length - 1];
    if (!lastCard) return;

    // Move last card to front first, then animate into place.
    slider.prepend(lastCard);
    slider.style.transition = "none";
    slider.style.transform = `translateX(-${getSliderStep()}px)`;
    void slider.offsetWidth;

    sliderAnimating = true;
    sliderDirection = "left";
    slider.style.transition = "";
    slider.style.transform = "translateX(0px)";
}

if (slider) {
    slider.addEventListener("transitionend", (event) => {
        if (event.target !== slider || event.propertyName !== "transform") return;
        if (!sliderAnimating) return;

        if (sliderDirection === "right") {
            const cards = getImageCards();
            const firstCard = cards[0];
            if (firstCard) {
                slider.append(firstCard);
            }
        }

        resetSliderTransform();
        sliderDirection = null;
        sliderAnimating = false;
    });
}

// Adjust slider on window resize to prevent breaking layout
window.addEventListener('resize', () => {
    resetSliderTransform();
});

// Make slider functions accessible from HTML global scope
window.slideRight = slideRight;
window.slideLeft = slideLeft;
resetSliderTransform();

/* ================= VIDEO SLIDER LOGIC ================= */
const videoSliderTrack = document.getElementById("videoSlider");
let videoSliderAnimating = false;
let videoSliderDirection = null;

function getVideoVisibleCards() {
    return window.innerWidth <= 768 ? 1 : 2;
}

function getVideoCards() {
    if (!videoSliderTrack) return [];
    return Array.from(videoSliderTrack.children).filter((card) => card.classList.contains("video-card"));
}

function getVideoSliderStep() {
    const cards = getVideoCards();
    if (!videoSliderTrack || cards.length === 0) return 0;
    const style = window.getComputedStyle(videoSliderTrack);
    const gap = parseFloat(style.columnGap || style.gap || "30") || 30;
    return cards[0].offsetWidth + gap;
}

function resetVideoSliderTransform() {
    if (!videoSliderTrack) return;
    videoSliderTrack.style.transition = "none";
    videoSliderTrack.style.transform = "translateX(0px)";
    void videoSliderTrack.offsetWidth;
    videoSliderTrack.style.transition = "";
}

window.videoSlideRight = function() {
    const cards = getVideoCards();
    if (cards.length <= getVideoVisibleCards()) return;
    if (!videoSliderTrack || videoSliderAnimating) return;

    videoSliderAnimating = true;
    videoSliderDirection = "right";
    videoSliderTrack.style.transform = `translateX(-${getVideoSliderStep()}px)`;
}

window.videoSlideLeft = function() {
    const cards = getVideoCards();
    if (cards.length <= getVideoVisibleCards()) return;
    if (!videoSliderTrack || videoSliderAnimating) return;

    const lastCard = cards[cards.length - 1];
    if (!lastCard) return;

    videoSliderTrack.prepend(lastCard);
    videoSliderTrack.style.transition = "none";
    videoSliderTrack.style.transform = `translateX(-${getVideoSliderStep()}px)`;
    void videoSliderTrack.offsetWidth;

    videoSliderAnimating = true;
    videoSliderDirection = "left";
    videoSliderTrack.style.transition = "";
    videoSliderTrack.style.transform = "translateX(0px)";
}

if (videoSliderTrack) {
    videoSliderTrack.addEventListener("transitionend", (event) => {
        if (event.target !== videoSliderTrack || event.propertyName !== "transform") return;
        if (!videoSliderAnimating) return;

        if (videoSliderDirection === "right") {
            const cards = getVideoCards();
            const firstCard = cards[0];
            if (firstCard) {
                videoSliderTrack.append(firstCard);
            }
        }

        resetVideoSliderTransform();
        videoSliderDirection = null;
        videoSliderAnimating = false;
    });
}

window.addEventListener("resize", () => {
    resetVideoSliderTransform();
});

if (videoSliderTrack) {
    resetVideoSliderTransform();
}






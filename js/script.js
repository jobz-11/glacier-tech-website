
document.addEventListener("DOMContentLoaded", () => {

    // ----------------------------------
    // 1. Get navigation elements
    // ----------------------------------

    const menuToggle = document.getElementById("menu-toggle");
    const navigation = document.getElementById("main-navigation");

    const navLinks = Array.from(
        document.querySelectorAll('.main-navigation a[href^="#"]')
    );

    const sections = navLinks
        .map(link => {
            const sectionId = link.getAttribute("href");
            return document.querySelector(sectionId);
        })
        .filter(section => section !== null);


    // ----------------------------------
    // 2. Navigation state
    // ----------------------------------

    let selectedSectionId = null;
    let navigationTimer = null;
    let scrollScheduled = false;


    // ----------------------------------
    // 3. Set active navigation link
    // ----------------------------------

    function setActiveLink(sectionId) {

        navLinks.forEach(link => {

            const isActive =
                link.getAttribute("href") === `#${sectionId}`;

            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }

        });

    }


    // ----------------------------------
    // 4. Mobile navigation menu
    // ----------------------------------

    if (menuToggle && navigation) {

        menuToggle.addEventListener("click", () => {

            const isOpen = navigation.classList.toggle("open");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            menuToggle.setAttribute(
                "aria-label",
                isOpen
                    ? "Close navigation menu"
                    : "Open navigation menu"
            );

        });

    }


    // ----------------------------------
    // 5. Handle navigation clicks
    // ----------------------------------

    navLinks.forEach(link => {

        link.addEventListener("click", () => {

            const targetId = link
                .getAttribute("href")
                .substring(1);

            // Remember the selected section
            selectedSectionId = targetId;

            // Immediately highlight the clicked link
            setActiveLink(targetId);

            // Clear any previous navigation timer
            clearTimeout(navigationTimer);

            // Release navigation lock after scrolling
            navigationTimer = setTimeout(() => {

                selectedSectionId = null;

            }, 3000);


            // Close mobile navigation
            if (navigation && menuToggle) {

                navigation.classList.remove("open");

                menuToggle.setAttribute(
                    "aria-expanded",
                    "false"
                );

                menuToggle.setAttribute(
                    "aria-label",
                    "Open navigation menu"
                );

            }

        });

    });


    // ----------------------------------
    // 6. Detect active section on scroll
    // ----------------------------------

    function updateActiveSection() {

        // Do not override a recently clicked link
        if (selectedSectionId !== null) {
            return;
        }

        if (sections.length === 0) {
            return;
        }

        const header = document.querySelector(".site-header");

        const headerHeight = header
            ? header.offsetHeight
            : 0;

        const activationPoint = headerHeight + 80;

        // If the user reaches the bottom, activate the last section
        const atBottom =
            window.innerHeight + window.scrollY >=
            document.documentElement.scrollHeight - 5;

        if (atBottom) {

            setActiveLink(sections[sections.length - 1].id);
            return;

        }

        let currentSection = sections[0];

        sections.forEach(section => {

            const sectionTop =
                section.getBoundingClientRect().top;

            if (sectionTop <= activationPoint) {
                currentSection = section;
            }

        });

        setActiveLink(currentSection.id);

    }


    // ----------------------------------
    // 7. Scroll event
    // ----------------------------------

    window.addEventListener("scroll", () => {

        if (selectedSectionId !== null) {
            return;
        }

        if (!scrollScheduled) {

            window.requestAnimationFrame(() => {

                updateActiveSection();

                scrollScheduled = false;

            });

            scrollScheduled = true;

        }

    }, { passive: true });


    // ----------------------------------
    // 8. Handle browser scroll completion
    // ----------------------------------

    window.addEventListener("scrollend", () => {

        // Keep the clicked navigation item active.
        // Normal scroll detection resumes after the timer.

    });


    // ----------------------------------
    // 9. Handle window resizing
    // ----------------------------------

    window.addEventListener("resize", () => {

        if (selectedSectionId === null) {
            updateActiveSection();
        }

    });


    // ----------------------------------
    // 10. Set initial active section
    // ----------------------------------

    updateActiveSection();


    // ----------------------------------
    // 11. Automatically update footer year
    // ----------------------------------

    const yearElement = document.getElementById("current-year");

    if (yearElement) {

        yearElement.textContent = new Date().getFullYear();

    }

});

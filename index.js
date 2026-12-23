(() => {
    const mobileNavButton = document.getElementById("mobilenav");
    const mobileNav = document.getElementById("mobileN");
    const mobileNavCloseButton = document.getElementById("closebtn");
    const adminButton = document.getElementById("adminbtn");

    if (mobileNavButton && mobileNav) {
        mobileNavButton.addEventListener("click", () => {
            mobileNav.style.display = "flex";
            mobileNavButton.setAttribute("aria-expanded", "true");
        });

        mobileNavCloseButton.addEventListener("click", () => {
            mobileNav.style.display = "none";
            mobileNavButton.setAttribute("aria-expanded", "false");
        });

        mobileNav.addEventListener("click", (event) => {
            if (event.target instanceof HTMLAnchorElement) {
                mobileNav.style.display = "none";
                mobileNavButton.setAttribute("aria-expanded", "false");
            }
        });
    }

    if (adminButton) {
        adminButton.addEventListener("click", () => {
            window.location.href = "admin.html";
        });
    }
})();

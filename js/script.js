
const mainContent = document.getElementById("mainContent");
const pageContainer = document.getElementById("pageContainer");
const contentFrame = document.getElementById("contentFrame");
const backHome = document.getElementById("backHome");
const homeLink = document.getElementById("homeLink");

document.querySelectorAll(".dropdown-content a").forEach(link => {
    link.addEventListener("click", function(event) {
        event.preventDefault();

        const page = this.getAttribute("href");

        contentFrame.src = page;

        mainContent.style.display = "none";
        pageContainer.style.display = "block";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
});

backHome.addEventListener("click", function() {
    pageContainer.style.display = "none";
    mainContent.style.display = "block";

    contentFrame.src = "about:blank";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

homeLink.addEventListener("click", function(event) {
    event.preventDefault();

    pageContainer.style.display = "none";
    mainContent.style.display = "block";

    contentFrame.src = "about:blank";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

document.querySelector(".filter").addEventListener("wheel", function(e) {
    e.preventDefault();

    this.scrollBy({
        left: e.deltaY * 1.2,
        behavior: "smooth"
    });
});
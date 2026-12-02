document.getElementById("search-input").addEventListener("keypress", async function (event) {

    if (event.key === "Enter") {
        event.preventDefault();

        const search = this.value;
        const response = await fetch(`/Feed/Search?search_input=${encodeURIComponent(search)}`);

        if (response.ok) {
            const result = await response.text();
            document.querySelector(".feed-post").innerHTML = result;
        } else {
            alert("Error loading data");
        }
    }
});
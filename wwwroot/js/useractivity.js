
function loadActivity(action, element) {

    document.querySelectorAll(".filter-tag").forEach(function (tag) {
        tag.classList.remove("selected");
    });

    if (element) element.classList.add("selected");

    const username = new URLSearchParams(window.location.search).get("username");
    
    var xhr = new XMLHttpRequest();
    xhr.open("GET", "/Profile/LoadActivities?type=" + action + "&username=" + (username ?? ""), true);

    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                document.querySelector(".feed-post").innerHTML = xhr.responseText;
                window.history.pushState({}, "",
                    "/Profile?type=" + action +
                    "&username=" + (username ?? "")
                );
            }
        }
    };

    xhr.send();
}
document.addEventListener("DOMContentLoaded", function () {
    const params = new URLSearchParams(window.location.search);
    const type = params.get("type") ?? "Myactivity";
    const tag = document.getElementById(type);
    loadActivity(type, tag);
});
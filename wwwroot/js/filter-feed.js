var currentSort = null;

function applyFilter(categories) {

    var xhr = new XMLHttpRequest();

    var params = "";
    if (categories.length > 0) {
        categories.forEach(function (cat, index) {
            params += "category=" + encodeURIComponent(cat);
            if (index < categories.length - 1) params += "&";
        });
    } else {
        params = "category=All"; 
        categories.push("All");
    }

    if (categories.includes("All")) {
    document.querySelectorAll(".filter-tag").forEach(function (tag) {
        const tagValue = tag.innerText; 
        if (tagValue !== "All" && categories.includes(tagValue)) {
            const index = categories.indexOf(tagValue);
            tag.classList.remove("selected");
            categories.splice(index, 1);
        }
    });
}

    if (currentSort) {
        params += (params ? "&" : "") + "sort=" + encodeURIComponent(currentSort);
    }

    xhr.open("GET", "/Feed/Filter?" + params, true);
    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {

                document.querySelector(".feed-post").innerHTML = xhr.responseText;

                 document.getElementById("filterPopup").style.display = "none";

                
                document.querySelectorAll(".filter-tag").forEach(function (tag) {
                    tag.classList.remove("selected");
                });


                var filterContainer = document.querySelector(".filter");

                categories.forEach(function (cat) {
                    var tag = document.querySelector(".filter-tag[data-category='" + cat + "']");
                    if (tag) {
                        tag.classList.add("selected");
                        filterContainer.prepend(tag);
                    }
                });


                document.querySelectorAll("#categorySelect input").forEach(function (input) {
                    input.checked = false;
                });

                categories.forEach(function (cat) {
                    var checkbox = document.querySelector("#categorySelect input[value='" + cat + "']");
                    if (checkbox) {
                        checkbox.checked = true;
                    }
                });

            } else {
                alert("Error loading data");
            }
        }
    };

    xhr.send();
}


function getSelectedCategories() {
    var categories = [];
    document.querySelectorAll(".filter-tag.selected").forEach(function (tag) {
        categories.push(tag.dataset.category);
    });
    return categories;
}

document.addEventListener("DOMContentLoaded", function () {
    const dropdown = document.getElementById("filterdropdown");
    const popup = document.getElementById("filterPopup");
    const filterBtn = document.querySelector(".filter-button");
    const activityTypeBtn = document.querySelector(".activity-type");
    const cancelBtn = document.querySelector(".cancel-btn");


    filterBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        dropdown.style.display =
            dropdown.style.display === "flex" ? "none" : "flex";
    });

 
    activityTypeBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        dropdown.style.display = "none";
        popup.style.display = "flex";
    });


    cancelBtn.addEventListener("click", function () {
        popup.style.display = "none";
    });


    document.addEventListener("click", function (e) {

        if (!e.target.closest("#filterdropdown") &&
            !e.target.closest(".filter-button")) {
            dropdown.style.display = "none";
        }

        if (!e.target.closest("#filterPopup")) {
            popup.style.display = "none";
        }

    });

    document.querySelectorAll(".sort-option").forEach(function (option) {
        option.addEventListener("click", function () {
            if (this.classList.contains("activity-type")) return;
            document.querySelectorAll(".sort-option").forEach(o => o.classList.remove("active"));

            if (currentSort === this.dataset.sort) {
                currentSort = null;
            } else {
                currentSort = this.dataset.sort;
                this.classList.add("active");
            }

            applyFilter(getSelectedCategories());


            document.getElementById("filterdropdown").style.display = "none";
        });
    });

    document.getElementById("applyFilter").addEventListener("click", function () {
        var categories = [];
        document.querySelectorAll("#categorySelect input:checked").forEach(function (input) {
            categories.push(input.value);
        });
        applyFilter(categories);
    });

    document.querySelectorAll(".filter-tag").forEach(function (tag) {
        tag.addEventListener("click", function (e) {
            e.preventDefault();
            if(getSelectedCategories().includes("All")){
                document.querySelector("#tag-All").classList.remove("selected");
            }
            this.classList.toggle("selected");

            var categories = [];
            document.querySelectorAll(".filter-tag.selected").forEach(function (selectedTag) {
                categories.push(selectedTag.dataset.category);
            });

            applyFilter(categories);
        });
    });

});
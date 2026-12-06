
console.log("Smart Job Search Engine is running!");

// DOM Elements
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const categoryButtons = document.querySelectorAll(".category-btn");
const noJobsMessage = document.getElementById("noJobsMessage");
const jobContainer = document.getElementById("jobcontainer");

// Load saved data
let savedJobs = JSON.parse(
    localStorage.getItem("savedJobs")
) || [];

let applicationStatuses = JSON.parse(
    localStorage.getItem("applicationStatuses")
) || {};


function filterJobs() {

    const jobCards = document.querySelectorAll(".job-card");
    const searchValue = searchInput.value.toLowerCase().trim();

    const activeCategory = document.querySelector(
        ".category-btn.active"
    );

    const category = activeCategory
        ? activeCategory.dataset.category
        : "all";

    const softwareKeywords = [
        "software",
        "developer",
        "development",
        "frontend",
        "backend",
        "full stack",
        "javascript",
        "python",
        "java",
        "node.js",
        "react",
        "programming",
        "web developer",
        "web development"
    ];

    jobCards.forEach((card) => {

        const jobText = card.innerText.toLowerCase();

        const matchesSearch = jobText.includes(searchValue);

        const matchesSoftware = softwareKeywords.some(
            (keyword) => jobText.includes(keyword)
        );

        const matchesCategory =
            category === "all" ||
            jobText.includes(
                category.replace("fullstack", "full stack")
            ) ||
            (category === "internship" && jobText.includes("intern")) ||
            (category === "software" && matchesSoftware);

        card.style.display =
            matchesSearch && matchesCategory ? "block" : "none";

    });

    const visibleJobs = Array.from(jobCards).filter(
        (card) => card.style.display !== "none"
    );

    noJobsMessage.style.display =
        visibleJobs.length === 0 ? "block" : "none";
}

// Search Events
searchBtn.addEventListener("click", filterJobs);
searchInput.addEventListener("input", filterJobs);

// Category Events
categoryButtons.forEach((button) => {

    button.addEventListener("click", () => {

        categoryButtons.forEach((btn) => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        filterJobs();
    });

});

document.querySelector('[data-category="all"]').classList.add("active");

// Save Job Function
function saveJob(jobTitle, button) {

    if (!savedJobs.includes(jobTitle)) {

        savedJobs.push(jobTitle);

        localStorage.setItem(
            "savedJobs",
            JSON.stringify(savedJobs)
        );

        button.textContent = "Saved!";
        button.disabled = true;

        alert(jobTitle + " has been saved!");
    }
}

// Restore Saved Job
function restoreSavedJob(jobTitle, button) {

    if (savedJobs.includes(jobTitle)) {
        button.textContent = "Saved!";
        button.disabled = true;
    }

}

// Application Status Function
function setupApplicationStatus(card) {

    const select = card.querySelector(".application-status");

    if (!select) return;

    const jobTitle = card.querySelector("h3").innerText;

    if (applicationStatuses[jobTitle]) {
        select.value = applicationStatuses[jobTitle];
    }

    select.addEventListener("change", () => {

        const status = select.value;

        applicationStatuses[jobTitle] = status;

        localStorage.setItem(
            "applicationStatuses",
            JSON.stringify(applicationStatuses)
        );

        const statusText =
            select.options[select.selectedIndex].text;

        alert(jobTitle + " status updated to: " + statusText);

    });

}

// Setup Job Card Buttons
function setupJobCard(card) {

    const jobTitle = card.querySelector("h3").innerText;

    // View Details
    const viewDetailsButton = card.querySelector(".view-details-btn");

    if (viewDetailsButton) {

        viewDetailsButton.addEventListener("click", () => {
            alert(card.innerText);
        });

    }

    // Save Job
    const saveButton = card.querySelector(".save-job-btn");

    if (saveButton) {

        restoreSavedJob(jobTitle, saveButton);

        saveButton.addEventListener("click", () => {
            saveJob(jobTitle, saveButton);
        });

    }

    // Application Status
    setupApplicationStatus(card);

}

// Setup Existing Sample Cards
document.querySelectorAll(".job-card").forEach((card) => {
    setupJobCard(card);
});

// Create Live Job Card
function createJobCard(job) {

    const card = document.createElement("div");
    card.className = "job-card";

    const title = document.createElement("h3");
    title.textContent = job.title;

    const company = document.createElement("p");
    company.textContent = "Company: " + job.companyName;

    const location = document.createElement("p");
    location.textContent =
        "Location: " + (job.locationRestrictions || []).join(", ");

    const category = document.createElement("p");
    category.textContent =
        "Category: " + (job.parentCategories || []).join(", ") +
        ", Internship";

    const description = document.createElement("p");
    description.textContent =
        job.excerpt || "No description available.";

    // Apply Link
    const applyLink = document.createElement("a");
    applyLink.textContent = "View Job on Himalayas";
    applyLink.href = job.applicationLink;
    console.log("Job:", job.title);
    console.log("Application URL:", job.applicationLink);
    applyLink.target = "_blank";
    applyLink.rel = "noopener noreferrer";

    // Save Button
    const saveButton = document.createElement("button");
    saveButton.textContent = "Save Job";
    saveButton.className = "save-job-btn";

    // View Details Button
    const viewDetailsButton = document.createElement("button");
    viewDetailsButton.textContent = "View Details";
    viewDetailsButton.className = "view-details-btn";

    // Application Status
    const statusSelect = document.createElement("select");
    statusSelect.className = "application-status";

    const statuses = [
        ["not-applied", "Not Applied"],
        ["applied", "Applied"],
        ["interview", "Interview"],
        ["selected", "Selected"],
        ["rejected", "Rejected"]
    ];

    statuses.forEach(([value, text]) => {

        const option = document.createElement("option");
        option.value = value;
        option.textContent = text;

        statusSelect.appendChild(option);

    });

    // Add Elements to Card
    card.append(
        title,
        company,
        location,
        category,
        description,
        applyLink,
        viewDetailsButton,
        saveButton,
        statusSelect
    );

    // Attach Events
    setupJobCard(card);

    return card;

}

// Fetch and Display Live Jobs
async function loadLiveJobs() {

    try {

        const response = await fetch("/api/jobs");

        if (!response.ok) {
            throw new Error(
                "Failed to fetch jobs: " + response.status
            );
        }

        const data = await response.json();

        if (!Array.isArray(data.jobs)) {
            throw new Error("Invalid jobs data received from API.");
        }

        // Remove Sample Cards
        jobContainer.querySelectorAll(".job-card").forEach((card) => {
            card.remove();
        });

        const fragment = document.createDocumentFragment();

        // Create Live Job Cards
        data.jobs.forEach((job) => {

            const card = createJobCard(job);

            fragment.appendChild(card);

        });

        jobContainer.appendChild(fragment);

        // Apply Search and Category Filters
        filterJobs();

        console.log(
            "Live jobs displayed:",
            data.jobs.length
        );

    } catch (error) {

        console.error(
            "Unable to load live jobs:",
            error
        );

    }

}

// Start Application
loadLiveJobs();

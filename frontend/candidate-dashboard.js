
const API_URL = "http://localhost:8080";

let allJobs = [];

// ======================================================
// PAGE LOAD
// ======================================================

document.addEventListener("DOMContentLoaded", function () {

    const token = localStorage.getItem("token");
    const role = localStorage.getItem("userRole");

    if (!token) {
        window.location.href = "index.html";
        return;
    }

    if (role !== "CANDIDATE") {
        window.location.href = "index.html";
        return;
    }

    displayUserInformation();
    loadJobs();
    loadApplications();

});

// ======================================================
// AUTH HEADERS
// ======================================================

function authHeaders() {

    return {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + localStorage.getItem("token")
    };

}

// ======================================================
// USER INFORMATION
// ======================================================

function displayUserInformation() {

    const name =
        localStorage.getItem("userName") || "Candidate";

    document.getElementById("navUserName").textContent = name;
    document.getElementById("welcomeName").textContent = name;
    document.getElementById("navUserRole").textContent = "Candidate";

}

// ======================================================
// LOAD JOBS
// ======================================================

async function loadJobs() {

    try {

        const response = await fetch(
            `${API_URL}/api/jobs`,
            {
                method: "GET",
                headers: authHeaders()
            }
        );

        if (!response.ok) {
            throw new Error(
                `Unable to load jobs. Status: ${response.status}`
            );
        }

        allJobs = await response.json();

        document.getElementById("jobCount").textContent =
            allJobs.length;

        displayJobs(allJobs);

    } catch (error) {

        console.error("Jobs loading error:", error);

        document.getElementById("jobsContainer").innerHTML = `
            <div class="empty-state">
                Unable to load jobs.
                <br><br>
                ${escapeHtml(error.message)}
            </div>
        `;

    }

}

// ======================================================
// DISPLAY JOBS
// ======================================================

function displayJobs(jobs) {

    const container =
        document.getElementById("jobsContainer");

    if (!jobs.length) {

        container.innerHTML = `
            <div class="empty-state">
                No jobs found.
            </div>
        `;

        return;
    }

    container.innerHTML = jobs.map(job => `

        <div class="job-card">

            <div class="job-card-content">

                <h3>
                    ${escapeHtml(job.title || "Untitled Job")}
                </h3>

                <p>
                    <strong>Company:</strong>
                    ${escapeHtml(job.company || "N/A")}
                </p>

                <p>
                    <strong>Location:</strong>
                    ${escapeHtml(job.location || "N/A")}
                </p>

                <p>
                    <strong>Skills:</strong>
                    ${escapeHtml(job.skills || "N/A")}
                </p>

                <p>
                    <strong>Job Type:</strong>
                    ${escapeHtml(job.jobType || "N/A")}
                </p>

                <p class="job-description">
                    ${escapeHtml(job.description || "")}
                </p>

            </div>

            <div class="job-actions">

                <button
                    class="btn btn-primary"
                    onclick="applyForJob(${Number(job.id)})">

                    Apply Now

                </button>

            </div>

        </div>

    `).join("");

}

// ======================================================
// SEARCH JOBS
// ======================================================

function searchJobs() {

    const search =
        document.getElementById("searchInput")
            .value.toLowerCase().trim();

    if (!search) {
        displayJobs(allJobs);
        return;
    }

    const filtered = allJobs.filter(job => {

        return (
            (job.title || "").toLowerCase().includes(search) ||
            (job.company || "").toLowerCase().includes(search) ||
            (job.location || "").toLowerCase().includes(search) ||
            (job.skills || "").toLowerCase().includes(search)
        );

    });

    displayJobs(filtered);

}

// ======================================================
// APPLY FOR JOB
// ======================================================

async function applyForJob(jobId) {

    const confirmed = confirm(
        "Do you want to apply for this job?"
    );

    if (!confirmed) {
        return;
    }

    try {

        const response = await fetch(
            `${API_URL}/api/applications`,
            {
                method: "POST",
                headers: authHeaders(),
                body: JSON.stringify({
                    jobId: jobId
                })
            }
        );

        const result = await response.text();

        if (!response.ok) {

            alert(result || "Unable to apply.");
            return;

        }

        alert("Application submitted successfully!");

        loadApplications();

    } catch (error) {

        console.error("Application error:", error);

        alert("Unable to connect to server.");

    }

}

// ======================================================
// LOAD APPLICATIONS
// ======================================================

async function loadApplications() {

    try {

        const response = await fetch(
            `${API_URL}/api/applications/my-applications`,
            {
                method: "GET",
                headers: authHeaders()
            }
        );

        if (!response.ok) {
            throw new Error(
                `Unable to load applications. Status: ${response.status}`
            );
        }

        const applications = await response.json();

        document.getElementById("applicationCount").textContent =
            applications.length;

        let shortlisted = 0;
        let interviews = 0;

        applications.forEach(application => {

            if (application.status === "SHORTLISTED") {
                shortlisted++;
            }

            if (application.status === "INTERVIEW") {
                interviews++;
            }

        });

        document.getElementById("shortlistedCount").textContent =
            shortlisted;

        document.getElementById("interviewCount").textContent =
            interviews;

        displayApplications(applications);

    } catch (error) {

        console.error("Applications loading error:", error);

        document.getElementById("applicationsContainer").innerHTML = `
            <div class="empty-state">
                Unable to load applications.
                <br><br>
                ${escapeHtml(error.message)}
            </div>
        `;

    }

}

// ======================================================
// DISPLAY APPLICATIONS
// ======================================================

function displayApplications(applications) {

    const container =
        document.getElementById("applicationsContainer");

    if (!applications.length) {

        container.innerHTML = `
            <div class="empty-state">
                You have not applied for any jobs yet.
            </div>
        `;

        return;
    }

    container.innerHTML = applications.map(application => {

        const job = application.job || {};

        const status = application.status || "APPLIED";

        return `

            <div class="application-card">

                <div>

                    <h3>
                        ${escapeHtml(job.title || "Job")}
                    </h3>

                    <p>
                        Company:
                        ${escapeHtml(job.company || "N/A")}
                    </p>

                    <p>
                        Applied:
                        ${formatDate(application.applicationDate)}
                    </p>

                </div>

                <div>

                    <span class="status-badge status-${status.toLowerCase()}">

                        ${escapeHtml(status)}

                    </span>

                </div>

            </div>

        `;

    }).join("");

}

// ======================================================
// LOGOUT
// ======================================================

function logout() {

    localStorage.clear();

    window.location.href = "index.html";

}

// ======================================================
// HELPERS
// ======================================================

function escapeHtml(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}

function formatDate(date) {

    if (!date) {
        return "N/A";
    }

    return new Date(date).toLocaleString();

}

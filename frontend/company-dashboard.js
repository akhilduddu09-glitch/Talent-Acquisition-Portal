const API_URL = "http://localhost:8080";

let editingJobId = null;


// ======================================================
// PAGE LOAD
// ======================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const token =
            localStorage.getItem("token");

        const role =
            localStorage.getItem("userRole");


        if (!token) {

            window.location.href =
                "index.html";

            return;
        }


        if (role !== "COMPANY") {

            window.location.href =
                "index.html";

            return;
        }


        displayCompanyInformation();

        setupJobForm();

        loadCompanyJobs();

        loadApplicants();

    }
);


// ======================================================
// AUTH HEADERS
// ======================================================

function authHeaders() {

    return {

        "Content-Type":
            "application/json",

        "Authorization":
            "Bearer " +
            localStorage.getItem("token")

    };

}


// ======================================================
// COMPANY INFORMATION
// ======================================================

function displayCompanyInformation() {

    const companyName =
        localStorage.getItem(
            "companyName"
        )
        ||
        localStorage.getItem(
            "userName"
        )
        ||
        "Company";


    document.getElementById(
        "navUserName"
    ).textContent =
        companyName;


    document.getElementById(
        "companyWelcomeName"
    ).textContent =
        companyName;


    document.getElementById(
        "navUserRole"
    ).textContent =
        "Company";

}


// ======================================================
// JOB FORM
// ======================================================

function setupJobForm() {

    const form =
        document.getElementById(
            "jobForm"
        );


    form.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const job = {

                title:
                    document.getElementById(
                        "jobTitle"
                    ).value.trim(),

                location:
                    document.getElementById(
                        "jobLocation"
                    ).value.trim(),

                skills:
                    document.getElementById(
                        "jobSkills"
                    ).value.trim(),

                jobType:
                    document.getElementById(
                        "jobType"
                    ).value,

                description:
                    document.getElementById(
                        "jobDescription"
                    ).value.trim()

            };


            try {

                let response;


                if (editingJobId) {

                    response =
                        await fetch(
                            `${API_URL}/api/jobs/${editingJobId}`,
                            {

                                method: "PUT",

                                headers:
                                    authHeaders(),

                                body:
                                    JSON.stringify(job)

                            }
                        );

                } else {

                    response =
                        await fetch(
                            `${API_URL}/api/jobs`,
                            {

                                method: "POST",

                                headers:
                                    authHeaders(),

                                body:
                                    JSON.stringify(job)

                            }
                        );

                }


                const result =
                    await response.text();


                if (!response.ok) {

                    showJobMessage(
                        result ||
                        "Unable to save job.",
                        false
                    );

                    return;
                }


                showJobMessage(
                    editingJobId
                        ? "Job updated successfully."
                        : "Job created successfully.",
                    true
                );


                cancelEdit();

                loadCompanyJobs();


            } catch (error) {

                console.error(error);

                showJobMessage(
                    "Unable to connect to server.",
                    false
                );

            }

        }
    );

}


// ======================================================
// LOAD COMPANY JOBS
// ======================================================

async function loadCompanyJobs() {

    try {

        const response =
            await fetch(
                `${API_URL}/api/jobs/my-jobs`,
                {
                    headers:
                        authHeaders()
                }
            );


        if (!response.ok) {

            throw new Error(
                "Unable to load jobs"
            );

        }


        const jobs =
            await response.json();


        document.getElementById(
            "companyJobCount"
        ).textContent =
            jobs.length;


        displayCompanyJobs(jobs);


    } catch (error) {

        console.error(error);

        document.getElementById(
            "companyJobsContainer"
        ).innerHTML = `

            <div class="empty-state">

                Unable to load your jobs.

            </div>

        `;

    }

}


// ======================================================
// DISPLAY COMPANY JOBS
// ======================================================

function displayCompanyJobs(jobs) {

    const container =
        document.getElementById(
            "companyJobsContainer"
        );


    if (!jobs.length) {

        container.innerHTML = `

            <div class="empty-state">

                You have not created
                any jobs yet.

            </div>

        `;

        return;
    }


    container.innerHTML =
        jobs.map(job => `

            <div class="job-card">

                <div class="job-card-content">

                    <h3>
                        ${escapeHtml(job.title)}
                    </h3>

                    <p>
                        <strong>Location:</strong>
                        ${escapeHtml(
                            job.location || "N/A"
                        )}
                    </p>

                    <p>
                        <strong>Skills:</strong>
                        ${escapeHtml(
                            job.skills || "N/A"
                        )}
                    </p>

                    <p>
                        <strong>Type:</strong>
                        ${escapeHtml(
                            job.jobType || "N/A"
                        )}
                    </p>

                    <p class="job-description">
                        ${escapeHtml(
                            job.description || ""
                        )}
                    </p>

                </div>


                <div class="job-actions">

                    <button
                        class="btn btn-secondary"
                        onclick="editJob(${job.id})">

                        Edit

                    </button>


                    <button
                        class="btn btn-danger"
                        onclick="deleteJob(${job.id})">

                        Delete

                    </button>

                </div>

            </div>

        `).join("");

}


// ======================================================
// EDIT JOB
// ======================================================

async function editJob(jobId) {

    try {

        const response =
            await fetch(
                `${API_URL}/api/jobs/${jobId}`,
                {
                    headers:
                        authHeaders()
                }
            );


        if (!response.ok) {

            alert(
                "Unable to load job."
            );

            return;
        }


        const job =
            await response.json();


        editingJobId = jobId;


        document.getElementById(
            "jobTitle"
        ).value =
            job.title || "";


        document.getElementById(
            "jobLocation"
        ).value =
            job.location || "";


        document.getElementById(
            "jobSkills"
        ).value =
            job.skills || "";


        document.getElementById(
            "jobType"
        ).value =
            job.jobType || "";


        document.getElementById(
            "jobDescription"
        ).value =
            job.description || "";


        document.getElementById(
            "createJobButton"
        ).textContent =
            "Update Job";


        document.getElementById(
            "cancelEditButton"
        ).style.display =
            "inline-block";


        document.getElementById(
            "jobFormHeading"
        ).textContent =
            "Edit Job";


        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });


    } catch (error) {

        console.error(error);

        alert(
            "Unable to connect to server."
        );

    }

}


// ======================================================
// CANCEL EDIT
// ======================================================

function cancelEdit() {

    editingJobId = null;


    document.getElementById(
        "jobForm"
    ).reset();


    document.getElementById(
        "createJobButton"
    ).textContent =
        "Create Job";


    document.getElementById(
        "cancelEditButton"
    ).style.display =
        "none";


    document.getElementById(
        "jobFormHeading"
    ).textContent =
        "Create New Job";

}


// ======================================================
// DELETE JOB
// ======================================================

async function deleteJob(jobId) {

    const confirmed =
        confirm(
            "Are you sure you want to delete this job?"
        );


    if (!confirmed) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/jobs/${jobId}`,
                {

                    method: "DELETE",

                    headers:
                        authHeaders()

                }
            );


        const result =
            await response.text();


        if (!response.ok) {

            alert(
                result ||
                "Unable to delete job."
            );

            return;
        }


        alert(
            "Job deleted successfully."
        );


        loadCompanyJobs();

        loadApplicants();


    } catch (error) {

        console.error(error);

        alert(
            "Unable to connect to server."
        );

    }

}


// ======================================================
// LOAD APPLICANTS
// ======================================================

async function loadApplicants() {

    try {

        const response =
            await fetch(
                `${API_URL}/api/applications/company`,
                {
                    headers:
                        authHeaders()
                }
            );


        if (!response.ok) {

            throw new Error(
                "Unable to load applicants"
            );

        }


        const applications =
            await response.json();


        updateCompanyStatistics(
            applications
        );


        displayApplicants(
            applications
        );


    } catch (error) {

        console.error(error);

        document.getElementById(
            "applicantsContainer"
        ).innerHTML = `

            <div class="empty-state">

                Unable to load applicants.

            </div>

        `;

    }

}


// ======================================================
// COMPANY STATISTICS
// ======================================================

function updateCompanyStatistics(
    applications
) {

    let shortlisted = 0;

    let interviews = 0;


    applications.forEach(
        application => {

            if (
                application.status ===
                "SHORTLISTED"
            ) {

                shortlisted++;

            }


            if (
                application.status ===
                "INTERVIEW"
            ) {

                interviews++;

            }

        }
    );


    document.getElementById(
        "companyApplicantCount"
    ).textContent =
        applications.length;


    document.getElementById(
        "companyShortlistedCount"
    ).textContent =
        shortlisted;


    document.getElementById(
        "companyInterviewCount"
    ).textContent =
        interviews;

}


// ======================================================
// DISPLAY APPLICANTS
// ======================================================

function displayApplicants(
    applications
) {

    const container =
        document.getElementById(
            "applicantsContainer"
        );


    if (!applications.length) {

        container.innerHTML = `

            <div class="empty-state">

                No applicants yet.

            </div>

        `;

        return;
    }


    container.innerHTML =
        applications.map(application => {

            const job =
                application.job || {};


            return `

                <div class="application-card">

                    <div>

                        <h3>
                            Applicant
                        </h3>

                        <p>
                            Job:
                            ${escapeHtml(
                                job.title ||
                                "N/A"
                            )}
                        </p>

                        <p>
                            Applied:
                            ${formatDate(
                                application.applicationDate
                            )}
                        </p>

                    </div>


                    <div>

                        <select
                            onchange="updateApplicationStatus(
                                ${application.id},
                                this.value
                            )">

                            <option
                                value="APPLIED"
                                ${application.status === "APPLIED"
                                    ? "selected"
                                    : ""}>

                                APPLIED

                            </option>

                            <option
                                value="SHORTLISTED"
                                ${application.status === "SHORTLISTED"
                                    ? "selected"
                                    : ""}>

                                SHORTLISTED

                            </option>

                            <option
                                value="INTERVIEW"
                                ${application.status === "INTERVIEW"
                                    ? "selected"
                                    : ""}>

                                INTERVIEW

                            </option>

                            <option
                                value="HIRED"
                                ${application.status === "HIRED"
                                    ? "selected"
                                    : ""}>

                                HIRED

                            </option>

                            <option
                                value="REJECTED"
                                ${application.status === "REJECTED"
                                    ? "selected"
                                    : ""}>

                                REJECTED

                            </option>

                        </select>

                    </div>

                </div>

            `;

        }).join("");

}


// ======================================================
// UPDATE APPLICATION STATUS
// ======================================================

async function updateApplicationStatus(
    applicationId,
    status
) {

    try {

        const response =
            await fetch(
                `${API_URL}/api/applications/${applicationId}/status`,
                {

                    method: "PUT",

                    headers:
                        authHeaders(),

                    body:
                        JSON.stringify({
                            status: status
                        })

                }
            );


        const result =
            await response.text();


        if (!response.ok) {

            alert(
                result ||
                "Unable to update status."
            );

            return;
        }


        loadApplicants();


    } catch (error) {

        console.error(error);

        alert(
            "Unable to connect to server."
        );

    }

}


// ======================================================
// MESSAGE
// ======================================================

function showJobMessage(
    message,
    success
) {

    const element =
        document.getElementById(
            "jobFormMessage"
        );


    element.textContent =
        message;


    element.style.color =
        success
            ? "#16a34a"
            : "#dc2626";

}


// ======================================================
// LOGOUT
// ======================================================

function logout() {

    localStorage.clear();

    window.location.href =
        "index.html";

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

    return new Date(date)
        .toLocaleString();

}
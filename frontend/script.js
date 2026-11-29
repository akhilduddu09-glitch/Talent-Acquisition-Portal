const API_URL = "http://localhost:8080";

let captchaAnswer = 0;


// ======================================================
// PAGE LOAD
// ======================================================

document.addEventListener("DOMContentLoaded", function () {

    generateCaptcha();

    setupPasswordToggles();

    setupRegistration();

    setupLogin();

});


// ======================================================
// CAPTCHA
// ======================================================

function generateCaptcha() {

    const num1 =
        Math.floor(Math.random() * 10) + 1;

    const num2 =
        Math.floor(Math.random() * 10) + 1;

    captchaAnswer =
        num1 + num2;


    const question =
        document.getElementById(
            "captchaQuestion"
        );


    if (question) {

        question.textContent =
            `${num1} + ${num2} = ?`;

    }


    const answer =
        document.getElementById(
            "captchaAnswer"
        );


    if (answer) {

        answer.value = "";

    }

}


// ======================================================
// PASSWORD TOGGLE
// ======================================================

function setupPasswordToggles() {

    const loginToggle =
        document.getElementById(
            "passwordToggle"
        );

    const loginPassword =
        document.getElementById(
            "password"
        );


    if (
        loginToggle &&
        loginPassword
    ) {

        loginToggle.addEventListener(
            "click",
            function () {

                if (
                    loginPassword.type ===
                    "password"
                ) {

                    loginPassword.type =
                        "text";

                    loginToggle.textContent =
                        "Hide";

                } else {

                    loginPassword.type =
                        "password";

                    loginToggle.textContent =
                        "Show";

                }

            }
        );

    }


    const registerToggle =
        document.getElementById(
            "registerPasswordToggle"
        );

    const registerPassword =
        document.getElementById(
            "registerPassword"
        );


    if (
        registerToggle &&
        registerPassword
    ) {

        registerToggle.addEventListener(
            "click",
            function () {

                if (
                    registerPassword.type ===
                    "password"
                ) {

                    registerPassword.type =
                        "text";

                    registerToggle.textContent =
                        "Hide";

                } else {

                    registerPassword.type =
                        "password";

                    registerToggle.textContent =
                        "Show";

                }

            }
        );

    }

}


// ======================================================
// SHOW LOGIN
// ======================================================

function showLogin() {

    document.getElementById(
        "loginCard"
    ).style.display = "block";


    document.getElementById(
        "registerCard"
    ).style.display = "none";


    generateCaptcha();

}


// ======================================================
// SHOW REGISTER
// ======================================================

function showRegister() {

    document.getElementById(
        "loginCard"
    ).style.display = "none";


    document.getElementById(
        "registerCard"
    ).style.display = "block";

}


// ======================================================
// REGISTRATION
// ======================================================

function setupRegistration() {

    const form =
        document.getElementById(
            "registerForm"
        );


    if (!form) {
        return;
    }


    const role =
        document.getElementById(
            "registerRole"
        );


    const companyGroup =
        document.getElementById(
            "companyNameGroup"
        );


    role.addEventListener(
        "change",
        function () {

            if (
                this.value ===
                "COMPANY"
            ) {

                companyGroup.style.display =
                    "block";

            } else {

                companyGroup.style.display =
                    "none";


                document.getElementById(
                    "registerCompanyName"
                ).value = "";

            }

        }
    );


    form.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const name =
                document.getElementById(
                    "registerName"
                ).value.trim();


            const email =
                document.getElementById(
                    "registerEmail"
                ).value.trim();


            const password =
                document.getElementById(
                    "registerPassword"
                ).value;


            const selectedRole =
                document.getElementById(
                    "registerRole"
                ).value;


            const companyName =
                document.getElementById(
                    "registerCompanyName"
                ).value.trim();


            const gmailRegex =
                /^[a-zA-Z0-9._%+-]+@gmail\.com$/;


            if (!gmailRegex.test(email)) {

                showRegisterMessage(
                    "Please enter a valid Gmail address.",
                    false
                );

                return;

            }


            if (!name) {

                showRegisterMessage(
                    "Please enter your name.",
                    false
                );

                return;

            }


            if (password.length < 6) {

                showRegisterMessage(
                    "Password must contain at least 6 characters.",
                    false
                );

                return;

            }


            if (!selectedRole) {

                showRegisterMessage(
                    "Please select Candidate or Company.",
                    false
                );

                return;

            }


            if (
                selectedRole === "COMPANY" &&
                !companyName
            ) {

                showRegisterMessage(
                    "Company name is required.",
                    false
                );

                return;

            }


            const userData = {

                name: name,

                email: email,

                password: password,

                role: selectedRole,

                companyName:
                    selectedRole === "COMPANY"
                        ? companyName
                        : null

            };


            try {

                const response =
                    await fetch(
                        `${API_URL}/api/users/register`,
                        {

                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify(
                                    userData
                                )

                        }
                    );


                const result =
                    await response.text();


                if (!response.ok) {

                    showRegisterMessage(
                        result ||
                        "Registration failed.",
                        false
                    );

                    return;

                }


                showRegisterMessage(
                    "Registration successful. Please login.",
                    true
                );


                form.reset();


                companyGroup.style.display =
                    "none";


                setTimeout(
                    function () {

                        showLogin();

                    },
                    1500
                );


            } catch (error) {

                console.error(error);


                showRegisterMessage(
                    "Cannot connect to server.",
                    false
                );

            }

        }
    );

}


// ======================================================
// REGISTER MESSAGE
// ======================================================

function showRegisterMessage(
    message,
    success
) {

    const element =
        document.getElementById(
            "registerMessage"
        );


    element.textContent =
        message;


    element.style.color =
        success
            ? "#16a34a"
            : "#dc2626";

}


// ======================================================
// LOGIN
// ======================================================

function setupLogin() {

    const form =
        document.getElementById(
            "loginForm"
        );


    if (!form) {
        return;
    }


    form.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const email =
                document.getElementById(
                    "email"
                ).value.trim();


            const password =
                document.getElementById(
                    "password"
                ).value;


            const captcha =
                document.getElementById(
                    "captchaAnswer"
                ).value.trim();


            // ------------------------------
            // CAPTCHA
            // ------------------------------

            if (
                Number(captcha) !==
                captchaAnswer
            ) {

                showLoginMessage(
                    "Incorrect CAPTCHA answer.",
                    false
                );

                generateCaptcha();

                return;

            }


            try {

                // --------------------------
                // LOGIN API
                // --------------------------

                const response =
                    await fetch(
                        `${API_URL}/api/users/login`,
                        {

                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify({
                                    email: email,
                                    password: password
                                })

                        }
                    );


                const data =
                    await response.json()
                        .catch(
                            () => null
                        );


                // --------------------------
                // LOGIN FAILED
                // --------------------------

                if (!response.ok) {

                    showLoginMessage(
                        typeof data === "string"
                            ? data
                            : "Invalid email or password.",
                        false
                    );

                    generateCaptcha();

                    return;

                }


                // ==================================================
                // SAVE LOGIN INFORMATION
                // ==================================================

                localStorage.setItem(
                    "token",
                    data.token
                );


                localStorage.setItem(
                    "userId",
                    data.userId
                );


                localStorage.setItem(
                    "userName",
                    data.name || ""
                );


                localStorage.setItem(
                    "userEmail",
                    data.email || email
                );


                localStorage.setItem(
                    "userRole",
                    data.role || ""
                );


                localStorage.setItem(
                    "companyName",
                    data.companyName || ""
                );


                // ==================================================
                // ROLE-BASED REDIRECT
                // ==================================================

                const userRole =
                    String(
                        data.role || ""
                    ).toUpperCase();


                if (
                    userRole ===
                    "CANDIDATE"
                ) {

                    window.location.href =
                        "candidate-dashboard.html";

                    return;

                }


                if (
                    userRole ===
                    "COMPANY"
                ) {

                    window.location.href =
                        "company-dashboard.html";

                    return;

                }


                // --------------------------
                // INVALID ROLE
                // --------------------------

                showLoginMessage(
                    "Login successful, but account role is invalid.",
                    false
                );


            } catch (error) {

                console.error(
                    "Login error:",
                    error
                );


                showLoginMessage(
                    "Cannot connect to server. Make sure Spring Boot is running.",
                    false
                );

            }

        }
    );

}


// ======================================================
// LOGIN MESSAGE
// ======================================================

function showLoginMessage(
    message,
    success
) {

    const element =
        document.getElementById(
            "message"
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
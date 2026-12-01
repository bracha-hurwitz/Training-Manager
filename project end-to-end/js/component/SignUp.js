import { FXMLHttpRequest } from "../transport/FXMLHttpRequest.js";
import { Navigation } from "../Navigation.js";

export class SignUp extends HTMLElement {
    constructor() {
        super();
        const template = document.getElementById("signUpTemplate");
        const shadow = this.attachShadow({ mode: "open" });
        shadow.append(template.content.cloneNode(true));
    }

    connectedCallback() {
        this.shadowRoot.getElementById("signUpForm").addEventListener("submit", (e) => {
            e.preventDefault();
            this.takeInput();
        });
        this.shadowRoot.getElementById("goToLogIn").addEventListener("click", (e) => {
            e.preventDefault();
            Navigation.showLogin();
        });
    }

    takeInput() {
        const name = this.shadowRoot.getElementById("name").value;
        const email = this.shadowRoot.getElementById("email").value;
        const password = this.shadowRoot.getElementById("password").value;
        const confirmPassword = this.shadowRoot.getElementById("confirmPassword").value;
        if (password !== confirmPassword) {
            this.showError("Passwords do not match");
            return;
        }
        if (!this.isStrongPassword(password)) {
            this.showError("Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character");
            return;
        }
        this.submit({ email, password, name });
    }

    isStrongPassword(password) {
        const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;
        return strongPasswordRegex.test(password);
    }

    submit(user) {
        let xhr = new FXMLHttpRequest();
        document.getElementById("loader")?.classList.remove("hidden");
        xhr.open("POST", "/user");
        xhr.onload = () => {
            document.getElementById("loader")?.classList.add("hidden");
            const response = JSON.parse(xhr.responseText);
            if (response.status === 201) {
                Navigation.showMainPage();
            } else if (response.status === 0) {
                this.showError("Network error. Please try again.");
            } else {
                this.showError("User already exists");
            }
        };
        xhr.send(user);
    }

    showError(message) {
        this.shadowRoot.getElementById("error").innerHTML = message;
    }
}
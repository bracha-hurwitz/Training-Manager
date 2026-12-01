import { Navigation } from "../Navigation.js";
import { FXMLHttpRequest } from "../transport/FXMLHttpRequest.js";

export class LogIn extends HTMLElement {

    constructor() {
        super();
        const template = document.getElementById("logInTemplate");
        const shadow = this.attachShadow({ mode: "open" });
        shadow.append(template.content.cloneNode(true));
    }

    connectedCallback() {
        this.shadowRoot.getElementById("logInForm").addEventListener("submit", (e) => {
            e.preventDefault();
            this.takeInput();
        });
        this.shadowRoot.getElementById("goToSignUp").addEventListener("click", (e) => {
            e.preventDefault();
            Navigation.showSignUp();
        });
    }

    takeInput() {
        const email = this.shadowRoot.getElementById("emailLog").value.trim();
        const password = this.shadowRoot.getElementById("passwordLog").value;
        this.submit(email, password);
    }

    submit(email, password) {
        let xhr = new FXMLHttpRequest();
        document.getElementById("loader")?.classList.remove("hidden");
        xhr.open("POST", "/user");
        xhr.onload = () => {
            document.getElementById("loader")?.classList.add("hidden");
            const response = JSON.parse(xhr.responseText);
            if (response.status === 200) {
                Navigation.showMainPage();
            } else if (response.status === 0) {
                this.showError("Network error. Please try again.");
            } else {
                this.showError("The username or password you entered is incorrect");
            }
        };
        xhr.send({ email, password });
    }

    showError(message) {
        this.shadowRoot.getElementById("errorLog").innerHTML = message;
    }
}
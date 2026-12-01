import { Navigation } from "../Navigation.js";
import { FXMLHttpRequest } from "../transport/FXMLHttpRequest.js";

export class Client extends HTMLElement {

    constructor() {
        super();
        const template = document.getElementById("mainTemplate");
        const shadow = this.attachShadow({ mode: "open" });
        shadow.append(template.content.cloneNode(true));
        this.trainings = [];
    }

    connectedCallback() {
        this.loadUser();
        this.loadTrainings();
        this.shadowRoot.getElementById("logout").addEventListener("click", () => this.logout());
        this.shadowRoot.getElementById("searchHeader").addEventListener("input", (e) => this.searchTraining(e.target.value));
        this.shadowRoot.getElementById("add").addEventListener("click", this.showAddTrainingForm.bind(this));
        this.addEventListener("trainingDeleted", (e) => this.onTrainingDeleted(e));
        this.addEventListener("trainingEdited", (e) => this.onTrainingEdited(e));
        const avatar = this.shadowRoot.getElementById("userAvatar");
        const menu = this.shadowRoot.getElementById("dropdownMenu");
        avatar.addEventListener("click", () => { menu.classList.toggle("hidden"); });
    }

    loadUser() {
        const currentUser = JSON.parse(sessionStorage.getItem("currentUser"));
        const parts = currentUser.name.trim().split(" ");
        const initials = parts.map(part => part[0]).join("");
        this.shadowRoot.getElementById("userAvatar").textContent = initials;
    }

    loadTrainings() {
        let xhr = new FXMLHttpRequest();
        document.getElementById("loader")?.classList.remove("hidden");
        xhr.open("GET", "/training");
        xhr.onload = () => {
            document.getElementById("loader")?.classList.add("hidden");
            const response = JSON.parse(xhr.responseText);
            if (response.status === 200) {
                this.trainings = response.data;
                this.renderTrainings(this.trainings);
            }
        };
        xhr.send(null);
    }

    renderTrainings(trainings) {
        const container = this.shadowRoot.getElementById("trainingContainer");
        const emptyState = this.shadowRoot.getElementById("emptyState");
        container.innerHTML = "";
        if (!trainings || trainings.length === 0) {
            emptyState.style.display = "block";
            return;
        }
        emptyState.style.display = "none";
        trainings.forEach(training => {
            const card = document.createElement("training-card");
            card.createTraining(training);
            container.append(card);
        });
    }

    searchTraining(text) {
        const filtered = this.trainings.filter(t => t.trainingName.toLowerCase().includes(text.toLowerCase()));
        this.renderTrainings(filtered);
    }

    showAddTrainingForm() {
        document.getElementById("app").querySelector(".modal-overlay")?.remove();
        const template = document.getElementById("trainingFormTemplate");
        const clone = template.content.cloneNode(true);
        clone.querySelector("#submitBtn").textContent = "Add Training";
        const overlay = document.createElement("div");
        overlay.className = "modal-overlay";
        overlay.appendChild(clone);
        document.getElementById("app").appendChild(overlay);
        overlay.addEventListener("click", (e) => {
            if (e.target === overlay) overlay.remove();
        });
        const form = overlay.querySelector("#trainingForm");
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            this.takeValues(form, overlay);
        });
    }

    takeValues(form, overlay) {
        const frequency = form.querySelector('input[name="frequency"]:checked')?.value;
        const intensity = form.querySelector('input[name="intensity"]:checked')?.value;
        const time = form.querySelector("#prepTime").value;
        if (!frequency || !intensity || !time) {
            form.querySelector("#errorMessage").textContent = "Please fill in all fields.";
            return;
        }
        const data = {
            trainingName: form.querySelector("#category").value,
            frequency,
            time,
            intensity
        };
        this.requestAddTraining(data, overlay);
    }

    requestAddTraining(data, overlay) {
        let xhr = new FXMLHttpRequest();
        document.getElementById("loader")?.classList.remove("hidden");
        xhr.open("POST", "/training");
        xhr.onload = () => {
            document.getElementById("loader")?.classList.add("hidden");
            const response = JSON.parse(xhr.responseText);
            if (response.status === 201) {
                this.trainings.push(response.training);
                const card = document.createElement("training-card");
                card.createTraining(response.training);
                const container = this.shadowRoot.getElementById("trainingContainer");
                container.append(card);
                this.shadowRoot.getElementById("emptyState").style.display = "none";
                overlay.remove();
            } else if (response.status === 0) {
                this.showFormError(overlay, "Network error. Please try again.");
            } else {
                this.showFormError(overlay, "Failed to add training.");
            }
        };
        xhr.send(data);
    }

    onTrainingDeleted(e) {
        this.trainings = this.trainings.filter(t => t.id !== e.detail?.id);
        if (this.trainings.length === 0) {
            this.shadowRoot.getElementById("emptyState").style.display = "block";
        }
    }

    onTrainingEdited(e) {
        const index = this.trainings.findIndex(t => t.id === e.detail.id);
        if (index !== -1) this.trainings[index] = e.detail;
    }

    showFormError(overlay, message) {
        overlay.querySelector("#errorMessage").textContent = message;
    }

    logout() {
        sessionStorage.removeItem("currentUser");
        Navigation.showLogin();
    }
}
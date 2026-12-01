import { FXMLHttpRequest } from "../transport/FXMLHttpRequest.js";

export class TrainingEl extends HTMLElement {
    constructor() {
        super();
        const template = document.getElementById("trainingCardTemplate");
        const shadow = this.attachShadow({ mode: "open" });
        shadow.append(template.content.cloneNode(true));
    }

    connectedCallback() {
        this.shadowRoot.querySelector(".deleteBtn")?.addEventListener("click", () => {
            this.requestDeleteTraining(this.training.id);
        });
        this.shadowRoot.querySelector(".editBtn")?.addEventListener("click", () => {
            this.showEditTrainingForm(this.training);
        });
    }

    createTraining(training) {
        this.training = training;
        this.shadowRoot.querySelector(".trainingType").textContent = training.trainingName;
        this.shadowRoot.querySelector(".trainingTime").textContent = training.time;
        this.shadowRoot.querySelector(".trainingFrequency").textContent = training.frequency;
        this.shadowRoot.querySelector(".trainingIntensity").textContent = training.intensity;
    }

    showEditTrainingForm(training) {
        const { form, overlay } = this.openEditModal(training);
        this.handleEditFormSubmit(form, training.id, overlay);
    }

    openEditModal(training) {
        document.querySelector(".modal-overlay")?.remove();
        const clone = document.getElementById("trainingFormTemplate").content.cloneNode(true);
        const form = clone.querySelector("#trainingForm");
        form.querySelector("#submitBtn").textContent = "Save Changes";
        this.fillForm(form, training);
        const overlay = document.createElement("div");
        overlay.className = "modal-overlay";
        overlay.appendChild(clone);
        document.getElementById("app").appendChild(overlay);
        overlay.addEventListener("click", (e) => {
            if (e.target === overlay) overlay.remove();
        });
        return { form, overlay };
    }

    handleEditFormSubmit(form, trainingId, overlay) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const updatedTraining = this.getFormData(form, trainingId);
            if (!updatedTraining) {
                form.querySelector("#errorMessage").textContent = "Please fill in all fields.";
                return;
            }
            this.sendEditRequest(updatedTraining, overlay);
        });
    }

    getFormData(form, trainingId) {
        const frequency = form.querySelector('input[name="frequency"]:checked')?.value;
        const intensity = form.querySelector('input[name="intensity"]:checked')?.value;
        const time = form.querySelector("#prepTime").value;
        if (!frequency || !intensity || !time)
            return;
        return { trainingName: form.querySelector("#category").value, frequency, time, intensity, id: trainingId, userId: this.training.userId };
    }

    fillForm(form, training) {
        form.querySelector("#category").value = training.trainingName;
        form.querySelector("#prepTime").value = training.time;
        const freqInput = form.querySelector(`input[name="frequency"][value="${training.frequency}"]`);
        const intInput = form.querySelector(`input[name="intensity"][value="${training.intensity}"]`);
        if (freqInput) freqInput.checked = true;
        if (intInput) intInput.checked = true;
    }

    sendEditRequest(updatedTraining, overlay) {
        let xhr = new FXMLHttpRequest();
        document.getElementById("loader")?.classList.remove("hidden");

        xhr.open("PUT", "/training");
        xhr.onload = () => {
            document.getElementById("loader")?.classList.add("hidden");
            const response = JSON.parse(xhr.responseText);
            if (response.status === 200) {
                this.createTraining(updatedTraining);
                this.dispatchEvent(new CustomEvent("trainingEdited", {
                    bubbles: true,
                    composed: true,
                    detail: updatedTraining
                }));
                overlay.remove();
            } else if (response.status === 0) {
                overlay.querySelector("#errorMessage").textContent = "Network error. Please try again.";
            } else {
                overlay.querySelector("#errorMessage").textContent = "Edit failed.";
            }
        };
        xhr.send(updatedTraining);
    }

    requestDeleteTraining(id) {
        let xhr = new FXMLHttpRequest();
        document.getElementById("loader")?.classList.remove("hidden");

        xhr.open("DELETE", "/training");
        xhr.onload = () => {
            document.getElementById("loader")?.classList.add("hidden");
            const response = JSON.parse(xhr.responseText);
            if (response.status === 200) {
                this.remove()
                this.dispatchEvent(new CustomEvent("trainingDeleted", {
                    bubbles: true,
                    composed: true,
                    detail: { id: this.training.id }
                }));
            } else if (response.status === 0) {
                alert("Couldn't delete this training. Please try again.");
            } else {
                console.error("Delete failed");
            }
        };
        xhr.send(id);
    }
}
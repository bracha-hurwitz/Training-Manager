import { Network } from "./Network.js";

export class FXMLHttpRequest {

    constructor() {
        this.method = "";
        this.url = "";
        this.data = null;
        this.status = 0;
        this.responseText = "";
        this.onload = null;
    }

    open(method, url) {
        this.method = method;
        this.url = url;
    }

    send(data) {
        this.data = data;
        Network.send(this);
    }

    receive(response) {
        this.status = response.status;
        this.responseText = JSON.stringify(response);
        if (this.onload) {
            this.onload();
        }
    }
}
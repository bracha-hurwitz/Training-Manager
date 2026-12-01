import { LogIn } from "./component/LogIn.js";
import { SignUp } from "./component/SignUp.js";
import { Client } from "./component/Client.js";
import { TrainingEl } from "./component/TrainingEl.js";
import { AppDB } from "./db/AppDB.js";
import { UserServer } from "./server/UserServer.js";
import { TrainingServer } from "./server/TrainingServer.js";

const db = new AppDB();
window.userServer = new UserServer(db);
window.trainingServer = new TrainingServer(db);

customElements.define("training-card", TrainingEl);
customElements.define("log-in", LogIn);
customElements.define("sign-up", SignUp);
customElements.define("main-page", Client);

export class Navigation {
    static init() {
        window.addEventListener("hashchange", () => {
            Navigation.render(Navigation.findCurrentPath());
        });
        Navigation.navigateTo(
            Navigation.findCurrentPath()
        );
    }

    static routes = {
        "/login": "log-in",
        "/signup": "sign-up",
        "/home": "main-page"
    };

    static showLogin() { Navigation.navigateTo("/login"); }

    static showSignUp() { Navigation.navigateTo("/signup"); }

    static showMainPage() { Navigation.navigateTo("/home"); }

    static navigateTo(path) {
        if (location.hash !== `#${path}`) {
            location.hash = path;
        } else {
            Navigation.render(path);
        }
    }

    static findCurrentPath() {
        const path = location.hash.slice(1);
        return Navigation.routes[path] ? path : "/login";
    }

    static render(path) {
        if (path === "/home" && !sessionStorage.getItem("currentUser")) {
            Navigation.navigateTo("/login");
            return;
        }
        const app = document.getElementById("app");
        app.innerHTML = "";
        const tagName = Navigation.routes[path] || Navigation.routes["/login"];
        app.append(document.createElement(tagName));
    }

}

Navigation.init();
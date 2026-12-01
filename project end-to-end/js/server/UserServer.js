export class UserServer {
    constructor(db) {
        this.db = db;
    }

    handleRequest(method, data) {
        switch (method) {
            case "POST":
                return this.handlePost(data);
            case "GET":
                return this.handleGet();
            default:
                return { status: 400 };
        }
    }

    handlePost(data) {
        return data.name ? this.handleRegistration(data) : this.handleLogin(data);
    }

    handleRegistration(data) {
        const success = this.db.addUser(data);
        return success
            ? { status: 201, message: "Registration successful" }
            : { status: 409, message: "User already exists" };
    }

    handleLogin(data) {
        const user = this.db.checkIfUserExists(data);
        if (user) {
            this.db.setCurrentUser(user);
            return { status: 200, user, message: "Connection successful" };
        }
        return { status: 401, message: "The user is incorrect" };
    }

    handleGet() {
        const user = this.db.getCurrentUser();
        return user
            ? { status: 200, user }
            : { status: 404, message: "No user is currently logged in" };
    }
}
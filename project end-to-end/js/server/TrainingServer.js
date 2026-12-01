export class TrainingServer {
    constructor(db) {
        this.db = db;
    }

    handleRequest(method, data) {
        switch (method) {
            case "GET":
                return { status: 200, data: this.db.getAllTrainings() };
            case "POST":
                return { status: 201, training: this.db.addTraining(data) };
            case "PUT":
                return this.db.editTraining(data) ? { status: 200 } : { status: 404, message: "Training not found" };
            case "DELETE":
                return this.db.deleteTraining(data) ? { status: 200 } : { status: 404, message: "Training not found" };
            default:
                return { status: 400 };
        }
    }
}
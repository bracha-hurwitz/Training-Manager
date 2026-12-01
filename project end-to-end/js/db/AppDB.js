export class AppDB {

    constructor() {
        const users = this.getUsers();
        const trainings = this.getTrainings();
        this.userId = AppDB.nextId(users.map(u => u.id));
        this.trainingId = AppDB.nextId(trainings.map(t => t.id));
    }

    static nextId(existingIds) {
        return existingIds.reduce((max, id) => id > max ? id : max, 0) + 1;
    }

    getUsers() {
        return JSON.parse(localStorage.getItem("users")) || [];
    }

    saveUsers(users) {
        localStorage.setItem("users", JSON.stringify(users));
    }

    getTrainings() {
        return JSON.parse(localStorage.getItem("trainings")) || [];
    }

    saveTrainings(trainings) {
        localStorage.setItem("trainings", JSON.stringify(trainings));
    }

    getCurrentUser() {
        return JSON.parse(sessionStorage.getItem("currentUser"));
    }

    setCurrentUser(user) {
        sessionStorage.setItem("currentUser", JSON.stringify(user));
    }

    checkIfUserExists({ email, password }) {
        return this.getUsers().find(u => u.email === email && u.password === password);
    }

    addUser({ name, email, password }) {
        const users = this.getUsers();
        if (users.find(u => u.email === email)) return false;

        const user = { id: this.userId++, name, email, password };
        users.push(user);
        this.saveUsers(users);
        this.setCurrentUser(user);
        return true;
    }

    getAllTrainings() {
        const currentUser = this.getCurrentUser();
        return this.getTrainings().filter(t => t.userId === currentUser?.id);
    }

    addTraining(data) {
        const currentUser = this.getCurrentUser();
        const training = {
            id: this.trainingId++,
            userId: currentUser.id,
            trainingName: data.trainingName,
            frequency: data.frequency,
            time: data.time,
            intensity: data.intensity
        };
        const trainings = this.getTrainings();
        trainings.push(training);
        this.saveTrainings(trainings);
        return training;
    }

    deleteTraining(id) {
        const trainings = this.getTrainings();
        const index = trainings.findIndex(t => t.id === id);
        if (index === -1) 
            return false;
        trainings.splice(index, 1);
        this.saveTrainings(trainings);
        return true;
    }

    editTraining(updatedTraining) {
        const trainings = this.getTrainings();
        const index = trainings.findIndex(t => t.id === updatedTraining.id);
        if (index === -1) 
            return false;
        trainings[index] = updatedTraining;
        this.saveTrainings(trainings);
        return true;
    }
}
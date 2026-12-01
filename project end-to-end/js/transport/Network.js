export class Network {
    static send(xhr) {
        const delay = Math.random() * 500 + 500;
        const lossRate = 0.1;
        if (Math.random() < lossRate) {
            xhr.receive({ status: 0, message: "Network Error" });
            return;
        }
        setTimeout(() => {
            const [, serverName] = xhr.url.split("/");
            const servers = {
                user: window.userServer,
                training: window.trainingServer
            };
            const response = servers[serverName].handleRequest(xhr.method, xhr.data);
            xhr.receive(response);
        }, delay);
    }
}
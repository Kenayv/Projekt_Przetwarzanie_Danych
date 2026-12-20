const http = require("http");
const fs = require("fs");
const path = require("path");

const MIME = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
};

const server = http.createServer((req, res) => {
    const cleanUrl = req.url.split("?")[0];
    const relPath = cleanUrl === "/" ? "mapa.html" : cleanUrl.replace(/^\/+/, "");
    const filePath = path.join(__dirname, relPath);

    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404);
            res.end("Nie znaleziono pliku");
            return;
        }
        const ext = path.extname(filePath);
        res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
        res.end(data);
    });
});

const io = require("socket.io")(server);
const port = 5000;

io.on("connection", (socket) => {
    socket.on("send message", (payload) => {
        io.emit("send message", payload);
    });
});

server.listen(port, () => {
    console.log(`Serwer działa na http://localhost:${port}`);
});
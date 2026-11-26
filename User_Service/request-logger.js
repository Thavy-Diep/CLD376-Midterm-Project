const fs = require("node:fs");
const path = require("node:path");

const logDirectory = process.env.LOG_DIR;
let logFile;

if (logDirectory) {
  fs.mkdirSync(logDirectory, { recursive: true });
  const instance = (process.env.HOSTNAME || `pid-${process.pid}`).replace(
    /[^a-zA-Z0-9._-]/g,
    "_",
  );
  logFile = path.join(logDirectory, `user-service-${instance}.log`);
}

function requestLogger(req, res, next) {
  const startedAt = Date.now();

  res.on("finish", () => {
    const record = JSON.stringify({
      timestamp: new Date().toISOString(),
      service: "user",
      instance: process.env.HOSTNAME || "local",
      method: req.method,
      path: req.path,
      status: res.statusCode,
      durationMs: Date.now() - startedAt,
    });

    console.log(record);
    if (logFile) {
      fs.appendFile(logFile, `${record}\n`, (error) => {
        if (error) {
          console.error("Unable to write User Service request log", error);
        }
      });
    }
  });

  next();
}

module.exports = requestLogger;

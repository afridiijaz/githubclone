const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");
const bodyParser = require("body-parser"); // parse incoming request bodies
const yargs = require("yargs"); // read terminal arguments
const { Server } = require("socket.io"); // socket.io for real-time communication
const http = require("http"); // for creating HTTP server
const User = require("./models/userModel"); // user model
// const Repository = require("./models/repoModel"); // repository model
const { hideBin } = require("yargs/helpers");
const { initRepo } = require("./controllers/init");
const { addRepo } = require("./controllers/add");
const { commitRepo } = require("./controllers/commit");
const { pushRepo } = require("./controllers/push");
const { pullRepo } = require("./controllers/pull");
const { revertRepo } = require("./controllers/revert");
const mainRouter = require("./routes/main.router")

dotenv.config();

yargs(hideBin(process.argv))
  .command("start", "Start a new server", {}, startServer)
  .command("init", "Initialis the new repository", {}, initRepo)
  .command(
    "add <file>",
    "Add a new repository",
    (yargs) => {
      yargs.positional("file", {
        description: " File to add to the staging area",
        type: "string",
      });
    },
    (argv) => {
      addRepo(argv.file);
    }
  )
  .command(
    "commit <message>",
    "commit the staged files",
    (yargs) => {
      yargs.positional("message", {
        description: "Commit Message",
        type: "string",
      });
    },
    (argv) => {
      commitRepo(argv.message);
    }
  )
  .command("push", "push commit to S3", {}, pushRepo)
  .command("pull", "pull commit from S3", {}, pullRepo)
  .command(
    "revert <commitID>",
    "revert to a specific commit",
    (yargs) => {
      yargs.positional("commitID", {
        description: "commit ID to revert to",
        type: "string",
      });
    },
    (yargs) => {
      revertRepo(yargs.commitID);
    }
  )
  .demandCommand(1, "you need at least one command")
  .help().argv;

function startServer() {
  const app = express();
  const port = process.env.PORT || 5000;
  app.use(bodyParser.json());
  app.use(express.json());
  const mongoUrl = process.env.ATLASDB_URL;
  mongoose
    .connect(mongoUrl)
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => console.log(err));
  app.use(cors({ origin: "*" }));

  app.use("/",mainRouter); // user router
  let user = "myaji"
  const httpServer = http.createServer(app);
  const io = new Server(httpServer,{
    cors: {
      origin: "*",
      methods : ["GET","POST"]
    }
  });
  io.on("connection",(socket)=>{
    socket.on("aji",(userID)=>{
      user = userID;
      console.log("============")
      console.log(user)
      console.log("============")
      socket.join(userID);
    })
  })
  const db = mongoose.connection;
  db.once("open",async ()=>{
    console.log("Crud operations called")
  })

  httpServer.listen(port,()=>{
    console.log(`Server is running on port ${port}`);
  })
}

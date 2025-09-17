const fs = require("fs").promises;
const path = require("path");
async function initRepo() {
  const repoPath = path.resolve(process.cwd(), ".mygit");
  const commitPath = path.join(repoPath, "commits");
  // console.log('commit path',commitPath)
  // console.log('repopath',repoPath);
  try {
    await fs.mkdir(repoPath, { recursive: true });
    await fs.mkdir(commitPath, { recursive: true });

    await fs.writeFile(
      path.join(repoPath, path.join("config.json")),
      JSON.stringify({ bucket: "s3 bucket" }),
      "utf-8",
      (err) => {
        if (err) {
          console.log("error in writing to config file", err);
          return;
        }
      }
    );
    console.log("repository initialized successfully");
  } catch (err) {
    console.error("Error in initializing the repository", err);
  }
}

module.exports = { initRepo };

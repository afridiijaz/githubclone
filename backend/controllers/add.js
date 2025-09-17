const fs = require("fs").promises;
const path = require("path");

async function addRepo(filepath) {
  const repoPath = path.resolve(process.cwd(), ".mygit");
  const stagingPath = path.join(repoPath, "staging");
  try {
    await fs.mkdir(stagingPath, { recursive: true });
    const filename = await path.basename(filepath);
    await fs.copyFile(filepath, path.join(stagingPath, filename),null, (err) => {
      if (err) {
        console.log('Error in copying file',err);
        return ;
      }
    });
    console.log(`File ${filename} added to the staging ar3a`);
  } catch (err) {
    console.error("Error in adding the file to the staging area", err);
  }
}

module.exports = { addRepo };

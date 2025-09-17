const fs = require("fs").promises;
const path = require("path");
const { s3,S3_BUCKET } = require("../config/aws-config");

async function pullRepo() {
  const repoPath = path.resolve(process.cwd(), ".mygit");
  const commitsPath = path.join(repoPath, "commits");
  try {
    const data = await s3
      .listObjectsV2({ Bucket: S3_BUCKET, Prefix: "commits/" })
      .promise();
    const objects = data.Contents;
    console.log(objects)
    for (const object of objects) {
      const key = object.Key;
      const commitDir = path.join(
        commitsPath,
        path.dirname(key).split("/").pop()
      );
      await fs.mkdir(commitDir, { recursive: true });
      const params = {
        Bucket: S3_BUCKET,
        Key: key,
      };
      const fileContents = await s3.getObject(params).promise();
      await fs.writeFile(path.join(repoPath, key), fileContents.Body);
      console.log("All comments are pulled from S3");
    }
  } catch (e) {
    console.error("Error in pulling the repo", e);
  }
}

module.exports = { pullRepo };

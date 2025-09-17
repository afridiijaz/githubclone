const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { MongoClient } = require("mongodb");
const dotenv = require("dotenv");
const ObjectId = require("mongodb").ObjectId;
const bodyParser = require("body-parser");
const express = require("express");
const app = express();
app.use(bodyParser.json());
app.use(express.json());
app.use(express.urlencoded());

dotenv.config();
const mongoUrl = process.env.ATLASDB_URL;
let client;
async function connectClient() {
  if (!client) {
    client = new MongoClient(mongoUrl, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    await client.connect();
  }
}
const signup = async (req, res) => {
  const { username, password, email } = req.body;

  if (!username || !password || !email) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    await connectClient();
    const db = client.db("githubclone");
    const usersCollection = db.collection("users");
    const user = await usersCollection.findOne({ username });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = {
      username,
      password: hashedPassword,
      email,
      repositories: [],
      followedUsers: [],
      starRepos: [],
    };
    const result = await usersCollection.insertOne(newUser);
    console.log("result ", result);
    const token = jwt.sign(
      { id: result.insertedId },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1h" }
    );
    res.json({ token, userId: result.insertedId });
  } catch (e) {
    console.error("Error during sign up", e);
    res.status(500).send("Server error");
  }
};

// login controller
const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    await connectClient();
    const db = client.db("githubclone");
    const usersCollection = db.collection("users");
    const user = await usersCollection.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET_KEY, {
      expiresIn: "1h",
    });
    res.json({ token, userId: user._id });
  } catch (e) {
    console.error("Error during login", e);
    res.status(500).send("Server error");
  }
};

// getting all users details from the database
const getAllUsers = async (req, res) => {
  try {
    await connectClient();
    const db = client.db("githubclone");
    const usersCollection = db.collection("users");
    const users = await usersCollection.find({}).toArray();
    res.json(users);
  } catch (e) {
    console.error("Error during fetching all users", e);
    res.status(500).send("Server error");
  }
};

// getting user profile details with id
const getUserProfile = async (req, res) => {
  const userID = req.params.id;

  try {
    await connectClient();
    const db = client.db("githubclone");
    const usersCollection = db.collection("users");
    const user = await usersCollection.findOne({ _id: new ObjectId(userID) });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.send(user, { messaeg: " profile fetched successfully" });
  } catch (e) {
    console.log("err msg", e);
    console.error("Error during fetching user profile", e);
    res.status(500).send("Server error", e);
  }
};

// updating user profile details with id
const updateUserProfile = async (req, res) => {
  const userID = req.params.id;
  const { email, password } = req.body;

  try {
    await connectClient();
    const db = client.db("githubclone");
    const usersCollection = db.collection("users");

    let updateFields = { email };
    if (password) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      updateFields.password = hashedPassword;
    }
    const result = await usersCollection.findOneAndUpdate(
      {
        _id: new ObjectId(userID),
      },
      { $set: updateFields },
      { returnDocument: "after" }
    );
    if (!result) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(result, { message: "Profile updated successfully" });
  } catch (e) {
    console.error("Error during updating user profile", e);
    res.status(500).send("Server error");
  }
};

// deleting user profile with id
const deleteUserProfile = async (req, res) => {
  const userID = req.params.id;
  try {
    await connectClient();
    const db = client.db("githubclone");
    const usersCollection = db.collection("users");
    const result = await usersCollection.deleteOne({
      _id: new ObjectId(userID),
    });
    console.log(result);
    if (!(result.deletedCount === 1)) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ message: "User deleted successfully" });
  } catch (e) {
    console.error("Error during deleting user profile", e);
    res.status(500).send("Server error");
  }
};

module.exports = {
  getAllUsers,
  signup,
  login,
  getUserProfile,
  updateUserProfile,
  deleteUserProfile,
};

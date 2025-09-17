const mongoose = require("mongoose");
const Repository = require("../models/repoModel");
const Issue = require("../models/issueModel");
const User = require("../models/userModel");

// create a new repository
const createRopository = async (req, res) => {
  const { owner, name, issues, description, content, visibility } = req.body;
  console.log("Request body:", req.body);
  try {
    if (!name) {
      return res.status(400).json({ message: "Repository name is required" });
    }
    if (!mongoose.Types.ObjectId.isValid(owner)) {
      return res.status(400).json({ message: "Invalid owner ID" });
    }
    const newRepository = new Repository({
      name,
      owner,
      issues,
      description,
      content,
      visibility,
    });
    const result = await newRepository.save();
    res.status(201).json({
      message: "Repository created successfully",
      repositoryId: result._id,
    });
  } catch (e) {
    console.error("Error creating repository:", e);
    res.status(500).send("Internal Server Error");
  }
};

// get all repositories
const getAllReopositories = async (req, res) => {
  try {
    const repositories = await Repository.find({})
      .populate("owner")
      .populate("issues");
    if (!repositories || repositories.length === 0) {
      return res.status(404).json({ message: "No repositories found" });
    }
    res.send(repositories);
  } catch (e) {
    console.error("Error fetching repositories:", e);
    res.status(500).send("Internal Server Error");
  }
};

// get specific Repo by its ID
const fetchRepositoryById = async (req, res) => {
  const repoId = req.params.id;
  try {
    const repository = await Repository.findById(repoId)
      .populate("owner")
      .populate("issues");
    if (!repository || repository.length === 0) {
      return res
        .status(404)
        .json({ message: `No repository found with this ID ${repoId} ` });
    }
    res.send(repository);
  } catch (e) {
    console.error("Error during fetching specific repo ", e);
    res.status(500).send("Internal Server Error");
  }
};

// get by the name
const fetchRepositoryByName = async (req, res) => {
  const repoName = req.params.name;
  console.log("reponame", repoName);
  try {
    const repository = await Repository.find({ name: repoName })
      .populate("owner")
      .populate("issues");
    if (!repository || repository.length === 0) {
      return res
        .status(404)
        .json({ message: `No repository found with this Name ${repoName} ` });
    }
    res.send(repository);
  } catch (e) {
    consoel.error("Error during fetching specific repo ", e);
    res.status(500).send("Internal Server Error");
  }
};

// get all repositories for the current user
const fetchRepositoriesForCurrentUser = async (req, res) => {
  const {userId} = req.params;
  console.log("user id for curr user",userId,' req.user',req.user);
  try {
    const repositories = await Repository.find({ owner: userId }).populate("owner");
    console.log('current user repositories ',repositories);
    if (!repositories || repositories.length == 0) {
      return res.status(404).json({ message: "No repositories found" });
    }
    res.json({ message: "Repositories fetched successfully", repositories });
  } catch (e) {
    console.error(
      "Error during fetching repositories for current user",
      e.message
    );
    res.status(500).send("Internal Server Error");
  }
};

// update repository by ID
const updateRepositoryById = async (req, res) => {
  const { id } = req.params;
  const { content, description } = req.body;
  try {
    const repository = await Repository.findById(id);
    if (!repository || repository.length == 0) {
      return res.status(404).json({ error: "Repository not found" });
    }
    repository.content.push(content);
    repository.description = description;
    const updatedRepo = await repository.save();
    res.json({
      message: "Repository updated successfully",
      repository: updatedRepo,
    });
  } catch (e) {
    console.error("Error during updating repository by ID ", e.message);
    res.status(500).send("internal server error");
  }
};

// toggle the repo visibility by its id
const toggleVisibilityById = async (req, res) => {
  const { id } = req.params;
  try {
    const repository = await Repository.findById(id);
    if (!repository || repository.length == 0) {
      return res.status(404).json({ message: "No repo found for toggling" });
    }
    repository.visibility = !repository.visibility;
    const updatedRepo = await repository.save();
    res.json({
      message: "Repository toggled successfully ",
      repository: updatedRepo,
    });
  } catch (e) {
    console.error(
      "Error during toggling the visibility of the repo",
      e.message
    );
    res.status(500).send("Internal server error");
  }
};

// deleting repo by its id
const deleteRepositoryById = async (req, res) => {
  const { id } = req.params;
  try {
    const repository = await Repository.findByIdAndDelete(id);
   
    if (!repository) {
      return res.status(404).json({ message: "No repo found" });
    }
    res.json({message:"Repository deleted successfully",repository});
  } catch (e) {
    console.error("Error during deletion of a user : ", e.message);
    res.status(500).send(`Internal server error : ${e.message}`);
  }
};

module.exports = {
  createRopository,
  getAllReopositories,
  fetchRepositoryById,
  fetchRepositoryByName,
  fetchRepositoriesForCurrentUser,
  updateRepositoryById,
  toggleVisibilityById,
  deleteRepositoryById,
};

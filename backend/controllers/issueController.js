const mongoose = require("mongoose");
const Repository = require("../models/repoModel");
const Issue = require("../models/issueModel");
const User = require("../models/userModel");

// repo is needed to create an issue
const createIssue = async (req, res) => {
  const { title, description, repository } = req.body;

  try {
    const repo = await Repository.findById(repository);
    if (repo === null) {
      return res
        .status(404)
        .json({ error: `No repository fouund with this ID ${repository}` });
    }

    const issue = new Issue({
      title,
      description,
      repository,
    });
    await issue.save();
    res.status(201).json({ message: "Issue created ", issue });
  } catch (e) {
    console.error(`Error during creating issue : ${e.message}`);
    res.status(500).send(`server internal error : ${e.message}`);
  }
};

// update issue by its id
const updateIssueById = async (req, res) => {
  const { id } = req.params;
  const { title, description, status } = req.body;

  try {
    const issue = await Issue.findById(id);
    if (issue === null) {
      return res.status(404).json({ error: `Issue not found with id : ${id}` });
    }
    issue.title = title;
    issue.description = description;
    issue.status = status;
    await issue.save();
    res.json({ message: "Issue updated ", issue });
  } catch (e) {
    console.error(`error during updation issue by id ${e.message}`);
    res.status(500).send(`error during updation issue by id ${e.message}`);
  }
};

const deleteIssueById = async (req, res) => {
  const { id } = req.params;
  try {
    const issue = await Issue.findByIdAndDelete(id);

    if (!issue) {
      return res
        .status(404)
        .json({ message: `No repository found with ID : ${id} to delete` });
    }
    res.json({ message: `Issue deleted  with ${id}`, issue });
  } catch (e) {
    console.error(`error during deleting issue by id ${e.message}`);
    res.status(500).send(`error during deleting issue by id ${e.message}`);
  }
};

// repo ID is needed
const getAllIussues = async (req, res) => {
  const {id} = req.params;
  try {
    const issues = await Issue.find({repository:id});
    if (!issues || issues.length == 0) {
      return res.status(404).json({error:"No issues found "});
    }
    res.json({message:"Issue : ",issues})
  } catch (e) {
    console.error(`Error during getting all issues : ${e.message}`);
    res.status(500).send(`Internal server error : ${e.message}`);
  }
};

// repo ID is needed
const getIssueById = async (req, res) => {
    const {id} = req.params;
  try {
    const issues = await Issue.findById(id);
    if (!issues || issues.length == 0) {
      return res.status(404).json({error:`No issues found with ID : ${id} `});
    }
    res.json({message:`Issue with id : ${id}  `,issues})
  } catch (e) {
    console.error(`Error during getting all issues : ${e.message}`);
    res.status(500).send(`Internal server error : ${e.message}`);
  }
};

module.exports = {
  createIssue,
  updateIssueById,
  deleteIssueById,
  getAllIussues,
  getIssueById,
};

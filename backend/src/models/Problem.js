//backend/models/Problem.js
import mongoose from "mongoose";

const TestcaseSchema = new mongoose.Schema(
  {
    input: String,
    expected: String
  },
  { _id: false }
);

const OptimalSolutionSchema = new mongoose.Schema(
  {
    code: String,
    timeComplexity: String,
    spaceComplexity: String
  },
  { _id: false }
);

const ProblemSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true
  },

  name: {
    type: String,
    required: true
  },

  intentLabel: {
    type: String,
    required: true,
    index: true
  },

  language: {
    type: String,
    required: true
  },

  description: {
    type: String
  },

  category: {
    type: String,
    index: true
  },

  evaluation: {
    testcases: [TestcaseSchema]
  },

  optimalSolution: OptimalSolutionSchema
});

export default mongoose.model("Problem", ProblemSchema);

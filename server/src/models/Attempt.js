import mongoose from 'mongoose';

const attemptSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      default: 'anonymous'
    },
    assignmentId: {
      type: String,
      required: true,
      index: true
    },
    query: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['success', 'error'],
      required: true
    },
    rowCount: {
      type: Number,
      default: 0
    },
    executionTimeMs: {
      type: Number,
      default: 0
    },
    errorMessage: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

export const Attempt = mongoose.model('Attempt', attemptSchema);

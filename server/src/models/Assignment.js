import mongoose from 'mongoose';

const columnSchema = new mongoose.Schema(
  {
    columnName: { type: String, required: true },
    dataType: { type: String, required: true }
  },
  { _id: false }
);

const sampleTableSchema = new mongoose.Schema(
  {
    tableName: { type: String, required: true },
    columns: [columnSchema],
    rows: [mongoose.Schema.Types.Mixed]
  },
  { _id: false }
);

const assignmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    question: { type: String, required: true },
    sampleTables: [sampleTableSchema],
    expectedOutput: {
      type: { type: String, enum: ['table', 'single_value', 'column', 'count'] },
      value: mongoose.Schema.Types.Mixed
    }
  },
  { timestamps: true }
);

export const Assignment = mongoose.model('Assignment', assignmentSchema);

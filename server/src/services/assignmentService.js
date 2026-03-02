import mongoose from 'mongoose';
import { pgPool } from '../config/postgres.js';
import { Assignment } from '../models/Assignment.js';
import { Attempt } from '../models/Attempt.js';
import { ensureAssignmentSchema, getSchemaName } from './sandboxService.js';
import { ensureAllowedTableAccess, normalizeSql } from '../utils/sqlGuards.js';

const MAX_RESULT_ROWS = 200;

function createNotFoundError(message) {
  const error = new Error(message);
  error.statusCode = 404;
  return error;
}

export async function getAssignments() {
  const assignments = await Assignment.find({}, 'title description question').lean();

  return assignments.map((doc) => ({
    id: doc._id.toString(),
    title: doc.title,
    description: doc.question,
    difficulty: doc.description
  }));
}

export async function getAssignmentDetails(assignmentId) {
  const assignment = await Assignment.findById(assignmentId).lean();

  if (!assignment) {
    throw createNotFoundError(`Assignment ${assignmentId} not found.`);
  }

  const tableSchemas = (assignment.sampleTables || []).map((table) => ({
    tableName: table.tableName,
    columns: table.columns.map((col) => ({
      columnName: col.columnName,
      dataType: col.dataType
    }))
  }));

  const sampleData = {};
  for (const table of assignment.sampleTables || []) {
    sampleData[table.tableName] = table.rows || [];
  }

  return {
    id: assignment._id.toString(),
    title: assignment.title,
    description: assignment.description,
    difficulty: assignment.description,
    question: assignment.question,
    requirements: [],
    starterQuery: '-- Write your SQL query here',
    allowedTables: (assignment.sampleTables || []).map((t) => t.tableName),
    tableSchemas,
    sampleData,
    expectedOutput: assignment.expectedOutput || null
  };
}

export async function executeAssignmentQuery({
  assignmentId,
  query,
  userId = 'anonymous'
}) {
  const assignment = await Assignment.findById(assignmentId).lean();

  if (!assignment) {
    throw createNotFoundError(`Assignment ${assignmentId} not found.`);
  }

  const allowedTables = (assignment.sampleTables || []).map((t) => t.tableName);
  const cleanedQuery = normalizeSql(query);
  ensureAllowedTableAccess(cleanedQuery, allowedTables);

  await ensureAssignmentSchema(assignmentId, assignment.sampleTables || []);
  const schema = getSchemaName(assignmentId);

  const client = await pgPool.connect();
  const startedAt = Date.now();

  let status = 'error';
  let rowCount = 0;
  let executionTimeMs = 0;
  let errorMessage = '';

  try {
    await client.query('BEGIN TRANSACTION READ ONLY');
    await client.query(`SET LOCAL search_path TO "${schema}"`);
    await client.query('SET LOCAL statement_timeout = 5000');

    const dbResult = await client.query(cleanedQuery);

    await client.query('COMMIT');

    status = 'success';
    rowCount = dbResult.rowCount ?? dbResult.rows.length;
    executionTimeMs = Date.now() - startedAt;

    const rows = dbResult.rows.slice(0, MAX_RESULT_ROWS);
    const truncated = dbResult.rows.length > MAX_RESULT_ROWS;

    await logAttempt({
      userId,
      assignmentId,
      query: cleanedQuery,
      status,
      rowCount,
      executionTimeMs,
      errorMessage
    });

    return {
      columns: dbResult.fields.map((field) => field.name),
      rows,
      rowCount,
      truncated,
      executionTimeMs
    };
  } catch (error) {
    await client.query('ROLLBACK');

    rowCount = 0;
    executionTimeMs = Date.now() - startedAt;
    errorMessage = normalizePgError(error.message);

    await logAttempt({
      userId,
      assignmentId,
      query: cleanedQuery,
      status,
      rowCount,
      executionTimeMs,
      errorMessage
    });

    const output = new Error(errorMessage);
    output.statusCode = 400;
    throw output;
  } finally {
    client.release();
  }
}

async function logAttempt(payload) {
  if (mongoose.connection.readyState !== 1) {
    return;
  }

  try {
    await Attempt.create(payload);
  } catch {
    // Attempt logging should never block query responses.
  }
}

function normalizePgError(message) {
  if (!message) {
    return 'Query failed.';
  }

  return message.replace(/\n/g, ' ').trim();
}

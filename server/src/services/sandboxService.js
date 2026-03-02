import { pgPool } from '../config/postgres.js';
import { sanitizeIdentifier } from '../utils/sqlGuards.js';

const readySchemas = new Set();

function schemaName(assignmentId) {
    return `workspace_${assignmentId}`;
}

function mapDataType(mongoType) {
    const mapping = {
        INTEGER: 'INTEGER',
        INT: 'INTEGER',
        TEXT: 'TEXT',
        VARCHAR: 'VARCHAR(255)',
        REAL: 'REAL',
        FLOAT: 'REAL',
        NUMERIC: 'NUMERIC(12,2)',
        DECIMAL: 'NUMERIC(12,2)',
        DATE: 'DATE',
        BOOLEAN: 'BOOLEAN',
        SERIAL: 'SERIAL'
    };

    return mapping[mongoType.toUpperCase()] || 'TEXT';
}

export async function ensureAssignmentSchema(assignmentId, sampleTables) {
    const key = String(assignmentId);

    if (readySchemas.has(key)) {
        return schemaName(key);
    }

    const schema = schemaName(key);
    const client = await pgPool.connect();

    try {
        await client.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);

        for (const table of sampleTables) {
            const safeTable = sanitizeIdentifier(table.tableName);
            const qualifiedTable = `"${schema}".${safeTable}`;

            const columnDefs = table.columns
                .map((col) => `${sanitizeIdentifier(col.columnName)} ${mapDataType(col.dataType)}`)
                .join(', ');

            await client.query(`CREATE TABLE IF NOT EXISTS ${qualifiedTable} (${columnDefs})`);

            const existingRows = await client.query(`SELECT COUNT(*) AS cnt FROM ${qualifiedTable}`);

            if (Number(existingRows.rows[0].cnt) === 0 && table.rows?.length) {
                for (const row of table.rows) {
                    const colNames = table.columns.map((col) => sanitizeIdentifier(col.columnName)).join(', ');
                    const placeholders = table.columns.map((_, i) => `$${i + 1}`).join(', ');
                    const values = table.columns.map((col) => row[col.columnName] ?? null);

                    await client.query(
                        `INSERT INTO ${qualifiedTable} (${colNames}) VALUES (${placeholders})`,
                        values
                    );
                }
            }
        }

        readySchemas.add(key);
    } finally {
        client.release();
    }

    return schema;
}

export function getSchemaName(assignmentId) {
    return schemaName(String(assignmentId));
}

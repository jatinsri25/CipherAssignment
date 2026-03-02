import { ensureAllowedTableAccess, normalizeSql } from '../utils/sqlGuards.js';

export function validateSqlPayload(req, _res, next) {
  try {
    const { query } = req.body;
    const normalizedQuery = normalizeSql(query);
    req.normalizedQuery = normalizedQuery;
    next();
  } catch (error) {
    next(error);
  }
}

export function validateTablesForAssignment(allowedTables) {
  return (req, _res, next) => {
    try {
      ensureAllowedTableAccess(req.normalizedQuery, allowedTables);
      next();
    } catch (error) {
      next(error);
    }
  };
}

const { getSharedRepository } = require("./three-portal-api");
const { createPostgresCareerOSRepository } = require("./postgres-careeros-repository");

let postgresRepository;
function getCareerRepository(environment = process.env) {
  const backend = String(environment.CAREEROS_DATA_BACKEND || "").toLowerCase();
  if (backend === "postgres") {
    if (!environment.DATABASE_URL) return null;
    postgresRepository ||= createPostgresCareerOSRepository(environment);
    return postgresRepository;
  }
  if (environment.NODE_ENV === "production") return null;
  return getSharedRepository();
}

module.exports = { getCareerRepository };

const { createInMemoryRepository } = require("./in-memory-careeros-repository");
const { createPostgresCareerOSRepository } = require("./postgres-careeros-repository");

let localRepository;
let postgresRepository;
function getSharedRepository() {
  if (!localRepository) {
    localRepository = createInMemoryRepository();
    localRepository.ensureGuidanceDemoFixtures?.();
  }
  return localRepository;
}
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

module.exports = { getCareerRepository, getSharedRepository };

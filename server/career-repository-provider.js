const { createInMemoryRepository } = require("./in-memory-careeros-repository");
const { createPostgresCareerOSRepository } = require("./postgres-careeros-repository");

let localRepository;
let postgresRepository;
const fixtureInitializations = new WeakMap();
function ensureCareerRepositoryFixtures(repository) {
  if (!repository || typeof repository.ensureGuidanceDemoFixtures !== "function") return Promise.resolve();
  if (!fixtureInitializations.has(repository)) {
    const initialization = Promise.resolve().then(() => repository.ensureGuidanceDemoFixtures()).catch((error) => {
      fixtureInitializations.delete(repository);
      throw error;
    });
    fixtureInitializations.set(repository, initialization);
  }
  return fixtureInitializations.get(repository);
}
function getSharedRepository() {
  if (!localRepository) {
    localRepository = createInMemoryRepository();
    void ensureCareerRepositoryFixtures(localRepository);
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

module.exports = { ensureCareerRepositoryFixtures, getCareerRepository, getSharedRepository };

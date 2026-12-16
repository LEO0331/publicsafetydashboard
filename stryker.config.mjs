export default {
  mutate: ["src/server/publication.ts", "src/server/admin-session.ts"],
  testRunner:"command",
  commandRunner:{command:"npx tsx --test tests/verification/mutation-contract.test.mjs"},
  reporters:["clear-text","progress","json"],
  jsonReporter:{fileName:"reports/mutation/mutation.json"},
  thresholds:{high:90,low:80,break:0},
  timeoutMS:15000,
  concurrency:2,
  ignorePatterns:[".next",".tmp-test","drizzle/*.db","data/seed","reports","test-results"]
};

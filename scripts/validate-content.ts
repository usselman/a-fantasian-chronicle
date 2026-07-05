import { validateSeeds } from "../src/generation/validate";

const countArg = process.argv.indexOf("--count");
const count = countArg >= 0 ? Number(process.argv[countArg + 1]) : 1000;
const result = validateSeeds(count);
if (result.failures.length > 0) {
  console.error(
    `Validated ${result.checked} seeds with ${result.failures.length} failures`,
  );
  console.error(result.failures.slice(0, 25).join("\n"));
  process.exit(1);
}
console.log(`Validated ${result.checked} seeds with 0 failures`);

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
console.log(
  `Diversity: ${JSON.stringify({
    uniquePersonalNames: result.metrics.uniquePersonalNames,
    uniquePlaces: result.metrics.uniquePlaces,
    uniqueManuscripts: result.metrics.uniqueManuscripts,
    uniqueFirstSentences: result.metrics.uniqueFirstSentences,
    uniqueParagraphs: result.metrics.uniqueParagraphs,
    averageBlocks: Number(result.metrics.averageBlocks.toFixed(2)),
    averageAnnotations: Number(result.metrics.averageAnnotations.toFixed(2)),
  })}`,
);

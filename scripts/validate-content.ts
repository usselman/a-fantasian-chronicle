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

function percentile(values: readonly number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * p))];
}

const primaryStats = Object.fromEntries(
  Object.entries(result.metrics.primaryWordCountsByFamily).map(
    ([family, values]) => [
      family,
      {
        count: values.length,
        avg: Number(
          (values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1),
        ),
        p10: percentile(values, 0.1),
        p50: percentile(values, 0.5),
        p90: percentile(values, 0.9),
      },
    ],
  ),
);
console.log(`Primary lengths: ${JSON.stringify(primaryStats)}`);
console.log(
  `Commentary lengths: ${JSON.stringify({
    count: result.metrics.anomalyWordCounts.length,
    max: Math.max(0, ...result.metrics.anomalyWordCounts),
    p50: percentile(result.metrics.anomalyWordCounts, 0.5),
    p90: percentile(result.metrics.anomalyWordCounts, 0.9),
  })}`,
);
console.log(
  `Integrity: ${JSON.stringify({
    repeatedParagraphs: result.metrics.repeatedParagraphs.length,
    unresolvedTokenCount: result.metrics.unresolvedTokenCount,
  })}`,
);

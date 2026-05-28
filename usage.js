function estimateTokens(text) {

  if (!text) return 0;

  return Math.ceil(text.length / 4);
}

function calculateUsageScore(inputTokens, outputTokens) {

  return Math.ceil(
    (inputTokens * 0.6) +
    (outputTokens * 0.4)
  );
}
import rawTestData from '../data/testData.json';

const repeatToLength = (source: string, length: number): string =>
  source.repeat(Math.ceil(length / source.length)).slice(0, length);

const abstract = rawTestData.abstract;

export const testData = {
  ...rawTestData,
  abstract: {
    ...abstract,
    validBoundary: repeatToLength(abstract.boundarySource, abstract.maximumLength),
    invalidBoundary: repeatToLength(abstract.boundarySource, abstract.maximumLength + 1),
  },
} as const;

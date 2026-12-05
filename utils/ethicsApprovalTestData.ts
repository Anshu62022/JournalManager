// Test data catalogue for the Ethics Approval explanation textbox, keyed by test-data id.
// TD12 / TD13 (boundary at MAX and MAX+1) are intentionally not defined until the field's maximum length is known.
export const ethicsApprovalTestData: Record<string, string> = {
  TD01: 'Study involved no human or animal subjects',
  TD02: 'Review123',
  TD03: '987654321',
  TD04: 'A',
  TD05: 'a1',
  TD06: '   ',
  TD07: ' Valid reason ',
  TD08: '@#$%^&*()',
  TD09: 'Reason #1 @ site-2 (approved)',
  TD10: "<script>alert('xss')</script>",
  TD11: "' OR '1'='1",
  TD14: 'Étude éthique 研究 123',
  TD15: 'Line1\nLine2',
  TD16: '',
};

export function resolveEthicsApprovalTestData(id: string): string {
  if (!(id in ethicsApprovalTestData)) {
    throw new Error(
      `Unknown Ethics Approval test data id "${id}". Defined ids: ${Object.keys(ethicsApprovalTestData).join(', ')}`,
    );
  }
  return ethicsApprovalTestData[id];
}

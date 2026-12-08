// Milestone 2, feature 11 "Apply, clear and shift lyrics": types for the hyphen package, which ships none.
// Spec: docs/milestones/02-editor/11-apply-clear-and-shift-lyrics.md
declare module 'hyphen/en' {
  const hyphenEn: {
    hyphenateSync(text: string): string;
  };
  export default hyphenEn;
}

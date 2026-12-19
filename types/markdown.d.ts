// Turbopack loads `*.md` imports as text (see the `turbopack.rules` entry in
// next.config.ts), so the default export is the file contents as a string.
declare module "*.md" {
  const content: string;
  export default content;
}

// One problem found while checking the content or the images: the reporter turns it into a message Ilaria can read.
export type Problem = {
  level: 'error' | 'warn';
  file: string; // path from the repo root, e.g. "content/projects/menu/index.md"
  line?: number;
  path?: string; // where inside the file, e.g. "finished[2].file" (used to find the line)
  key: string; // the message id, e.g. "palette.unknown"
  args: Record<string, unknown>; // what the message needs
};

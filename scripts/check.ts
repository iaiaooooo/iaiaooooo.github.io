// `yarn validate`: checks everything Ilaria can break and says what to fix, in Italian. --strict also stops on placeholder texts.
import { collect } from './content/collect.ts';
import { report } from './content/report.ts';

const { errors } = report(await collect('content', process.argv.includes('--strict')));
process.exit(errors ? 1 : 0);

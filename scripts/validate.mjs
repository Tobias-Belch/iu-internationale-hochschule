import { check } from './check.mjs';

process.exitCode = await check(process.argv.slice(2));

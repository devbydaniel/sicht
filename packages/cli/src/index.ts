#!/usr/bin/env node

import { Command } from 'commander';
import { openCommand } from './commands/open.js';

const program = new Command();

program
  .name('sicht')
  .description('Local-first infinite canvas for organizing Markdown notes')
  .version('1.0.0');

program
  .command('open')
  .description('Open a board')
  .option('-f, --folder <path>', 'Watch a folder for markdown files')
  .option('-s, --save-to <path>', 'Folder to save new boards to', '.')
  .option('-p, --port <number>', 'Server port', '3847')
  .option('--no-browser', 'Do not open browser automatically')
  .argument('[board]', 'Path to board.json file')
  .action(openCommand);

program.parse();

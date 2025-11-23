import { Parser } from '../domain/types.ts';
import { CsvParser } from '../worker/parsers/CsvParser.ts';
import { HtmlParser } from '../worker/parsers/HtmlParser.ts';

class PluginRegistry {
  private parsers: Parser[] = [];

  constructor() {
    this.registerParser(new CsvParser());
    this.registerParser(new HtmlParser());
  }

  registerParser(parser: Parser) {
    this.parsers.push(parser);
  }

  getParsers() {
    return this.parsers;
  }
}

export const registry = new PluginRegistry();

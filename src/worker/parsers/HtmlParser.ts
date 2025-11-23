import { Bookmark, Parser, ParsingResult } from '../../domain/types.ts';
import { createBookmarkObj } from './CsvParser.ts';
import * as cheerio from 'cheerio';

export class HtmlParser implements Parser {
  name = 'Netscape HTML Parser';

  canParse(content: string): boolean {
    return content.includes('<!DOCTYPE NETSCAPE') || content.trim().toLowerCase().startsWith('<dl');
  }

  async parse(content: string): Promise<ParsingResult> {
    const $ = cheerio.load(content);
    const result: Bookmark[] = [];

    // Recursive traversal function
    const traverse = (element: any, currentPath: string[]) => {
      const children = element.children();

      children.each((_: number, el: any) => {
        const tag = $(el).prop('tagName');
        if (tag === 'DT') {
          const h3 = $(el).children('h3');
          const dl = $(el).children('dl');
          const a = $(el).children('a');

          if (h3.length > 0) {
            const folderName = h3.text() || 'Untitled';
            // Check for DL inside DT or next sibling
            if (dl.length > 0) {
              traverse(dl, [...currentPath, folderName]);
            } else {
               const nextSibling = $(el).next();
               if (nextSibling.prop('tagName') === 'DL') {
                 traverse(nextSibling, [...currentPath, folderName]);
               }
            }
          } else if (a.length > 0) {
             const url = a.attr('href');
             const addDate = a.attr('add_date');
             const name = a.text() || 'Untitled';

             if (url && addDate) {
               const timestamp = parseInt(addDate, 10) * 1000;
               const b = createBookmarkObj(name, url, timestamp, currentPath);
               if (b) result.push(b);
             }
          }
        } else if (tag === 'DL') {
           traverse($(el), currentPath);
        }
      });
    };

    const mainDL = $('dl').first();
    if (mainDL.length > 0) {
      traverse(mainDL, []);
    } else {
      traverse($('body'), []);
    }

    return { bookmarks: result, count: result.length };
  }
}

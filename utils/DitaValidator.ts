import { type Page } from '@playwright/test';

export type XmlValidationResult = {
  wellFormed: boolean;
  rootElement: string | null;
  errors: string[];
};

/** Checks XML well-formedness and the expected root name. DTD/schema validation needs an approved DITA-OT setup. */
export class DitaValidator {
  static async validateRoot(page: Page, xml: string, expectedRoot: string): Promise<XmlValidationResult> {
    return page.evaluate(({ source, rootName }) => {
      const document = new DOMParser().parseFromString(source, 'application/xml');
      const parseError = document.querySelector('parsererror');
      const rootElement = document.documentElement?.nodeName ?? null;
      const errors = parseError ? [parseError.textContent?.trim() || 'Malformed XML.'] : [];
      if (!parseError && rootElement !== rootName) {
        errors.push(`Expected root element <${rootName}>; received <${rootElement ?? 'none'}>.`);
      }
      return { wellFormed: !parseError && rootElement === rootName, rootElement, errors };
    }, { source: xml, rootName: expectedRoot });
  }
}

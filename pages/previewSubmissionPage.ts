import { expect, Locator, Page } from '@playwright/test';
import { envConfig as config } from '../config/envConfig';
import { testData as data } from '../utils/testData';
import disclosures from '../data/previewDisclosures.json';

const recommended =
  'If your expertise helps identify the best reviewers for your work, please specify which reviewers you recommend for peer review of your work.';
const opposed =
  'We encourage you to make us aware of opposed reviewers. However, we retain the right to select reviewers independently. Examples of opposed reviewers can include anyone who may have a conflict of interest, or those who have proofread or checked your submission.';

export class PreviewSubmissionPage {
  constructor(private readonly page: Page) {}

  private async value(locator: Locator, expected: string) {
    await expect(locator).toBeVisible();
    await expect(locator).toHaveText(expected);
  }

  // The label id is stable; its parent contains the corresponding preview value.
  private async field(label: string, required = false) {
    const heading = this.page.locator(`div[id="${label}"] > div > p`).filter({ visible: true });
    await this.value(heading, label + (required ? '*' : ''));
    return heading.locator('../../..');
  }

  private async texts(scope: Locator, values: string[]) {
    for (const value of values) {
      await expect(scope.getByText(value, { exact: true }).filter({ visible: true })).toBeVisible();
    }
  }

  async heading() {
    const header = this.page.getByText('Step 4 of 4', { exact: true }).locator('..');
    await this.texts(header, [
      'Preview Submission',
      'Please review all the details of your submission carefully. Ensure that every piece of information is accurate and complete before proceeding. Once you are confident that everything is correct, you may proceed to submit your work.',
    ]);
  }

  async metadata() {
    await this.value(this.page.locator('p[id="Submission Information"]'), 'Submission Information');
    for (const [label, cy, value, required] of [
      ['Manuscript Type', 'submission-type', config.articleType, true],
      ['Article Language', 'articleLanguage', config.articleLanguage, true],
      ['Title', 'preview-title', config.extractedTitle, true],
      ['Subtitle', 'preview-subtitle', config.finalSubtitle, false],
      ['Abstract', 'preview-abstract', data.abstract.extracted, true],
      ['Number of Tables', 'numberOfTables', '11', true],
      ['Number of Words', 'numberOfWords', '21', true],
    ] as const) {
      await this.value((await this.field(label, required)).locator(`[data-cy="${cy}"]`), value);
    }
    await this.texts(await this.field('Special Issue'), ['No data available']);
    const chips = (await this.field('Keywords', true)).locator('[data-cy="keyword"]:visible');
    await expect(chips).toHaveText(data.keywords.minimumValid);
  }

  async files() {
    for (const [label, name, required] of [
      ['Manuscript', config.manuscriptFileName, true],
      ['Title Page', config.titlePageFileName, true],
      ['Cover Letter', data.coverLetter.finalUpload, false],
    ] as const) {
      await expect(
        (await this.field(label, required)).getByRole('button', { name, exact: true }),
      ).toBeVisible();
    }
    for (const [label, names, required] of [
      ['Standard Reporting Guidelines', data.reportingGuidelines.expectedFinalFiles, true],
      [data.supplementaryFiles.heading, data.supplementaryFiles.finalUploads, false],
      [
        data.supplementaryFilesNotForReview.heading,
        data.supplementaryFilesNotForReview.finalUploads,
        false,
      ],
    ] as const) {
      const group = await this.field(`${label} (${names.length})`, required);
      if (required)
        await this.value(
          group.locator('[data-cy="standard-reporting-guidelines-consent"]'),
          data.reportingGuidelines.yesLabel,
        );
      await expect(group.getByRole('button')).toHaveText(names);
    }
  }

  async figures() {
    const group = this.page
      .getByText('Figures (2)', { exact: true })
      .filter({ visible: true })
      .locator('..');
    const f = data.figures;
    for (const [name, caption, alt, file] of [
      ['Figure 1', f.figure1Caption, f.figure1AltText, f.figure1File],
      ['Figure 2', f.figure2Caption, f.figure2AltText, 'Composite Figures Provided'],
      ['Figure 2a', f.figure2aCaption, f.figure2aAltText, f.figure2aFile],
    ]) {
      const table = group.getByRole('table');
      const row = (await table.isVisible())
        ? table.getByRole('row').filter({ has: this.page.getByText(name, { exact: true }) })
        : group.getByText(name, { exact: true }).filter({ visible: true }).locator('..');
      await this.texts(row, ['Caption', 'Alt-Text', caption, alt, file]);
      const headings = (await table.isVisible()) ? table : row;
      await expect(headings.getByText(/^Caption & Alt-Text\s*\*?$/)).toBeVisible();
      await expect(headings.getByText(/^File\s*\*?$/)).toBeVisible();
    }
  }

  async authors() {
    await this.value(
      this.page.locator('[data-cy="author-information-title-text"]'),
      'Author Information (3)',
    );
    const rows = this.page.locator(
      '[data-cy="author-row"]:visible, [data-cy="author-card"]:visible',
    );
    await expect(rows).toHaveCount(3);
    const authors = [
      [
        'Anshu Kumar',
        'anshu.k@morressier.com',
        '0000-0002-9005-279X',
        'Submitting Author',
        'Aaa Trans World Express Inc, New York, United States',
        'No data available',
      ],
      [
        'Hermione Granger',
        'user@test.mail.example.com',
        'No ORCID provided',
        '',
        '102nd Intelligence Wing Massachusetts Air National Guard, Otis, United States, 02542',
        'Data curation',
      ],
      [
        'Harry James Potter',
        'kumar999anshu@gmail.com',
        'No ORCID provided',
        'Corresponding Author',
        'Morressier, Berlin, Germany, 814133',
        'No data available',
      ],
    ];
    for (const [i, [name, email, orcid, role, affiliation, contribution]] of authors.entries()) {
      const row = rows.nth(i);
      await expect(row.getByText(new RegExp(`^#?${i + 1}$`))).toBeVisible();
      for (const [cy, expected] of [
        ['author-name', name],
        ['author-email', email],
        ['author-affiliation', affiliation],
        ['contributions-cell', contribution],
      ])
        await this.value(row.locator(`[data-cy="${cy}"]`), expected);
      await this.texts(row, [orcid]);
      if (i === 0)
        await expect(
          row.locator(`a[href="https://orcid.org/${orcid}"]`).getByAltText('ORCID Logo'),
        ).toBeVisible();
      for (const badge of ['Submitting Author', 'Corresponding Author'])
        await expect(row.getByText(badge, { exact: true })).toHaveCount(badge === role ? 1 : 0);
    }
  }

  // Desktop tables and narrow-screen cards coexist in the DOM. Match only rendered rows.
  private async records(group: Locator, records: string[][], headings: string[]) {
    const rows = group.locator('[data-cy="grant-row"]:visible');
    const desktop = (await rows.count()) > 0;
    if (desktop) {
      await expect(rows).toHaveCount(records.length);
      await this.texts(group, headings);
    }
    for (const [i, values] of records.entries()) {
      const number = desktop ? String(i + 1) : `#${i + 1}`;
      const row = desktop
        ? rows.nth(i)
        : group
            .getByText(number, { exact: true })
            .filter({ visible: true })
            .locator(
              'xpath=ancestor::div[.//p[normalize-space(.)="Affiliation"] or .//p[normalize-space(.)="Funder"]][1]',
            );
      await this.texts(row, [number, ...values]);
    }
  }

  async reviewers() {
    await this.value(
      this.page.locator('[data-cy="submission-preferences-title-text"]'),
      'Submission Preferences',
    );
    const common = [
      'Google Beijing Institute, China',
      'Herzliya, Tel Aviv District, IL, Afghanistan',
    ];
    for (const [label, records] of [
      [
        recommended,
        [
          ['Asha V', 'asha.v@morressier.com', common[0], 'This is an experienced reviewer.'],
          [
            'Vidya P',
            'vidya.p@molecularconnections.com',
            common[1],
            'The manuscript contributes to the field but requires clarification of key aspects and a more comprehensive discussion of the results. Addressing these concerns will improve its scientific merit.',
          ],
        ],
      ],
      [
        opposed,
        [
          [
            'Preethi S',
            'preethi.s@morressier.com',
            common[0],
            'This reviewer has a potential conflict of interest.',
          ],
          [
            'Bharath M',
            'bharath.m@molecularconnections.com',
            common[1],
            'The reviewer has previously collaborated with the authors and may have a potential conflict of interest.',
          ],
        ],
      ],
    ] as [string, string[][]][]) {
      const group = await this.field(label);
      await this.texts(group, ['Yes']);
      await this.records(group, records, ['Affiliation', 'Reason for Recommendation']);
    }
  }

  async funding() {
    const group = await this.field('Funding Information', true);
    await this.value(group.locator('[data-cy="publishing-model"]'), 'Externally funded');
    await this.records(
      group,
      [
        [
          "Arizona Governor's Office of Highway Safety",
          'R01GM123456',
          'R21CA654321',
          'U01AI987654',
          'P30DK112233',
          'K99HL445566',
        ],
        ['This is not valid funder', 'No data available'],
      ],
      ['Funder', 'Grant or Award Numbers'],
    );
  }

  async declarations() {
    const conflict = await this.field('Do you have any conflict of interest?', true);
    await this.texts(conflict, ['Yes', `Details: ${disclosures.conflict}`]);
    const ai = await this.field(
      'Did you use AI Tools (e.g., ChatGPT) to generate any element (including figures) within your manuscript?',
      true,
    );
    await this.texts(ai, [
      'Yes',
      '• Language editing',
      '• Manuscript generation',
      `Acknowledgement: ${disclosures.ai}`,
    ]);
    const preprint = await this.field('Is this paper available on a preprint server?', true);
    const url = 'https://ARXIV.ORG/abs/2401.12345';
    await this.texts(preprint, ['Yes', 'Preprint link:', url]);
    await expect(preprint.getByRole('link', { name: url, exact: true })).toHaveAttribute(
      'href',
      url,
    );
    await this.texts(
      await this.field('Is this paper a part of a number of papers from the same data set ?', true),
      [
        'Yes',
        'Related publication: Baseline Analysis, https://example.org/publications/study-a. The current submission investigates a different research question and reports additional follow-up findings from the shared dataset.',
      ],
    );
    await this.texts(
      await this.field(
        'Did this project receive ethical approval from a formal institutional review board (IRB)?',
        true,
      ),
      [
        'No',
        'Ethical Approval:',
        'Human Research Ethics Committee (HREC), National Institute of Medical Sciences',
      ],
    );
    await this.texts(
      await this.field(
        'Have you explicitly acknowledged this ethics approval in your manuscript, within the methods section?',
        true,
      ),
      ['No', 'Ethics Approval:', 'Study involved no human or animal subjects'],
    );
  }
}

import { Given, Then } from '@cucumber/cucumber';
import { JournalManagerWorld } from '../support/world';
import { PreviewSubmissionPage } from '../../pages/previewSubmissionPage';

Given(
  'the author continues with the workflow session from Scenario 118',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyWorkflowStep(4);
  },
);

const checks = {
  'the preview displays its heading and review instructions': 'heading',
  'the preview displays the manuscript metadata, keywords and word and table counts': 'metadata',
  'the preview displays the submitted files and reporting guidelines consent': 'files',
  'the preview displays the two figures and composite Figure 2a': 'figures',
  'the preview displays the three authors with their roles, affiliations and contributions':
    'authors',
  'the preview displays the recommended and opposed reviewers with their reasons': 'reviewers',
  'the preview displays the funding sources and grant numbers': 'funding',
  'the preview displays the conflict, AI, preprint, dataset and ethics declarations':
    'declarations',
} as const;
for (const [step, method] of Object.entries(checks)) {
  Then(step, async function (this: JournalManagerWorld) {
    await new PreviewSubmissionPage(this.page)[method]();
  });
}

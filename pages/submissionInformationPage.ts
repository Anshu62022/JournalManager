import fs from 'fs';
import path from 'path';
import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './basePage';
import { resolveUploadFile } from '../utils/uploadFile';

// The app words this warning "Reviewer email matches ..." (older builds: "Reviewer name or email matches ...").
const AUTHOR_MATCH_WARNING =
  /^Reviewer (name or )?email matches an author or co-author; please verify before proceeding\.$/;

type SubmissionState = { url: string };

export class SubmissionInformationPage extends BasePage {
  private ethicalApprovalRadio(value: 'true' | 'false') {
    return this.page.locator(
      `input[type="radio"][name="metadata.ethicalApproval.exists"][value="${value}"]`,
    );
  }

  private ethicalApprovalSection() {
    return this.ethicalApprovalRadio('false').locator(
      'xpath=ancestor::div[.//p[normalize-space(.)="Ethical Approval*"]][1]',
    );
  }

  private ethicalApprovalDetailsInput() {
    return this.page.locator('textarea[name="metadata.ethicalApproval.value"]');
  }

  private ethicalApprovalDetailsHeading(choice: string) {
    if (!['Yes', 'No'].includes(choice))
      throw new Error(`Unknown Ethical Approval option: ${choice}`);
    const label =
      choice === 'Yes'
        ? 'If yes, please provide name of IRB and ethical approval number:'
        : 'If no, was your project approved by any other approval process? Please provide the name of the panel below:';
    return this.page.locator(`[id="${label}"]`);
  }

  async verifyEthicalApprovalField() {
    const section = this.ethicalApprovalSection();
    const heading = section.getByText('Ethical Approval*', { exact: true });
    await expect(heading).toBeVisible();
    await expect(heading.locator('span')).toHaveText('*');
    await expect(
      section.getByText(
        'Did this project receive ethical approval from a formal institutional review board (IRB)?',
        { exact: true },
      ),
    ).toBeVisible();
    for (const value of ['true', 'false'] as const) {
      const label = section.locator(`label[for="metadata.ethicalApproval.exists-${value}"]`);
      await expect(label).toBeVisible();
      await expect(label).toHaveText(value === 'true' ? 'Yes' : 'No');
      await expect(this.ethicalApprovalRadio(value)).toBeVisible();
      await expect(this.ethicalApprovalRadio(value)).toBeEnabled();
    }
  }

  async verifyEthicalApprovalUnselected() {
    await expect(this.ethicalApprovalRadio('true')).not.toBeChecked();
    await expect(this.ethicalApprovalRadio('false')).not.toBeChecked();
  }

  async selectEthicalApproval(choice: string) {
    if (!['Yes', 'No'].includes(choice))
      throw new Error(`Unknown Ethical Approval option: ${choice}`);
    const value = choice === 'Yes' ? 'true' : 'false';
    await this.page.locator(`label[for="metadata.ethicalApproval.exists-${value}"]`).click();
    await expect(this.ethicalApprovalRadio(value)).toBeChecked();
    await expect(this.ethicalApprovalRadio(value === 'true' ? 'false' : 'true')).not.toBeChecked();
  }

  async verifyEthicalApprovalDetailsField(choice: string) {
    const heading = this.ethicalApprovalDetailsHeading(choice);
    await expect(heading).toBeVisible();
    await expect(heading).toHaveText(`${await heading.getAttribute('id')}*`);
    await expect(heading.locator('span')).toHaveText('*');
    await expect(this.ethicalApprovalDetailsHeading(choice === 'Yes' ? 'No' : 'Yes')).toBeHidden();
    await expect(this.ethicalApprovalDetailsInput()).toBeVisible();
    await expect(this.ethicalApprovalDetailsInput()).toBeEditable();
    await expect(this.ethicalApprovalDetailsInput()).toHaveAttribute(
      'placeholder',
      'Enter ethical approval',
    );
  }

  async fillAlternativeApprovalPanel(name: string) {
    await this.verifyEthicalApprovalDetailsField('No');
    const input = this.ethicalApprovalDetailsInput();
    await input.fill(name);
    await input.blur();
    await expect(input).toHaveValue(name);
  }

  async verifyEthicalApprovalDetailsErrorCleared() {
    const field = this.ethicalApprovalDetailsInput().locator('..');
    await expect(field.getByText('Ethical Approval is required', { exact: true })).toBeHidden();
  }

  async clearEthicalApprovalDetails() {
    await this.ethicalApprovalDetailsInput().fill('');
    await expect(this.ethicalApprovalDetailsInput()).toHaveValue('');
  }

  async verifyEthicalApprovalChoiceError() {
    await this.verifyAuthorControlMessage(
      this.ethicalApprovalSection().locator('label[for="metadata.ethicalApproval.exists-false"]'),
      this.ethicalApprovalSection().getByText('Ethical Approval is required', { exact: true }),
      'triangle-exclamation',
    );
  }

  async verifyEthicalApprovalDetailsError() {
    const input = this.ethicalApprovalDetailsInput();
    const field = input.locator('..');
    await this.verifyAuthorControlMessage(
      input,
      field.getByText('Ethical Approval is required', { exact: true }),
      'triangle-exclamation',
    );
  }

  // ---- Ethics Approval (note: the radio values are inverted: Yes = "false", No = "true") ----
  private ethicsApprovalRadio(value: 'true' | 'false') {
    return this.page.locator(
      `input[type="radio"][name="metadata.ethicsApproval.exists"][value="${value}"]`,
    );
  }

  private ethicsApprovalValue(choice: string): 'true' | 'false' {
    if (!['Yes', 'No'].includes(choice))
      throw new Error(`Unknown Ethics Approval option: ${choice}`);
    return choice === 'Yes' ? 'false' : 'true';
  }

  private ethicsApprovalSection() {
    return this.ethicsApprovalRadio('false').locator(
      'xpath=ancestor::div[.//p[normalize-space(.)="Ethics Approval*"]][1]',
    );
  }

  private ethicsApprovalLabel(choice: string) {
    return this.ethicsApprovalSection().locator(
      `label[for="metadata.ethicsApproval.exists-${this.ethicsApprovalValue(choice)}"]`,
    );
  }

  private ethicsApprovalExplanationLabel(text: string) {
    return this.page.locator(`[id="${text}"]`);
  }

  private ethicsApprovalExplanationInput() {
    return this.page.locator('textarea[name="metadata.ethicsApproval.value"]');
  }

  async verifyEthicsApprovalFieldLabel(label: string) {
    const heading = this.ethicsApprovalSection().getByText(`${label}*`, { exact: true });
    await expect(heading).toBeVisible();
    await expect(heading.locator('span')).toHaveText('*');
  }

  async verifyEthicsApprovalSubtext(subtext: string) {
    await expect(this.ethicsApprovalSection().getByText(subtext, { exact: true })).toBeVisible();
  }

  async verifyEthicsApprovalOptionsDisplayed(first: string, second: string) {
    for (const choice of [first, second]) {
      const label = this.ethicsApprovalLabel(choice);
      await expect(label).toBeVisible();
      await expect(label).toHaveText(choice);
      await expect(this.ethicsApprovalRadio(this.ethicsApprovalValue(choice))).toBeVisible();
    }
  }

  async verifyEthicsApprovalOptionsEnabled() {
    for (const choice of ['Yes', 'No']) {
      await expect(this.ethicsApprovalRadio(this.ethicsApprovalValue(choice))).toBeEnabled();
    }
  }

  async verifyEthicsApprovalUnselected() {
    await expect(this.ethicsApprovalRadio('true')).not.toBeChecked();
    await expect(this.ethicsApprovalRadio('false')).not.toBeChecked();
  }

  async selectEthicsApproval(choice: string) {
    const value = this.ethicsApprovalValue(choice);
    await this.ethicsApprovalLabel(choice).click();
    await expect(this.ethicsApprovalRadio(value)).toBeChecked();
    await expect(this.ethicsApprovalRadio(value === 'true' ? 'false' : 'true')).not.toBeChecked();
  }

  async verifyEthicsApprovalSelected(choice: string, selected: boolean) {
    const radio = this.ethicsApprovalRadio(this.ethicsApprovalValue(choice));
    if (selected) await expect(radio).toBeChecked();
    else await expect(radio).not.toBeChecked();
  }

  async verifyEthicsApprovalExplanationHidden() {
    await expect(this.ethicsApprovalExplanationInput()).toBeHidden();
    await expect(
      this.ethicsApprovalExplanationLabel(
        'If not, please explain why you have not needed to do so:',
      ),
    ).toBeHidden();
  }

  async verifyEthicsApprovalExplanationLabel(text: string) {
    const label = this.ethicsApprovalExplanationLabel(text);
    await expect(label).toBeVisible();
    await expect(label).toHaveText(`${text}*`);
    await expect(label.locator('span')).toHaveText('*');
  }

  async verifyEthicsApprovalExplanationEmptyAndEnabled() {
    const input = this.ethicsApprovalExplanationInput();
    await expect(input).toBeVisible();
    await expect(input).toBeEnabled();
    await expect(input).toBeEditable();
    await expect(input).toHaveValue('');
    await expect(input).toHaveAttribute('placeholder', 'Enter ethics approval');
  }

  async fillEthicsApprovalExplanation(value: string) {
    await this.ethicsApprovalExplanationInput().fill(value);
    await expect(this.ethicsApprovalExplanationInput()).toHaveValue(value);
  }

  async clearEthicsApprovalExplanation() {
    await this.fillEthicsApprovalExplanation('');
  }

  async verifyEthicsApprovalChoiceError(message: string, choice: string) {
    await this.verifyAuthorControlMessage(
      this.ethicsApprovalLabel(choice),
      this.ethicsApprovalSection().getByText(message, { exact: true }),
      'triangle-exclamation',
    );
  }

  async verifyEthicsApprovalExplanationError(message: string) {
    const input = this.ethicsApprovalExplanationInput();
    await this.verifyAuthorControlMessage(
      input,
      input.locator('..').getByText(message, { exact: true }),
      'triangle-exclamation',
    );
  }

  async verifyNoEthicsApprovalError() {
    // Give the form a moment to run its validation after Next before asserting that nothing is shown.
    await this.page.waitForTimeout(1000);
    await expect(this.page.getByText('Ethics Approval is required', { exact: true })).toHaveCount(
      0,
    );
  }

  async verifyStillOnEthicsApprovalStep() {
    await expect(this.page.getByText('Step 3 of 4', { exact: true })).toBeVisible();
    await expect(this.ethicsApprovalSection()).toBeVisible();
  }

  // ---- Confirmations (Step 3, final section) ----
  private static readonly CONFIRMATION_CHECKBOXES = [
    {
      text: 'Confirm you have removed all identifying information from your manuscript for blind review.',
      name: 'preference.doubleAnonymousPeerReview',
    },
    {
      text: 'Confirm that all the research meets the ethical guidelines including adherence to the legal requirements of the study country.',
      name: 'metadata.ethicsChecklist',
      linked: true,
    },
    {
      text: 'Please confirm that there is no overlapping material from previous papers in this submission.',
      name: 'metadata.overlappingMaterial',
    },
    {
      text: 'Confirm this manuscript is only submitted to this journal and not published or under review elsewhere.',
      name: 'metadata.authorDeclaration',
    },
  ];

  private static normalizeText(text: string) {
    return text.replace(/\s+/g, ' ').trim();
  }

  private confirmationCheckboxName(text: string) {
    const entry = SubmissionInformationPage.CONFIRMATION_CHECKBOXES.find(
      (c) =>
        SubmissionInformationPage.normalizeText(c.text) ===
        SubmissionInformationPage.normalizeText(text),
    );
    if (!entry) throw new Error(`Unknown Confirmations checkbox text: ${text}`);
    return entry.name;
  }

  private confirmationCheckbox(text: string) {
    return this.page.locator(
      `input[type="checkbox"][name="${this.confirmationCheckboxName(text)}"]`,
    );
  }

  private confirmationCheckboxLabel(text: string) {
    return this.confirmationCheckbox(text).locator('xpath=ancestor::label[1]');
  }

  async verifyConfirmationsHeading() {
    const heading = this.page.locator('#Confirmations p');
    await expect(heading).toBeVisible();
    await expect(heading).toHaveText(/^Confirmations\s*\*$/);
    await expect(heading.getByText('*', { exact: true })).toBeVisible();
    for (const entry of SubmissionInformationPage.CONFIRMATION_CHECKBOXES) {
      await expect(
        this.page.locator(`input[type="checkbox"][name="${entry.name}"]`),
      ).toBeAttached();
    }
  }

  async verifyConfirmationCheckbox(text: string) {
    const entry = SubmissionInformationPage.CONFIRMATION_CHECKBOXES.find(
      (c) =>
        SubmissionInformationPage.normalizeText(c.text) ===
        SubmissionInformationPage.normalizeText(text),
    );
    if (!entry) throw new Error(`Unknown Confirmations checkbox text: ${text}`);
    const input = this.confirmationCheckbox(text);
    const label = this.confirmationCheckboxLabel(text);
    await expect(label).toBeVisible();
    await expect(label.locator('span.chakra-checkbox__control')).toBeVisible();
    const textSpan = label.locator('span.chakra-checkbox__label');
    await expect(textSpan).toBeVisible();
    if (entry.linked) {
      await expect(textSpan.getByRole('link', { name: 'ethical guidelines' })).toBeVisible();
      await expect(textSpan).toContainText('Confirm that all the research meets the');
      await expect(textSpan).toContainText(
        'including adherence to the legal requirements of the study country.',
      );
    } else {
      await expect(textSpan).toHaveText(text);
    }
    await expect(input).toBeEnabled();
    await expect(input).not.toBeChecked();
  }

  async openConfirmationLink(linkText: string, expectedUrl: string) {
    const link = this.page.getByRole('link', { name: linkText });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('target', '_blank');
    const [popup] = await Promise.all([
      this.page.waitForEvent('popup', { timeout: 15000 }),
      link.click(),
    ]);
    await popup.waitForLoadState('domcontentloaded');
    await expect(popup).toHaveURL(expectedUrl);
    await popup.close();
  }

  async verifyNoConfirmationSelected() {
    for (const entry of SubmissionInformationPage.CONFIRMATION_CHECKBOXES) {
      await expect(
        this.page.locator(`input[type="checkbox"][name="${entry.name}"]`),
      ).not.toBeChecked();
    }
  }

  async verifyConfirmationError(text: string, shown: boolean, message = 'Confirmation is required') {
    const label = this.confirmationCheckboxLabel(text);
    // Each sibling row has one checkbox. Other rows may still have the same error.
    const row = this.page
      .locator('#Confirmations ~ div')
      .filter({ has: this.confirmationCheckbox(text) });
    await expect(row).toHaveCount(1);
    const error = row.getByText(message, { exact: true });
    if (shown) {
      await this.verifyAuthorControlMessage(label, error, 'triangle-exclamation');
    } else {
      await expect(error).toBeHidden();
    }
  }

  async setConfirmationCheckbox(text: string, checked: boolean) {
    const input = this.confirmationCheckbox(text);
    if ((await input.isChecked()) !== checked) {
      await this.confirmationCheckboxLabel(text).locator('.chakra-checkbox__control').click();
    }
    await this.verifyConfirmationCheckboxState(text, checked);
  }

  async verifyConfirmationCheckboxState(text: string, checked: boolean) {
    await expect(this.confirmationCheckbox(text)).toBeChecked({ checked });
    const checkmark = this.confirmationCheckboxLabel(text).locator(
      '.chakra-checkbox__control[data-checked]',
    );
    await expect(checkmark).toHaveCount(checked ? 1 : 0);
  }

  async verifyAllConfirmationsChecked() {
    for (const entry of SubmissionInformationPage.CONFIRMATION_CHECKBOXES) {
      await expect(this.page.locator(`input[type="checkbox"][name="${entry.name}"]`)).toBeChecked();
    }
  }

  private sharedDatasetStepUrl?: string;

  private sharedDatasetRadio(value: 'true' | 'false') {
    return this.page.locator(
      `input[type="radio"][name="metadata.sharedDataset.exists"][value="${value}"]`,
    );
  }

  private sharedDatasetSection() {
    return this.sharedDatasetRadio('false').locator(
      'xpath=ancestor::div[.//p[normalize-space(.)="Shared Dataset*"]][1]',
    );
  }

  private relatedPublicationsHeading() {
    return this.page.locator(
      '[id="If yes, list your related publications and explain how this submission differs from them."]',
    );
  }

  private relatedPublicationsInput() {
    return this.page.locator('textarea[name="metadata.sharedDataset.value"]');
  }

  async verifySharedDatasetField() {
    const section = this.sharedDatasetSection();
    const heading = section.getByText('Shared Dataset*', { exact: true });
    await expect(heading).toBeVisible();
    await expect(heading.locator('span')).toHaveText('*');
    await expect(
      section.getByText('Is this paper a part of a number of papers from the same data set ?', {
        exact: true,
      }),
    ).toBeVisible();
    for (const value of ['true', 'false'] as const) {
      const label = section.locator(`label[for="metadata.sharedDataset.exists-${value}"]`);
      await expect(label).toBeVisible();
      await expect(label).toHaveText(value === 'true' ? 'Yes' : 'No');
      await expect(this.sharedDatasetRadio(value)).toBeVisible();
      await expect(this.sharedDatasetRadio(value)).toBeEnabled();
    }
  }

  async verifySharedDatasetUnselected() {
    await expect(this.sharedDatasetRadio('true')).not.toBeChecked();
    await expect(this.sharedDatasetRadio('false')).not.toBeChecked();
  }

  async selectSharedDataset(choice: string) {
    if (!['Yes', 'No'].includes(choice))
      throw new Error(`Unknown Shared Dataset option: ${choice}`);
    const value = choice === 'Yes' ? 'true' : 'false';
    await this.page.locator(`label[for="metadata.sharedDataset.exists-${value}"]`).click();
    await expect(this.sharedDatasetRadio(value)).toBeChecked();
    await expect(this.sharedDatasetRadio(value === 'true' ? 'false' : 'true')).not.toBeChecked();
  }

  async verifyRelatedPublicationsField() {
    const heading = this.relatedPublicationsHeading();
    await expect(heading).toBeVisible();
    await expect(heading).toHaveText(
      'If yes, list your related publications and explain how this submission differs from them.*',
    );
    await expect(heading.locator('span')).toHaveText('*');
    await expect(this.relatedPublicationsInput()).toBeVisible();
    await expect(this.relatedPublicationsInput()).toBeEditable();
    await expect(this.relatedPublicationsInput()).toHaveAttribute(
      'placeholder',
      'Enter relevant extant publications',
    );
  }

  async verifyRelatedPublicationsHidden() {
    await expect(this.relatedPublicationsHeading()).toBeHidden();
    await expect(this.relatedPublicationsInput()).toBeHidden();
  }

  async clearRelatedPublications() {
    await this.relatedPublicationsInput().fill('');
    await expect(this.relatedPublicationsInput()).toHaveValue('');
  }

  async fillRelatedPublications(value: string) {
    await this.relatedPublicationsInput().fill(value);
    await expect(this.relatedPublicationsInput()).toHaveValue(value);
  }

  async verifyNoSharedDatasetError() {
    for (const message of [
      'Please indicate whether this paper is part of a shared dataset',
      'Shared Dataset is required',
    ]) {
      await expect(this.page.getByText(message, { exact: true })).toBeHidden();
    }
  }

  async clickNextForSharedDataset() {
    this.sharedDatasetStepUrl = this.page.url();
    await this.clickNext();
  }

  async verifySharedDatasetStepUnchanged() {
    if (!this.sharedDatasetStepUrl)
      throw new Error('Click Next to validate Shared Dataset before checking the current step.');
    await expect(this.page).toHaveURL(this.sharedDatasetStepUrl);
    await this.verifySharedDatasetField();
  }

  async verifySharedDatasetChoiceError() {
    await this.verifyAuthorControlMessage(
      this.sharedDatasetSection().locator('label[for="metadata.sharedDataset.exists-false"]'),
      this.sharedDatasetSection().getByText(
        'Please indicate whether this paper is part of a shared dataset',
        { exact: true },
      ),
      'triangle-exclamation',
    );
  }

  async verifyRelatedPublicationsError(message: string) {
    await this.verifyAuthorControlMessage(
      this.relatedPublicationsInput(),
      this.page.getByText(message, { exact: true }),
      'triangle-exclamation',
    );
  }

  private preprintRadio(value: 'true' | 'false') {
    return this.page.locator(
      `input[type="radio"][name="metadata.preprint.exists"][value="${value}"]`,
    );
  }

  private preprintSection() {
    return this.preprintRadio('false').locator(
      'xpath=ancestor::div[.//p[normalize-space(.)="Preprint*"]][1]',
    );
  }

  async verifyPreprintField() {
    const section = this.preprintSection();
    const heading = section.getByText('Preprint*', { exact: true });
    await expect(heading).toBeVisible();
    await expect(heading.locator('span')).toHaveText('*');
    await expect(
      section.getByText('Is this paper available on a preprint server?', { exact: true }),
    ).toBeVisible();
    for (const value of ['true', 'false'] as const) {
      const option = section.locator(`label[for="metadata.preprint.exists-${value}"]`);
      await expect(option).toBeVisible();
      await expect(option).toHaveText(value === 'true' ? 'Yes' : 'No');
      await expect(this.preprintRadio(value)).toBeVisible();
      await expect(this.preprintRadio(value)).toBeEnabled();
    }
  }

  async verifyPreprintUnselected() {
    await expect(this.preprintRadio('true')).not.toBeChecked();
    await expect(this.preprintRadio('false')).not.toBeChecked();
  }

  async verifyPreprintRequiredError() {
    const section = this.preprintSection();
    await this.verifyAuthorControlMessage(
      section.locator('label[for="metadata.preprint.exists-false"]'),
      section.getByText('Please indicate if this paper is available on a preprint server', {
        exact: true,
      }),
      'triangle-exclamation',
    );
  }

  private preprintLinkInput() {
    return this.page.locator('textarea[name="metadata.preprint.value"]');
  }

  private preprintLinkHeading() {
    return this.page.locator('[id="If yes, please provide the preprint link."]');
  }

  async selectPreprint(choice: string) {
    if (!['Yes', 'No'].includes(choice)) throw new Error(`Unknown Preprint option: ${choice}`);
    const value = choice === 'Yes' ? 'true' : 'false';
    await this.page.locator(`label[for="metadata.preprint.exists-${value}"]`).click();
    await expect(this.preprintRadio(value)).toBeChecked();
    await expect(this.preprintRadio(value === 'true' ? 'false' : 'true')).not.toBeChecked();
  }

  async verifyPreprintLinkField() {
    const heading = this.preprintLinkHeading();
    await expect(heading).toBeVisible();
    await expect(heading).toHaveText('If yes, please provide the preprint link.*');
    await expect(heading.locator('span')).toHaveText('*');
    await expect(this.preprintLinkInput()).toBeVisible();
    await expect(this.preprintLinkInput()).toBeEditable();
    await expect(this.preprintLinkInput()).toHaveAttribute('placeholder', 'Enter preprint link');
  }

  async verifyPreprintLinkHidden() {
    await expect(this.preprintLinkHeading()).toBeHidden();
    await expect(this.preprintLinkInput()).toBeHidden();
  }

  async fillPreprintLink(value: string) {
    await this.preprintLinkInput().fill('');
    await this.preprintLinkInput().fill(value);
    await expect(this.preprintLinkInput()).toHaveValue(value);
  }

  async verifyPreprintLinkError(message: string) {
    await this.verifyAuthorControlMessage(
      this.preprintLinkInput(),
      this.page.getByText(message, { exact: true }),
      'triangle-exclamation',
    );
  }

  async verifyNoPreprintLinkError() {
    await expect(
      this.page.getByText('Please enter a valid preprint link', { exact: true }),
    ).toBeHidden();
    await expect(this.page.getByText('Preprint Link is required', { exact: true })).toBeHidden();
  }

  private aiToolsSection() {
    return this.aiToolsRadio('false').locator(
      'xpath=ancestor::div[.//p[normalize-space(.)="AI Tools*"]][1]',
    );
  }

  private aiToolsRadio(value: string) {
    return this.page.locator(`input[name="metadata.aiTools.exists"][value="${value}"]`);
  }

  private aiToolsDescription() {
    return this.aiToolsSection().locator('textarea[name="metadata.aiTools.description"]');
  }

  async verifyAiToolsField() {
    const section = this.aiToolsSection();
    const heading = section.getByText('AI Tools*', { exact: true });
    await expect(heading).toBeVisible();
    await expect(heading.locator('span')).toHaveText('*');
    await expect(
      section.getByText(
        'Did you use AI Tools (e.g., ChatGPT) to generate any element (including figures) within your manuscript?',
        { exact: true },
      ),
    ).toBeVisible();
    for (const [value, label] of [
      ['true', 'Yes'],
      ['false', 'No'],
    ]) {
      const option = section.locator(`label[for="metadata.aiTools.exists-${value}"]`);
      await expect(option).toBeVisible();
      await expect(option).toHaveText(label);
      await expect(this.aiToolsRadio(value)).toBeVisible();
      await expect(this.aiToolsRadio(value)).toBeEnabled();
    }
  }

  async verifyAiToolsUnselected() {
    await expect(this.aiToolsRadio('true')).not.toBeChecked();
    await expect(this.aiToolsRadio('false')).not.toBeChecked();
  }

  async selectAiToolsYes() {
    await this.aiToolsSection().locator('label[for="metadata.aiTools.exists-true"]').click();
  }

  private readonly aiToolsUsageNames = [
    'Language editing',
    'Figure generation',
    'Statistical code',
    'Manuscript generation',
  ];
  private enteredAiToolsSpecification?: string;

  async selectAiToolsNo() {
    await this.aiToolsSection().locator('label[for="metadata.aiTools.exists-false"]').click();
  }

  async verifyAiToolsNo() {
    await expect(this.aiToolsRadio('false')).toBeChecked();
    await expect(this.aiToolsRadio('true')).not.toBeChecked();
  }

  async verifyAiToolsDetailsHidden() {
    const section = this.aiToolsSection();
    for (const name of this.aiToolsUsageNames) {
      const checkbox = section
        .locator('input[type="checkbox"][name="metadata.aiTools.value"]')
        .and(section.getByLabel(name, { exact: true }));
      await expect(checkbox).toBeHidden();
      await expect(checkbox.locator('xpath=ancestor::label[1]')).toBeHidden();
    }
    await expect(
      section.getByText(
        'Please specify the AI tool(s) used. You will need to add an acknowledgement to the paper outlining the use of AI.',
        { exact: false },
      ),
    ).toBeHidden();
    await expect(this.aiToolsDescription()).toBeHidden();
  }

  async setAiToolsCheckboxes(names: string[], checked: boolean) {
    for (const name of names) {
      if (!this.aiToolsUsageNames.includes(name))
        throw new Error(`Unknown AI Tools usage: ${name}`);
      const checkbox = this.aiToolsSection().getByRole('checkbox', { name, exact: true });
      const label = checkbox.locator('xpath=ancestor::label[1]');
      await expect(label).toBeVisible();
      if ((await checkbox.isChecked()) !== checked) await label.click();
      await expect(checkbox).toBeChecked({ checked });
    }
  }

  async clearAiToolsCheckboxes() {
    await this.setAiToolsCheckboxes(this.aiToolsUsageNames, false);
  }

  async verifyAiToolsSelection(selectedNames: string[]) {
    await this.verifyAiToolsCheckboxes(this.aiToolsUsageNames);
    for (const name of selectedNames) {
      if (!this.aiToolsUsageNames.includes(name))
        throw new Error(`Unknown AI Tools usage: ${name}`);
    }
    for (const name of this.aiToolsUsageNames) {
      const checkbox = this.aiToolsSection().getByRole('checkbox', { name, exact: true });
      const checked = selectedNames.includes(name);
      await expect(checkbox).toBeChecked({ checked });
      await expect(checkbox).toHaveAttribute('aria-checked', String(checked));
    }
  }

  async enterAiToolsSpecification(text: string) {
    this.enteredAiToolsSpecification = text;
    await this.aiToolsDescription().fill(text);
    await this.aiToolsDescription().blur();
  }

  async verifyEnteredAiToolsSpecification() {
    if (this.enteredAiToolsSpecification === undefined)
      throw new Error('Enter an AI Tools specification before verifying it.');
    await expect(this.aiToolsDescription()).toHaveValue(this.enteredAiToolsSpecification);
  }

  async verifyAiToolsYes() {
    await expect(this.aiToolsRadio('true')).toBeChecked();
    await expect(this.aiToolsRadio('false')).not.toBeChecked();
  }

  async verifyAiToolsCheckboxes(names: string[]) {
    const section = this.aiToolsSection();
    await expect(
      section.locator('input[type="checkbox"][name="metadata.aiTools.value"]'),
    ).toHaveCount(names.length);
    for (const name of names) {
      const checkbox = section.getByRole('checkbox', { name, exact: true });
      // Chakra visually clips the native input; check its rendered label/control.
      const label = checkbox.locator('xpath=ancestor::label[1]');
      await expect(label).toBeVisible();
      await expect(label).toHaveText(name);
      await expect(label.locator('.chakra-checkbox__control')).toBeVisible();
      await expect(checkbox).toBeEnabled();
    }
  }

  async verifyAiToolsSpecification() {
    const guidance = this.aiToolsSection().getByText(
      'Please specify the AI tool(s) used. You will need to add an acknowledgement to the paper outlining the use of AI.*',
      { exact: true },
    );
    await expect(guidance).toBeVisible();
    await expect(guidance.locator('span')).toHaveText('*');
    const input = this.aiToolsDescription();
    await expect(input).toBeVisible();
    await expect(input).toBeEditable();
    await expect(input).toHaveAttribute('placeholder', 'Please explain which AI tools were used');
    await expect(input).toHaveAttribute('aria-label', 'AI Tools specification');
    await expect(input).toHaveAttribute('rows', '3');
    await expect
      .poll(async () => {
        const [labelBox, inputBox] = await Promise.all([
          guidance.boundingBox(),
          input.boundingBox(),
        ]);
        return labelBox && inputBox ? inputBox.y - labelBox.y - labelBox.height : -Infinity;
      })
      .toBeGreaterThanOrEqual(-1);
  }

  async verifyAiToolsDetailsEmpty() {
    const checkboxes = this.aiToolsSection().locator(
      'input[type="checkbox"][name="metadata.aiTools.value"]',
    );
    await expect(checkboxes).toHaveCount(4);
    for (const checkbox of await checkboxes.all()) await expect(checkbox).not.toBeChecked();
    await expect(this.aiToolsDescription()).toHaveValue('');
  }

  async verifyAiToolsError(kind: 'choice' | 'usage' | 'specification') {
    const section = this.aiToolsSection();
    const controls = {
      choice: section.locator('label[for="metadata.aiTools.exists-false"]'),
      usage: section
        .getByRole('checkbox', { name: 'Manuscript generation', exact: true })
        .locator('xpath=ancestor::label[1]'),
      specification: this.aiToolsDescription(),
    };
    const messages = {
      choice: 'Please indicate whether AI tools were used in this manuscript',
      usage: 'Please select the valid AI tools used',
      specification: 'Please enter the valid AI tools used',
    };
    await this.verifyAuthorControlMessage(
      controls[kind],
      section.getByText(messages[kind], { exact: true }),
      'triangle-exclamation',
    );
  }

  private conflictOfInterestSection() {
    return this.conflictOfInterestRadio('false').locator(
      'xpath=ancestor::div[.//p[normalize-space(.)="Conflict of Interest*"]][1]',
    );
  }

  private conflictOfInterestRadio(value: string) {
    return this.page.locator(
      `input[name="metadata.conflictOfInterestForAuthor.exists"][value="${value}"]`,
    );
  }

  private conflictOfInterestInput() {
    return this.page.locator('textarea[name="metadata.conflictOfInterestForAuthor.value"]');
  }

  private conflictOfInterestValue(choice: string) {
    if (!['Yes', 'No'].includes(choice))
      throw new Error(`Unknown Conflict of Interest option: ${choice}`);
    return choice === 'Yes' ? 'true' : 'false';
  }

  async verifyConflictOfInterestField() {
    const section = this.conflictOfInterestSection();
    const heading = section.getByText('Conflict of Interest*', { exact: true });
    await expect(heading).toBeVisible();
    await expect(heading.locator('span')).toHaveText('*');
    await expect(
      section.getByText('Do you have any conflict of interest?', { exact: true }),
    ).toBeVisible();
    for (const [value, label] of [
      ['true', 'Yes'],
      ['false', 'No'],
    ]) {
      await expect(
        section.locator(`label[for="metadata.conflictOfInterestForAuthor.exists-${value}"]`),
      ).toHaveText(label);
      await expect(this.conflictOfInterestRadio(value)).toBeVisible();
      await expect(this.conflictOfInterestRadio(value)).toBeEnabled();
    }
  }

  async verifyConflictOfInterestUnselected() {
    await expect(this.conflictOfInterestRadio('true')).not.toBeChecked();
    await expect(this.conflictOfInterestRadio('false')).not.toBeChecked();
  }

  async selectConflictOfInterest(choice: string) {
    const value = this.conflictOfInterestValue(choice);
    await this.page
      .locator(`label[for="metadata.conflictOfInterestForAuthor.exists-${value}"]`)
      .click();
  }

  async verifyConflictOfInterestChoice(choice: string) {
    const value = this.conflictOfInterestValue(choice);
    await expect(this.conflictOfInterestRadio(value)).toBeChecked();
    await expect(
      this.conflictOfInterestRadio(value === 'true' ? 'false' : 'true'),
    ).not.toBeChecked();
  }

  async verifyConflictOfInterestChoiceError() {
    await this.verifyAuthorControlMessage(
      this.page.locator('label[for="metadata.conflictOfInterestForAuthor.exists-false"]'),
      this.conflictOfInterestSection().getByText(
        'Please indicate whether this manuscript has a conflict of interest',
        { exact: true },
      ),
      'triangle-exclamation',
    );
  }

  async verifyConflictOfInterestDetailsHidden() {
    await expect(
      this.conflictOfInterestSection().locator('[id="If so, please state:"]'),
    ).toBeHidden();
    await expect(this.conflictOfInterestInput()).toBeHidden();
  }

  async verifyConflictOfInterestDetails() {
    const label = this.conflictOfInterestSection().locator('[id="If so, please state:"]');
    await expect(label).toBeVisible();
    await expect(label).toHaveText('If so, please state:*');
    await expect(label.locator('span')).toHaveText('*');
    const input = this.conflictOfInterestInput();
    await expect(input).toBeVisible();
    await expect(input).toBeEnabled();
    await expect(input).toBeEditable();
    await expect(input).toHaveAttribute('placeholder', 'Enter conflict of interest');
    await expect(input).toHaveAttribute('rows', '3');
  }

  async verifyConflictOfInterestEmpty() {
    await expect(this.conflictOfInterestInput()).toHaveValue('');
  }

  async verifyConflictOfInterestDetailsError() {
    await this.verifyAuthorControlMessage(
      this.conflictOfInterestInput(),
      this.conflictOfInterestSection().getByText('Conflict of Interest is required', {
        exact: true,
      }),
      'triangle-exclamation',
    );
  }

  private conflictLayoutBefore?: { width: number; height: number; pageOverflow: number };
  private conflictStatement?: string;

  async enterConflictOfInterest(statement: string) {
    const input = this.conflictOfInterestInput();
    await input.scrollIntoViewIfNeeded();
    this.conflictLayoutBefore = await input.evaluate((element) => ({
      width: element.getBoundingClientRect().width,
      height: element.getBoundingClientRect().height,
      pageOverflow: Math.max(
        0,
        document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    }));
    this.conflictStatement = statement;
    await input.fill(statement);
    await input.blur();
    await expect(input).toHaveValue(statement);
  }

  async verifyConflictOfInterestUsability() {
    if (!this.conflictLayoutBefore || !this.conflictStatement) {
      throw new Error('Enter the Conflict of Interest statement before checking usability.');
    }
    const input = this.conflictOfInterestInput();
    await this.verifyConflictOfInterestDetails();
    await expect(input).toHaveValue(this.conflictStatement);
    const dimensions = await input.evaluate((element) => ({
      width: element.getBoundingClientRect().width,
      height: element.getBoundingClientRect().height,
      pageOverflow: Math.max(
        0,
        document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    }));
    expect(Math.abs(dimensions.width - this.conflictLayoutBefore.width)).toBeLessThanOrEqual(1);
    expect(dimensions.height).toBeGreaterThan(0);
    expect(dimensions.pageOverflow).toBeLessThanOrEqual(this.conflictLayoutBefore.pageOverflow + 1);
    await input.click();
    await expect(input).toBeFocused();
    await input.press('ControlOrMeta+End');
    await input.press('Space');
    await expect(input).toHaveValue(this.conflictStatement + ' ');
    await input.press('Backspace');
    await expect(input).toHaveValue(this.conflictStatement);
    const next = this.page.getByRole('button', { name: 'Next', exact: true });
    await next.scrollIntoViewIfNeeded();
    await expect(next).toBeVisible();
    await expect(next).toBeEnabled();
    await next.click({ trial: true });
  }

  private funderInput(number: number) {
    return this.page.locator(`[data-cy="funder-search-${number - 1}"]`);
  }

  private funderSection(number: number) {
    return this.funderInput(number).locator(
      `xpath=ancestor::div[.//button[@data-cy="delete-funder-button-${number - 1}"]][1]`,
    );
  }

  private async funderResults(number: number) {
    const input = this.funderInput(number);
    await expect(input).toHaveAttribute('aria-controls', /\S+/);
    return this.page.locator(`[id="${await input.getAttribute('aria-controls')}"]`);
  }

  async searchFunder(number: number, query: string) {
    await this.funderInput(number).fill(query);
  }

  async selectFunderResult(number: number, name: string) {
    const results = await this.funderResults(number);
    const option = results
      .locator('li')
      .filter({ has: this.page.getByText(name, { exact: true }) });
    await expect(option).toBeVisible({ timeout: 30000 });
    await option.click();
  }

  async verifySelectedFunder(number: number, name: string) {
    await expect(this.funderInput(number)).toHaveValue(name);
    await expect(this.funderInput(number)).toHaveAttribute('aria-expanded', 'false');
    await expect(await this.funderResults(number)).toBeHidden();
    await expect(this.funderInput(number)).not.toHaveAttribute('aria-invalid', 'true');
  }

  async verifyGrantNumberField(number: number) {
    const section = this.funderSection(number);
    for (const text of [
      'Grant or Award Numbers',
      'Add grant or award numbers one by one: type and press Enter after each.',
      'Press Enter to add grant or award numbers',
    ]) {
      await expect(section.getByText(text, { exact: true })).toBeVisible();
    }
    const input = section.getByRole('textbox', { name: 'grantNumbers', exact: true });
    await expect(input).toBeVisible();
    await expect(input).toHaveAttribute('placeholder', 'Enter grant or award numbers');
  }

  async addGrantNumbers(number: number, grants: string[]) {
    const input = this.funderSection(number).getByRole('textbox', {
      name: 'grantNumbers',
      exact: true,
    });
    for (const grant of grants) {
      await input.fill(grant);
      await input.press('Enter');
      await expect(input).toHaveValue('');
      await this.verifyGrantNumberChips(number, [grant]);
    }
  }

  async verifyGrantNumberChips(number: number, grants: string[]) {
    const chipContainer = this.funderSection(number)
      .getByRole('textbox', { name: 'grantNumbers', exact: true })
      .locator('xpath=ancestor::div[@tabindex="-1"][1]');
    for (const grant of grants) {
      await expect(chipContainer.getByText(grant, { exact: true })).toBeVisible();
    }
  }

  async verifyFunderCount(count: number) {
    await expect(this.fundingSection().locator('[data-cy^="funder-search-"]')).toHaveCount(count);
    for (let number = 1; number <= count; number++) {
      await expect(this.funderInput(number)).toBeVisible();
      await expect(
        this.page.locator(`[data-cy="delete-funder-button-${number - 1}"]`),
      ).toBeVisible();
    }
  }

  async verifyUnverifiedFunderOption(number: number) {
    const results = await this.funderResults(number);
    await expect(results).toBeVisible();
    await expect(results.getByText('No Results', { exact: true })).toBeVisible({ timeout: 30000 });
    await expect(
      results.getByRole('button', { name: 'Add as unverified Funder', exact: true }),
    ).toBeEnabled();
    await expect(
      results.getByRole('button', { name: 'Add as unverified Funder', exact: true }),
    ).toBeVisible();
  }

  async addUnverifiedFunder(number: number) {
    await this.verifyUnverifiedFunderOption(number);
    await (
      await this.funderResults(number)
    )
      .getByRole('button', { name: 'Add as unverified Funder', exact: true })
      .click();
    // Acceptance removes the required-field error and exposes the grant editor.
    await this.verifyGrantNumberField(number);
  }

  async deleteFunder(number: number) {
    await this.page.locator(`[data-cy="delete-funder-button-${number - 1}"]`).click();
    await expect(this.funderInput(number)).toHaveCount(0);
  }

  async verifyNoFundingValidation() {
    const section = this.fundingSection();
    await expect(section.getByText('Funding Body is required', { exact: true })).toBeHidden();
    await expect(
      section
        .locator('[role="alert"], [aria-invalid="true"], svg[data-icon="triangle-exclamation"]')
        .filter({ visible: true }),
    ).toHaveCount(0);
  }

  private fundingSection() {
    return this.page
      .locator('input[name="metadata.fundingGeneric"][value="not known"]')
      .locator('xpath=ancestor::div[.//p[normalize-space(.)="Funding Information*"]][1]');
  }

  async verifyFundingInformation() {
    const section = this.fundingSection();
    const heading = section.getByText('Funding Information*', { exact: true });
    await expect(heading).toBeVisible();
    await expect(heading.locator('span')).toHaveText('*');
    await expect(
      section.getByText(
        'Enter details of all funding sources that you and your co-authors plan to acknowledge in your publication, if applicable. For each source, provide the funder and any grant or award numbers.',
        { exact: true },
      ),
    ).toBeVisible();
    for (const [value, label] of [
      ['externally funded', 'Externally funded'],
      ['not known', 'No funding'],
    ]) {
      await expect(section.locator(`label[for="metadata.fundingGeneric-${value}"]`)).toHaveText(
        label,
      );
      await expect(
        section.locator(`input[name="metadata.fundingGeneric"][value="${value}"]`),
      ).toBeVisible();
    }
  }

  async selectFundingOption(choice: string) {
    if (!['No funding', 'Externally funded'].includes(choice))
      throw new Error(`Unknown funding option: ${choice}`);
    const value = choice === 'No funding' ? 'not known' : 'externally funded';
    await this.page.locator(`label[for="metadata.fundingGeneric-${value}"]`).click();
    await expect(
      this.page.locator(`input[name="metadata.fundingGeneric"][value="${value}"]`),
    ).toBeChecked();
    await expect(
      this.page.locator(`input[name="metadata.fundingGeneric"]:not([value="${value}"])`),
    ).not.toBeChecked();
  }

  async verifyNoFundingFieldsOrErrors() {
    const section = this.fundingSection();
    await expect(section.locator('input[value="not known"]')).toBeChecked();
    await expect(this.page.locator('[data-cy="funder-list-title"]')).toBeHidden();
    await expect(
      this.page
        .locator(
          '[name^="metadata.fundingGeneric.value."], [data-cy^="delete-funder-button-"], [data-cy="add-funder-button"]',
        )
        .filter({ visible: true }),
    ).toHaveCount(0);
    await expect(
      section
        .locator(
          'input:not([type="radio"]), textarea, select, [role="combobox"], [role="alert"], [aria-invalid="true"], svg[data-icon="triangle-exclamation"]',
        )
        .filter({ visible: true }),
    ).toHaveCount(0);
    await expect(section.getByText('Funding Body is required', { exact: true })).toBeHidden();
  }

  async verifyFunderForm() {
    const section = this.fundingSection();
    await expect(section.locator('[data-cy="funder-list-title"]')).toHaveText('Funder List');
    await expect(section.locator('[data-cy="funder-list-title"]')).toBeVisible();
    const label = section.getByText('Funder*', { exact: true });
    await expect(label).toBeVisible();
    await expect(label.locator('span')).toHaveText('*');
    await expect(
      section.getByText(
        'Funding information is sourced from the Open Funder Registry. Once you start to write the name of your funder you can select the relevant funder from the list that appears. Please only write the full name of your funder manually if you do not see your funder in the list.',
        { exact: true },
      ),
    ).toBeVisible();
    const search = section.locator('[data-cy="funder-search-0"]');
    await expect(search).toBeVisible();
    await expect(search).toHaveAttribute('placeholder', 'Search for funders');
    await expect(search).toHaveAttribute('aria-label', 'Funder search');
    const deleteButton = section.locator('[data-cy="delete-funder-button-0"]');
    await expect(deleteButton).toBeVisible();
    await expect(deleteButton).toHaveText('Delete Funder');
    const addButton = section.locator('[data-cy="add-funder-button"]');
    await expect(addButton).toBeVisible();
    // The supplied UI currently says "Add another fund".
    await expect(addButton).toHaveText(/^Add another fund(?:er)?$/);
    await expect(addButton.locator('svg[data-icon="plus"]')).toBeVisible();
  }

  async verifyEmptyFunder() {
    await expect(this.page.locator('[data-cy="funder-search-0"]')).toHaveValue('');
  }

  async addAnotherFunder() {
    await this.page.locator('[data-cy="add-funder-button"]').click();
  }

  async verifyFundingBodyRequiredError() {
    await this.verifyAuthorControlMessage(
      this.page.locator('[data-cy="funder-search-0"]'),
      this.fundingSection().getByText('Funding Body is required', { exact: true }),
      'triangle-exclamation',
    );
  }

  private readonly titleSection: Locator;
  private readonly titleEditor: Locator;
  private readonly subtitleEditor: Locator;
  private readonly abstractEditor: Locator;
  private readonly reportingGuidelinesSection: Locator;
  private readonly supplementaryFilesSection: Locator;
  private readonly supplementaryFilesNotForReviewSection: Locator;
  private readonly coverLetterSection: Locator;
  private readonly figuresSection: Locator;

  constructor(page: Page) {
    super(page);
    this.titleSection = page
      .locator('[data-cy="edit-view"]')
      .filter({ has: page.locator('#Title') });
    this.titleEditor = this.titleSection
      .frameLocator('iframe#editor_Title_ifr')
      .locator('body#tinymce');
    this.subtitleEditor = page.frameLocator('iframe#editor_Subtitle_ifr').locator('body#tinymce');
    this.abstractEditor = page.frameLocator('iframe#editor_Abstract_ifr').locator('body#tinymce');
    this.reportingGuidelinesSection = page
      .locator('[id="Standard Reporting Guidelines"]')
      .locator('..')
      .locator('..');
    this.supplementaryFilesSection = page
      .locator('[id="Supplementary File(s) (for review)"]')
      .locator('..')
      .locator('..')
      .locator('..');
    this.supplementaryFilesNotForReviewSection = page
      .locator('[id="Supplementary File(s) (NOT for review)"]')
      .locator('..')
      .locator('..')
      .locator('..');
    this.coverLetterSection = page.locator('[id="Cover Letter"]').locator('..').locator('..');
    this.figuresSection = page.locator('#Figures').locator('..').locator('..').locator('..');
  }

  async openSavedSubmission(stateFile: string, timeout: number) {
    const currentStep = this.page.getByText('Step 1 of 4', { exact: true });
    if (!(await currentStep.isVisible().catch(() => false))) {
      const statePath = path.resolve(process.cwd(), stateFile);
      const state = JSON.parse(fs.readFileSync(statePath, 'utf8')) as SubmissionState;
      if (!state.url) throw new Error(`Submission URL is missing from ${stateFile}.`);
      await this.page.goto(state.url, { waitUntil: 'domcontentloaded' });
      await expect(currentStep).toBeVisible({ timeout });
    }
    await this.waitForTitleEditor(Math.max(timeout, 30000));
  }

  async verifyTitle(expectedTitle: string, timeout: number) {
    await this.waitForTitleEditor(Math.max(timeout, 30000));
    await expect(this.titleEditor).toHaveText(expectedTitle, { timeout });
  }

  private normalizeEditorText(value: string) {
    return value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  private textareaEditor(name: 'Title' | 'Subtitle' | 'Abstract') {
    return this.page.locator(`textarea#editor_${name}`);
  }

  private async hasIframeEditor(name: 'Title' | 'Subtitle' | 'Abstract') {
    return (await this.page.locator(`iframe#editor_${name}_ifr`).count()) > 0;
  }

  private async setTextareaValue(name: 'Title' | 'Subtitle' | 'Abstract', value: string) {
    const textarea = this.textareaEditor(name);
    await expect(textarea).toHaveCount(1);
    await textarea.evaluate(
      (element, nextValue) => {
        if (!(element instanceof HTMLTextAreaElement)) return;
        element.value = nextValue;
        element.dispatchEvent(new Event('input', { bubbles: true }));
        element.dispatchEvent(new Event('change', { bubbles: true }));
        element.dispatchEvent(new Event('blur', { bubbles: true }));
      },
      value,
    );
  }

  private async normalizedTextareaValue(name: 'Title' | 'Subtitle' | 'Abstract') {
    const raw = await this
      .textareaEditor(name)
      .evaluate((element) =>
        element instanceof HTMLTextAreaElement ? element.value : (element.textContent ?? ''),
      )
      .catch(() => '');
    return this.normalizeEditorText(raw);
  }

  private async fillRichText(
    name: 'Title' | 'Subtitle' | 'Abstract',
    iframeEditor: Locator,
    value: string,
  ) {
    if (await this.hasIframeEditor(name)) {
      await iframeEditor.fill(value);
      await iframeEditor.press('End').catch(() => undefined);
      await iframeEditor.evaluate((element) => element.blur()).catch(() => undefined);
      return;
    }
    await this.setTextareaValue(name, value);
  }

  private async expectRichText(
    name: 'Title' | 'Subtitle' | 'Abstract',
    iframeEditor: Locator,
    expected: string,
    timeout = 15000,
  ) {
    if (await this.hasIframeEditor(name)) {
      await expect(iframeEditor).toHaveText(expected, { timeout });
      return;
    }
    await expect
      .poll(async () => this.normalizedTextareaValue(name), { timeout })
      .toBe(this.normalizeEditorText(expected));
  }

  private async waitForTitleEditor(timeout = 30000) {
    // The hidden textarea exists before TinyMCE binds its input and validation handlers.
    await expect(this.titleEditor).toBeEditable({ timeout });
    await this.page.waitForFunction(
      () => (window as Window & {
        tinymce?: { get(id: string): { initialized: boolean } | null };
      }).tinymce?.get('editor_Title')?.initialized === true,
      undefined,
      { timeout },
    );
  }

  async replaceTitle(title: string) {
    await this.waitForTitleEditor();
    await this.titleEditor.fill(title);
    await this.titleEditor.press('Tab');
    await expect(this.titleEditor).toHaveText(title);
  }

  async clearTitle() {
    await this.replaceTitle('');
  }

  async verifyNoTitleError(lengthError: string, requiredError: string) {
    await expect(this.validationMessage(lengthError)).toBeHidden();
    await expect(this.validationMessage(requiredError)).toBeHidden();
  }

  async verifyTitleError(expectedMessage: string) {
    await expect(this.validationMessage(expectedMessage)).toBeVisible();
  }

  async replaceSubtitle(subtitle: string) {
    await this.fillRichText('Subtitle', this.subtitleEditor, subtitle);
  }

  async clearSubtitle() {
    await this.fillRichText('Subtitle', this.subtitleEditor, '');
  }

  async verifySubtitle(expectedSubtitle: string) {
    await this.expectRichText('Subtitle', this.subtitleEditor, expectedSubtitle, 30000);
  }

  async verifyNoSubtitleError(lengthError: string) {
    await expect(this.validationMessage(lengthError)).toBeHidden();
  }

  async verifySubtitleError(expectedMessage: string) {
    await expect(this.validationMessage(expectedMessage)).toBeVisible();
  }

  async replaceAbstract(abstractText: string) {
    await this.fillRichText('Abstract', this.abstractEditor, abstractText);
  }

  async clearAbstract() {
    await this.fillRichText('Abstract', this.abstractEditor, '');
  }

  async verifyAbstract(expectedAbstract: string) {
    await this.expectRichText('Abstract', this.abstractEditor, expectedAbstract, 30000);
  }

  async verifyNoAbstractError(lengthError: string, requiredError: string) {
    await expect(this.validationMessage(lengthError)).toBeHidden();
    await expect(this.validationMessage(requiredError)).toBeHidden();
  }

  async verifyAbstractError(expectedMessage: string) {
    await expect(this.validationMessage(expectedMessage)).toBeVisible();
  }

  async verifyKeywordChips(keywords: readonly string[]) {
    const keywordsView = this.keywordsView();
    for (const keyword of keywords) {
      await expect(keywordsView.getByText(keyword, { exact: true })).toBeVisible();
    }
  }

  async clearAllKeywords() {
    const clearAllButton = this.page.getByRole('button', { name: 'Clear All', exact: true });
    await expect(clearAllButton).toBeVisible();
    await clearAllButton.click();
  }

  async verifyNoKeywordChips() {
    await expect(this.keywordChips()).toHaveCount(0);
  }

  async clickNext() {
    await this.page.getByRole('button', { name: 'Next', exact: true }).click();
  }

  async addKeyword(keyword: string) {
    const input = this.keywordsView().getByRole('textbox', { name: 'keywords', exact: true });
    await input.fill(keyword);
    await input.press('Enter');
  }

  async verifyKeywordError(message: string) {
    await expect(this.validationMessage(message)).toBeVisible();
  }

  async verifyKeywordErrorHidden(message: string) {
    await expect(this.validationMessage(message)).toBeHidden();
  }

  async verifyEmptyKeywordChip() {
    await expect(this.emptyKeywordChip()).toBeVisible();
  }

  async removeEmptyKeywordChip() {
    await this.emptyKeywordChip().locator('svg[data-icon="xmark"]').click();
  }

  async verifyNoEmptyKeywordChip() {
    await expect(this.emptyKeywordChip()).toHaveCount(0);
  }

  async verifyReportingGuidelineChoices(yesLabel: string, noLabel: string) {
    await expect(this.reportingGuidelineRadio(true)).toBeVisible();
    await expect(this.reportingGuidelineRadio(false)).toBeVisible();
    await expect(
      this.reportingGuidelinesSection.getByText(yesLabel, { exact: true }).first(),
    ).toBeVisible();
    await expect(
      this.reportingGuidelinesSection.getByText(noLabel, { exact: true }).first(),
    ).toBeVisible();
  }

  async selectReportingGuidelines(value: boolean) {
    await this.reportingGuidelineRadio(value).check();
  }

  async verifyReportingGuidelinesSelected(value: boolean) {
    await expect(this.reportingGuidelineRadio(value)).toBeChecked();
  }

  async verifyUploadChecklist(heading: string) {
    await expect(this.checklistUploadSection().getByText(heading, { exact: true })).toBeVisible();
    await expect(this.checklistFileInput()).toHaveCount(1);
  }

  async uploadChecklistFile(fileName: string) {
    await this.checklistFileInput().setInputFiles(this.uploadPath(fileName));
  }

  async uploadChecklistFiles(fileNames: readonly string[]) {
    await this.checklistFileInput().setInputFiles(
      fileNames.map((fileName) => this.uploadPath(fileName)),
    );
  }

  async uploadAndRemoveChecklistFile(fileName: string) {
    await this.uploadChecklistFile(fileName);
    const fileRows = this.checklistFileRows(fileName);
    await expect(fileRows).toHaveCount(1, { timeout: 60000 });
    const deleteButton = fileRows
      .first()
      .getByRole('button', { name: `${fileName} delete`, exact: true });
    await expect(deleteButton).toBeVisible();
    await deleteButton.click();
    await expect(fileRows).toHaveCount(0, { timeout: 30000 });
  }

  async verifyChecklistFileRemoved(fileName: string) {
    await expect(this.checklistFileRows(fileName)).toHaveCount(0);
  }

  async verifyChecklistError(message: string) {
    await expect(this.checklistUploadSection().getByText(message, { exact: true })).toBeVisible();
  }

  async verifyChecklistFiles(fileNames: readonly string[]) {
    const expectedCounts = new Map<string, number>();
    for (const fileName of fileNames)
      expectedCounts.set(fileName, (expectedCounts.get(fileName) ?? 0) + 1);
    for (const [fileName, count] of expectedCounts) {
      await expect(this.checklistFileRows(fileName)).toHaveCount(count, { timeout: 60000 });
    }
    await this.verifyNoDuplicateFilePopup();
  }

  async verifySupplementaryFilesField(heading: string) {
    await expect(this.supplementaryFilesSection.getByText(heading, { exact: true })).toBeVisible();
    await expect(this.supplementaryFileInput()).toBeAttached();
  }

  async uploadSupplementaryFile(fileName: string) {
    await this.supplementaryFileInput().setInputFiles(this.uploadPath(fileName));
  }

  async uploadAndRemoveSupplementaryFile(fileName: string) {
    await this.uploadSupplementaryFile(fileName);
    await this.verifySupplementaryFileDisplayed(fileName);
    const deleteButton = this.supplementaryFilesSection.getByRole('button', {
      name: `${fileName} delete`,
      exact: true,
    });
    await expect(deleteButton).toBeVisible();
    await deleteButton.click();
    await this.verifySupplementaryFileRemoved(fileName);
  }

  async verifyNoSupplementaryFileError() {
    await expect(
      this.supplementaryFilesSection.locator('svg[data-icon="triangle-exclamation"]'),
    ).toHaveCount(0);
  }

  async verifySupplementaryFileRemoved(fileName: string) {
    await expect(this.supplementaryFilesSection.getByText(fileName, { exact: true })).toHaveCount(
      0,
      { timeout: 30000 },
    );
    await expect(
      this.supplementaryFilesSection.getByRole('button', {
        name: `${fileName} delete`,
        exact: true,
      }),
    ).toHaveCount(0);
  }

  async verifySupplementaryError(message: string) {
    await expect(this.supplementaryFilesSection.getByText(message, { exact: true })).toBeVisible();
  }

  async uploadSupplementaryFiles(fileNames: readonly string[]) {
    await this.supplementaryFileInput().setInputFiles(
      fileNames.map((fileName) => this.uploadPath(fileName)),
    );
  }

  async verifySupplementaryFiles(fileNames: readonly string[]) {
    for (const fileName of fileNames) await this.verifySupplementaryFileDisplayed(fileName);
    await this.verifyNoDuplicateFilePopup();
  }

  async verifySupplementaryFilesNotForReviewField(heading: string) {
    await expect(
      this.supplementaryFilesNotForReviewSection.getByText(heading, { exact: true }),
    ).toBeVisible();
    await expect(this.supplementaryFileNotForReviewInput()).toBeAttached();
  }

  async uploadSupplementaryFileNotForReview(fileName: string) {
    await this.supplementaryFileNotForReviewInput().setInputFiles(this.uploadPath(fileName));
  }

  async uploadAndRemoveSupplementaryFileNotForReview(fileName: string) {
    await this.uploadSupplementaryFileNotForReview(fileName);
    await this.verifySupplementaryFileNotForReviewDisplayed(fileName);
    const deleteButton = this.supplementaryFilesNotForReviewSection.getByRole('button', {
      name: `${fileName} delete`,
      exact: true,
    });
    await deleteButton.click();
    await this.verifySupplementaryFileNotForReviewRemoved(fileName);
  }

  async verifyNoSupplementaryFileNotForReviewError() {
    await expect(
      this.supplementaryFilesNotForReviewSection.locator('svg[data-icon="triangle-exclamation"]'),
    ).toHaveCount(0);
  }

  async verifySupplementaryFileNotForReviewRemoved(fileName: string) {
    await expect(
      this.supplementaryFilesNotForReviewSection.getByText(fileName, { exact: true }),
    ).toHaveCount(0, { timeout: 30000 });
    await expect(
      this.supplementaryFilesNotForReviewSection.getByRole('button', {
        name: `${fileName} delete`,
        exact: true,
      }),
    ).toHaveCount(0);
  }

  async verifySupplementaryFileNotForReviewError(message: string) {
    await expect(
      this.supplementaryFilesNotForReviewSection.getByText(message, { exact: true }),
    ).toBeVisible();
  }

  async uploadSupplementaryFilesNotForReview(fileNames: readonly string[]) {
    await this.supplementaryFileNotForReviewInput().setInputFiles(
      fileNames.map((fileName) => this.uploadPath(fileName)),
    );
  }

  async verifySupplementaryFilesNotForReview(fileNames: readonly string[]) {
    for (const fileName of fileNames)
      await this.verifySupplementaryFileNotForReviewDisplayed(fileName);
    await this.verifyNoDuplicateFilePopup();
  }

  async verifyCoverLetterField(heading: string) {
    await expect(this.coverLetterSection.getByText(heading, { exact: true })).toBeVisible();
    await expect(this.coverLetterFileInput()).toBeAttached();
  }

  async uploadCoverLetter(fileName: string) {
    await this.coverLetterFileInput().setInputFiles(this.uploadPath(fileName));
  }

  async uploadAndRemoveCoverLetter(fileName: string) {
    await this.uploadCoverLetter(fileName);
    await this.verifyCoverLetterDisplayed(fileName);
    await this.verifyNoCoverLetterError();
    const deleteButton = this.coverLetterSection.getByRole('button', {
      name: `${fileName} delete`,
      exact: true,
    });
    await deleteButton.click();
    await this.verifyCoverLetterRemoved(fileName);
  }

  async verifyNoCoverLetterError() {
    await expect(
      this.coverLetterSection.locator('svg[data-icon="triangle-exclamation"]'),
    ).toHaveCount(0);
  }

  async verifyCoverLetterRemoved(fileName: string) {
    await expect(this.coverLetterSection.getByText(fileName, { exact: true })).toHaveCount(0, {
      timeout: 30000,
    });
    await expect(
      this.coverLetterSection.getByRole('button', {
        name: `${fileName} delete`,
        exact: true,
      }),
    ).toHaveCount(0);
  }

  async verifyCoverLetterError(message: string) {
    await expect(this.coverLetterSection.getByText(message, { exact: true })).toBeVisible();
  }

  async verifyCoverLetterDisplayed(fileName: string) {
    await expect(this.coverLetterSection.getByText(fileName, { exact: true })).toBeVisible({
      timeout: 60000,
    });
    await expect(
      this.coverLetterSection.getByRole('button', {
        name: `${fileName} delete`,
        exact: true,
      }),
    ).toBeVisible();
    await this.verifyNoDuplicateFilePopup();
  }

  private async verifyNoDuplicateFilePopup() {
    const duplicateDialog = this.page.getByRole('dialog').filter({ hasText: /duplicate\s+file/i });
    await expect(duplicateDialog).toHaveCount(0);
  }

  async verifyFiguresField() {
    await expect(this.figuresSection.getByText('Figures', { exact: true })).toBeVisible();
    await expect(
      this.figuresSection.getByRole('button', { name: 'Add Figures', exact: true }),
    ).toBeVisible();
  }

  async clickAddFigures() {
    const addFiguresButton = this.figuresSection.getByRole('button', {
      name: 'Add Figures',
      exact: true,
    });
    await expect(addFiguresButton).toBeVisible();
    await addFiguresButton.click();
  }

  async verifyFigureColumn(name: string) {
    await expect(this.figureColumn(name)).toBeVisible();
  }

  async verifyFiguresTrashIcon() {
    await expect(
      this.figuresSection.getByRole('button', { name: 'right-delete-button', exact: true }),
    ).toBeVisible();
  }

  async verifyFiguresFieldsAligned() {
    const columnNames = ['Figure No.', 'Caption / Alt-Text', 'Composite', 'File'];
    const boxes = await Promise.all(
      columnNames.map(async (name) => {
        const box = await this.figureColumn(name).boundingBox();
        if (!box) throw new Error(`${name} column has no visible bounding box.`);
        return box;
      }),
    );
    const rowTolerance = 5;
    for (let index = 1; index < boxes.length; index += 1) {
      expect(Math.abs(boxes[index].y - boxes[0].y)).toBeLessThanOrEqual(rowTolerance);
      expect(boxes[index].x).toBeGreaterThan(boxes[index - 1].x + boxes[index - 1].width - 1);
    }
  }

  async verifyFigureErrorBelowField(
    fieldName: 'Caption' | 'Alt-Text' | 'Select file',
    message: string,
  ) {
    const field =
      fieldName === 'Select file'
        ? this.figuresSection.getByText(fieldName, { exact: true }).first()
        : this.figuresSection.locator(`[id="${fieldName}"]`).first();
    const error = this.figuresSection.getByText(message, { exact: true }).first();

    await expect(field).toBeVisible();
    await expect(error).toBeVisible();

    const [fieldBox, errorBox] = await Promise.all([field.boundingBox(), error.boundingBox()]);
    if (!fieldBox || !errorBox) {
      throw new Error(`Unable to determine the position of ${fieldName} or its validation error.`);
    }
    expect(errorBox.y).toBeGreaterThanOrEqual(fieldBox.y + fieldBox.height - 1);
  }

  async addFiguresUntilCount(maximum: number) {
    const addButton = this.figuresSection.getByRole('button', { name: 'Add', exact: true });
    for (let figureNumber = 2; figureNumber <= maximum; figureNumber += 1) {
      await expect(addButton).toBeEnabled();
      await addButton.click();
      await expect(this.figureRow(figureNumber)).toBeVisible();
    }
  }

  async verifyFigureRowsAndControls(maximum: number) {
    await expect(this.figuresSection.getByText(/^Figure \d+$/)).toHaveCount(maximum);

    for (let figureNumber = 2; figureNumber <= maximum; figureNumber += 1) {
      const row = this.figureRow(figureNumber);
      const index = figureNumber - 1;
      await expect(row.getByText(`Figure ${figureNumber}`, { exact: true })).toBeVisible();
      await expect(row.locator(`input[name="fileSet.Figures[${index}].caption"]`)).toBeVisible();
      await expect(row.locator(`input[name="fileSet.Figures[${index}].altText"]`)).toBeVisible();
      await expect(
        row.getByRole('checkbox', {
          name: `Composite image toggle for figure ${figureNumber}`,
          exact: true,
        }),
      ).toBeAttached();
      await expect(row.locator('input[type="file"][aria-label="File Upload"]')).toBeAttached();
      await expect(
        row.getByRole('button', {
          name: `Delete figure ${figureNumber}`,
          exact: true,
        }),
      ).toBeVisible();
    }
  }

  async verifyFiguresAddDisabled() {
    await expect(
      this.figuresSection.getByRole('button', { name: 'Add', exact: true }),
    ).toBeDisabled();
  }

  async clickFigureDelete(figureNumber: number) {
    await this.figureRow(figureNumber)
      .getByRole('button', {
        name: `Delete figure ${figureNumber}`,
        exact: true,
      })
      .click();
  }

  async verifyFigureDeletePopup() {
    await expect(this.figureDeleteDialog()).toBeVisible();
    await expect(
      this.figureDeleteDialog().getByText('Delete Figures ?', { exact: true }),
    ).toBeVisible();
  }

  async verifyFigureDeleteWarning(count = 1) {
    await expect(
      this.figureDeleteDialog().getByText(
        `Do you confirm that you wish to delete ${count} ${count === 1 ? 'figure' : 'figures'}? This action cannot be undone.`,
        { exact: true },
      ),
    ).toBeVisible();
  }

  async verifyFigureDeleteActions() {
    await expect(
      this.figureDeleteDialog().getByRole('button', { name: 'Cancel', exact: true }),
    ).toBeVisible();
    await expect(
      this.figureDeleteDialog().getByRole('button', { name: 'Delete', exact: true }),
    ).toBeVisible();
  }

  async cancelFigureDelete() {
    await this.figureDeleteDialog().getByRole('button', { name: 'Cancel', exact: true }).click();
  }

  async confirmFigureDelete() {
    await this.figureDeleteDialog().getByRole('button', { name: 'Delete', exact: true }).click();
  }

  async verifyFigureDeletePopupClosed() {
    await expect(this.figureDeleteDialog()).toBeHidden();
  }

  async verifyFigureDisplayed(figureNumber: number) {
    await expect(this.figureRow(figureNumber)).toBeVisible();
  }

  async verifyFigureDeleted(figureNumber: number) {
    await expect(this.figureRow(figureNumber)).toHaveCount(0);
    await expect(this.figuresSection.getByText(/^Figure \d+$/)).toHaveCount(9);
  }

  async selectAllFigures() {
    await this.figuresSection
      .getByRole('checkbox', { name: 'Select All', exact: true })
      .check({ force: true });
  }

  async deselectFigures(figureNumbers: number[]) {
    for (const figureNumber of figureNumbers) {
      const checkbox = this.figureSelectionCheckbox(figureNumber);
      await checkbox
        .locator('xpath=following-sibling::span[contains(@class, "chakra-checkbox__control")][1]')
        .click();
      await expect(checkbox).not.toBeChecked();
    }
  }

  async verifyFiguresSelected(first: number, last: number) {
    for (let figureNumber = first; figureNumber <= last; figureNumber += 1) {
      await expect(this.figureSelectionCheckbox(figureNumber)).toBeChecked();
    }
  }

  async verifyFiguresUnselected(figureNumbers: number[]) {
    for (const figureNumber of figureNumbers) {
      await expect(this.figureSelectionCheckbox(figureNumber)).not.toBeChecked();
    }
  }

  async clickFiguresBulkDelete() {
    await this.figuresSection
      .getByRole('button', { name: 'right-delete-button', exact: true })
      .click();
  }

  async verifyFiguresSelectedAndDisplayed(first: number, last: number) {
    for (let figureNumber = first; figureNumber <= last; figureNumber += 1) {
      await expect(this.figureRow(figureNumber)).toBeVisible();
      await expect(this.figureSelectionCheckbox(figureNumber)).toBeChecked();
    }
  }

  async verifyBulkFiguresDeleted(first: number, last: number) {
    for (let figureNumber = first; figureNumber <= last; figureNumber += 1) {
      await expect(this.figureRow(figureNumber)).toHaveCount(0);
    }
    await expect(this.figureRow(1)).toBeVisible();
    await expect(this.figureRow(2)).toBeVisible();
    await expect(this.figuresSection.getByText(/^Figure \d+$/)).toHaveCount(2);
  }

  async verifyFiguresDeletedToast(count: number) {
    const toastRegion = this.page.getByRole('region', {
      name: 'Notifications-top-right',
      exact: true,
    });
    await expect(
      toastRegion.getByText(`${count} figures deleted successfully.`, { exact: true }),
    ).toBeVisible();
  }

  async verifyNoFiguresSelected() {
    const figureCheckboxes = this.figuresSection.getByRole('checkbox', {
      name: /^Select figure \d+$/,
    });
    await expect(figureCheckboxes).toHaveCount(2);
    for (let index = 0; index < (await figureCheckboxes.count()); index += 1) {
      await expect(figureCheckboxes.nth(index)).not.toBeChecked();
    }
  }

  async verifyNoFigureSelectedToast() {
    const toastRegion = this.page.getByRole('region', {
      name: 'Notifications-top-right',
      exact: true,
    });
    await expect(toastRegion.getByText('No figure selected', { exact: true })).toBeVisible();
    await expect(
      toastRegion.getByRole('button', {
        name: 'close No figure selected toast',
        exact: true,
      }),
    ).toBeVisible();
  }

  async fillFigureTextField(figureNumber: number, field: 'caption' | 'altText', value: string) {
    const input = this.figureTextField(figureNumber, field);
    await input.fill(value);
    await input.blur();
  }

  async verifyFigureCaptionError(figureNumber: number, message: string) {
    const input = this.figureTextField(figureNumber, 'caption');
    const error = this.figureRow(figureNumber).getByText(message, { exact: true });
    await expect(error).toBeVisible();
    const [inputBox, errorBox] = await Promise.all([input.boundingBox(), error.boundingBox()]);
    if (!inputBox || !errorBox)
      throw new Error('Unable to determine Caption validation positions.');
    expect(errorBox.y).toBeGreaterThanOrEqual(inputBox.y + inputBox.height - 1);
  }

  async verifyFigureTextFieldAccepted(
    figureNumber: number,
    field: 'caption' | 'altText',
    expectedValue: string,
  ) {
    await expect(this.figureTextField(figureNumber, field)).toHaveValue(expectedValue);
    const rejectedMessages =
      field === 'caption'
        ? [
            'Please add valid caption',
            'Captions cannot start with “Figure” followed by a numeric identifier',
          ]
        : ['Please add valid Alt-Text'];
    for (const message of rejectedMessages) {
      await expect(this.figureRow(figureNumber).getByText(message, { exact: true })).toBeHidden();
    }
  }

  async uploadFigureFile(figureNumber: number, fileName: string) {
    const row = this.figureRow(figureNumber);
    await row
      .locator('input[type="file"][aria-label="File Upload"]')
      .setInputFiles(this.uploadPath(fileName));
    await this.waitForFigureUploadCompletion(row);
  }

  async verifyFigureFileUploaded(figureNumber: number, fileName: string) {
    const row = this.figureRow(figureNumber);
    await expect(row.getByText(fileName, { exact: true })).toBeVisible({ timeout: 30000 });
    await expect(row.locator('svg[data-icon="triangle-exclamation"]')).toHaveCount(0);
  }

  async enableCompositeFigure(figureNumber: number) {
    const checkbox = this.figureRow(figureNumber).getByRole('checkbox', {
      name: `Composite image toggle for figure ${figureNumber}`,
      exact: true,
    });
    await checkbox
      .locator('xpath=following-sibling::span[contains(@class, "chakra-checkbox__control")][1]')
      .click();
    await expect(checkbox).toBeChecked();
  }

  async verifySubFigureControls(figureNumber: number, subPartIndex: number) {
    const row = this.subFigureRow(figureNumber, subPartIndex);
    const figureIndex = figureNumber - 1;
    await expect(row).toBeVisible();
    await expect(
      row.locator(
        `input[name="fileSet.Figures[${figureIndex}].subParts[${subPartIndex}].caption"]`,
      ),
    ).toBeVisible();
    await expect(
      row.locator(
        `input[name="fileSet.Figures[${figureIndex}].subParts[${subPartIndex}].altText"]`,
      ),
    ).toBeVisible();
    await expect(row.locator('input[type="file"][aria-label="File Upload"]')).toBeAttached();
    await expect(
      row.getByRole('button', { name: 'Delete the sub figure', exact: true }),
    ).toBeVisible();
  }

  async fillSubFigureTextField(
    figureNumber: number,
    subPartIndex: number,
    field: 'caption' | 'altText',
    value: string,
  ) {
    const input = this.subFigureTextField(figureNumber, subPartIndex, field);
    await input.fill(value);
    await input.blur();
  }

  async verifySubFigureTextAccepted(
    figureNumber: number,
    subPartIndex: number,
    expectedCaption: string,
    expectedAltText: string,
  ) {
    await expect(this.subFigureTextField(figureNumber, subPartIndex, 'caption')).toHaveValue(
      expectedCaption,
    );
    await expect(this.subFigureTextField(figureNumber, subPartIndex, 'altText')).toHaveValue(
      expectedAltText,
    );
    await expect(
      this.subFigureRow(figureNumber, subPartIndex).locator(
        'svg[data-icon="triangle-exclamation"]',
      ),
    ).toHaveCount(0);
  }

  async uploadSubFigureFile(figureNumber: number, subPartIndex: number, fileName: string) {
    const row = this.subFigureRow(figureNumber, subPartIndex);
    await row
      .locator('input[type="file"][aria-label="File Upload"]')
      .setInputFiles(this.uploadPath(fileName));
    await this.waitForFigureUploadCompletion(row);
  }

  async verifySubFigureFileUploaded(figureNumber: number, subPartIndex: number, fileName: string) {
    const row = this.subFigureRow(figureNumber, subPartIndex);
    const fileInput = row.locator('input[type="file"][aria-label="File Upload"]');
    await expect
      .poll(async () => fileInput.evaluate((input: HTMLInputElement) => input.files?.[0]?.name), {
        timeout: 120000,
      })
      .toBe(fileName);
    // The completed uploader deliberately abbreviates long filenames (for example,
    // "photorea...unk.jpg"), so the downloader control is the stable completion signal.
    await expect(row.getByRole('button', { name: 'downloader' })).toBeVisible({ timeout: 120000 });
    await expect(row.locator('svg[data-icon="triangle-exclamation"]')).toHaveCount(0);
  }

  async fillNumberOfTables(value: string) {
    await this.numberOfTablesInput().fill(value);
    await this.numberOfTablesInput().blur();
  }

  async verifyNumberOfTablesError(message: string | RegExp) {
    const input = this.numberOfTablesInput();
    const error = this.numberOfTablesSection().getByText(message, { exact: true });
    await expect(error).toBeVisible();
    await expect(input).toHaveAttribute('aria-invalid', 'true');

    const [inputBox, errorBox] = await Promise.all([input.boundingBox(), error.boundingBox()]);
    if (!inputBox || !errorBox)
      throw new Error('Unable to determine Number of Tables validation positions.');
    expect(errorBox.y).toBeGreaterThanOrEqual(inputBox.y + inputBox.height - 1);
  }

  async verifyNumberOfTablesAccepted(expectedValue: string) {
    const input = this.numberOfTablesInput();
    await expect(input).toHaveValue(expectedValue);
    await expect(input).not.toHaveAttribute('aria-invalid', 'true');
    await expect(
      this.numberOfTablesSection().locator('svg[data-icon="triangle-exclamation"]'),
    ).toHaveCount(0);
  }

  async fillNumberOfWords(value: string) {
    await this.numberOfWordsInput().fill(value);
    await this.numberOfWordsInput().blur();
  }

  async verifyNumberOfWordsError(message: string | RegExp) {
    const input = this.numberOfWordsInput();
    const error = this.numberOfWordsSection().getByText(message, { exact: true });
    await expect(error).toBeVisible();
    await expect(input).toHaveAttribute('aria-invalid', 'true');

    const [inputBox, errorBox] = await Promise.all([input.boundingBox(), error.boundingBox()]);
    if (!inputBox || !errorBox)
      throw new Error('Unable to determine Number of Words validation positions.');
    expect(errorBox.y).toBeGreaterThanOrEqual(inputBox.y + inputBox.height - 1);
  }

  async verifyNumberOfWordsAccepted(expectedValue: string) {
    const input = this.numberOfWordsInput();
    await expect(input).toHaveValue(expectedValue);
    await expect(input).not.toHaveAttribute('aria-invalid', 'true');
    await expect(
      this.numberOfWordsSection().locator('svg[data-icon="triangle-exclamation"]'),
    ).toHaveCount(0);
  }

  async verifyWorkflowStep(step: number) {
    try {
      await expect(this.page.getByText(`Step ${step} of 4`, { exact: true })).toBeVisible({
        timeout: 15000,
      });
    } catch (error) {
      const visibleValidationMessages = await this.page
        .locator('div:has(> svg[data-icon="triangle-exclamation"]) p')
        .filter({ visible: true })
        .allTextContents();
      throw new Error(
        `${error instanceof Error ? error.message : String(error)}\n` +
          `Visible validation messages: ${visibleValidationMessages.join(' | ') || 'none'}`,
      );
    }
  }

  async verifyAuthorInformationHeading() {
    await expect(
      this.page.getByText('Author Information', { exact: true }).filter({ visible: true }).first(),
    ).toBeVisible();
  }

  async verifyAuthorInformationGuidance() {
    await expect(
      this.page.getByText(
        'Review and edit the extracted author information to ensure all required information is included.',
        { exact: true },
      ),
    ).toBeVisible();
  }

  async openSavedAuthorInformation(stateFile: string, timeout: number) {
    const stepTwo = this.page.getByText('Step 2 of 4', { exact: true });
    if (await stepTwo.isVisible().catch(() => false)) return;

    const statePath = path.resolve(process.cwd(), stateFile);
    const state = JSON.parse(fs.readFileSync(statePath, 'utf8')) as SubmissionState;
    if (!state.url) throw new Error(`Submission URL is missing from ${stateFile}.`);
    await this.page.goto(state.url, { waitUntil: 'domcontentloaded' });
    await expect(stepTwo).toBeVisible({ timeout });
  }

  async clickEditAuthors() {
    const editAuthorsButton = this.page.locator('[data-cy="edit-authors-button"]');
    await expect(editAuthorsButton).toBeVisible();
    await editAuthorsButton.click();
  }

  async verifyEditAuthorInformationPage() {
    await expect(this.page.getByText(/^\s*Edit Author Information\s*$/)).toBeVisible();
  }

  async verifyAddNewAuthorButton() {
    await expect(this.page.locator('[data-cy="add-author-button"]')).toBeVisible();
  }

  async verifyDeleteAuthorButtonDisabled() {
    const deleteAuthorButton = this.page.getByRole('button', { name: /Delete Author/i });
    await expect(deleteAuthorButton).toBeVisible();
    await expect(deleteAuthorButton).toBeDisabled();
  }

  async verifyAuthorFilterControls() {
    await expect(this.page.getByText('Filter by', { exact: true })).toBeVisible();
    const incompleteEntries = this.page.getByRole('button', { name: 'incomplete-author-filter' });
    await expect(incompleteEntries).toBeVisible();
    await expect(incompleteEntries).toContainText('Incomplete Entries');
  }

  async verifyAuthorSelectAllCheckboxUnselected() {
    const selectAll = this.page.getByRole('checkbox', { name: 'All', exact: true });
    await expect(selectAll).toBeVisible();
    await expect(selectAll).not.toBeChecked();
  }

  async verifyAuthorTableHeadings() {
    for (const heading of ['S.No.', 'Author', 'Affiliation', 'CRediT Contributions']) {
      await expect(
        this.page.getByRole('columnheader').getByText(heading, { exact: true }),
      ).toBeVisible();
    }
    await expect(this.page.locator('th[data-cy="affiliation-header-cell"]')).toContainText(
      'Affiliation',
    );
    await expect(this.page.locator('[data-cy="contributions-info-icon"]')).toBeVisible();
  }

  async verifySubmittingAuthorCheckboxDisabled() {
    const authorRows = this.page.getByRole('row').filter({ has: this.page.getByRole('cell') });
    const firstAuthorRow = authorRows.first();
    const submittingAuthorCheckbox = firstAuthorRow.getByRole('checkbox');
    await expect(submittingAuthorCheckbox).toBeVisible();
    await expect(submittingAuthorCheckbox).toBeDisabled();
    await expect(submittingAuthorCheckbox).toHaveAttribute('aria-disabled', 'true');
  }

  async openSavedEditAuthorInformation(stateFile: string, timeout: number) {
    const heading = this.page.getByText(/^\s*Edit Author Information\s*$/);
    if (await heading.isVisible().catch(() => false)) return;

    const statePath = path.resolve(process.cwd(), stateFile);
    const state = JSON.parse(fs.readFileSync(statePath, 'utf8')) as SubmissionState;
    if (!state.url) throw new Error(`Submission URL is missing from ${stateFile}.`);
    await this.page.goto(state.url, { waitUntil: 'domcontentloaded' });
    await expect(heading).toBeVisible({ timeout });
  }

  async selectAllAuthors() {
    const selectAll = this.page.getByRole('checkbox', { name: 'All', exact: true });
    await expect(selectAll).toBeVisible();
    const visibleCheckbox = this.page.locator('label').filter({ has: selectAll });
    await expect(visibleCheckbox).toBeVisible();
    await visibleCheckbox.click();
    await expect(selectAll).toBeChecked();
  }

  async verifyAllCoAuthorsSelected() {
    for (const author of ['Priyank', 'Dina', 'Biny']) {
      const checkbox = this.page.getByRole('checkbox', { name: author, exact: true });
      await expect(checkbox).toBeEnabled();
      await expect(checkbox).toBeChecked();
      await expect(checkbox).toHaveAttribute('aria-checked', 'true');
    }
  }

  async verifyDeleteAuthorsButtonEnabled(count: number) {
    const button = this.page.getByRole('button', {
      name: new RegExp(`Delete Authors \\(${count}\\)`),
    });
    await expect(button).toBeVisible();
    await expect(button).toBeEnabled();
  }

  async clickDeleteAuthorsButton() {
    const button = this.page.getByRole('button', { name: /Delete Authors \(\d+\)/ });
    await expect(button).toBeEnabled();
    await button.click();
  }

  async verifyDeleteAuthorsPopup() {
    const dialog = this.authorDeletionDialog();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Delete Authors ?', { exact: true })).toBeVisible();
  }

  async verifyAuthorDeletionWarning(count: number) {
    await expect(
      this.authorDeletionDialog().getByText(
        `Are you certain you want to delete ${count} authors? This action cannot be undone.`,
        { exact: true },
      ),
    ).toBeVisible();
  }

  async verifyAuthorDeletionPopupButtons() {
    const dialog = this.authorDeletionDialog();
    await expect(dialog.getByRole('button', { name: 'Cancel', exact: true })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Delete', exact: true })).toBeVisible();
  }

  async clickAuthorDeletionPopupButton(button: 'Cancel' | 'Delete') {
    await this.authorDeletionDialog().getByRole('button', { name: button, exact: true }).click();
  }

  async verifyDeleteAuthorsPopupClosed() {
    await expect(this.authorDeletionDialog()).toBeHidden();
  }

  async verifyAuthorsDeletedToast(count: number) {
    await expect(
      this.page.getByText(`${count} authors deleted successfully.`, { exact: true }),
    ).toBeVisible({ timeout: 15000 });
  }

  async clickAddNewAuthorButton() {
    const button = this.page.locator('[data-cy="add-author-button"]');
    await expect(button).toBeVisible();
    await button.click();
  }

  async verifyAddAuthorInformationPopup() {
    const dialog = this.addAuthorDialog();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Add Author Information', { exact: true })).toBeVisible();
  }

  async closeAddAuthorInformationPopupUsingX() {
    await this.addAuthorDialog().locator('button[aria-label="Close"]').click();
  }

  async verifyAddAuthorInformationPopupClosed() {
    await expect(this.addAuthorDialog()).toBeHidden();
  }

  async verifyAuthorNameFields() {
    const dialog = this.addAuthorDialog();
    await expect(dialog.locator('#First\\ Name')).toContainText('First Name');
    await expect(dialog.locator('input[name="firstName"]')).toHaveAttribute(
      'placeholder',
      'Enter first name',
    );
    await expect(dialog.locator('#Middle\\ Name')).toContainText('Middle Name');
    await expect(dialog.locator('input[name="middleName"]')).toHaveAttribute(
      'placeholder',
      'Enter middle name',
    );
    await expect(dialog.locator('#Last\\ Name')).toContainText('Last Name');
    await expect(dialog.locator('input[name="lastName"]')).toHaveAttribute(
      'placeholder',
      'Enter last name',
    );
  }

  async verifyAuthorEmailAndOrcidFields() {
    const dialog = this.addAuthorDialog();
    await expect(dialog.locator('#Email')).toContainText('Email');
    await expect(dialog.locator('input[name="email"]')).toHaveAttribute(
      'placeholder',
      'e.g., fabius@molecularconnections.com',
    );
    await expect(dialog.locator('#ORCID\\ iD')).toContainText('ORCID iD');
    await expect(dialog.locator('input[name="orcid"]')).toHaveAttribute(
      'placeholder',
      "Enter the author's ORCID iD",
    );
  }

  async verifyAuthorAffiliationControls() {
    const dialog = this.addAuthorDialog();
    await expect(dialog.locator('#Affiliation')).toContainText('Affiliation');
    await expect(
      dialog.getByRole('button', { name: 'Add Affiliation', exact: true }),
    ).toBeVisible();
  }

  async verifyAuthorContributionControls() {
    const dialog = this.addAuthorDialog();
    await expect(dialog.locator('#CRediT\\ Contributions')).toContainText('CRediT Contributions');
    await expect(
      dialog.getByRole('button', { name: 'Add Contributions', exact: true }),
    ).toBeVisible();
  }

  async verifyAddAuthorPopupActionButtons() {
    const dialog = this.addAuthorDialog();
    await expect(dialog.locator('[data-cy="cancel-button"]')).toHaveText('Close');
    await expect(dialog.locator('[data-cy="apply-button"]')).toHaveText('Save Changes');
    await expect(dialog.locator('[data-cy="cancel-button"]')).toBeVisible();
    await expect(dialog.locator('[data-cy="apply-button"]')).toBeVisible();
  }

  async verifyRequiredAuthorTextboxesEmpty() {
    for (const name of ['firstName', 'lastName', 'email']) {
      await expect(this.addAuthorDialog().locator(`input[name="${name}"]`)).toHaveValue('');
    }
  }

  async clickSaveAuthorChanges() {
    await this.addAuthorDialog().locator('button[data-cy="apply-button"]').click();
  }

  async verifyRequiredAuthorError(
    field: 'firstName' | 'lastName' | 'email' | 'affiliation',
    message: string,
  ) {
    const dialog = this.addAuthorDialog();
    const control =
      field === 'affiliation'
        ? dialog.getByRole('button', { name: 'Add Affiliation', exact: true })
        : dialog.locator(`input[name="${field}"]`);
    const error = dialog.getByText(message, { exact: true });
    await expect(control).toBeVisible();
    await expect(error).toBeVisible();
    await expect(
      error.locator('..').locator('svg[data-icon="triangle-exclamation"]'),
    ).toBeVisible();
    await expect
      .poll(
        async () => {
          const [controlBox, errorBox] = await Promise.all([
            control.boundingBox(),
            error.boundingBox(),
          ]);
          return controlBox && errorBox
            ? errorBox.y - (controlBox.y + controlBox.height)
            : -Infinity;
        },
        { message: `${message} should be displayed below its Author control` },
      )
      .toBeGreaterThanOrEqual(-1);
  }

  async enterAuthorField(field: string, value: string) {
    if (!['firstName', 'lastName', 'email', 'orcid'].includes(field)) {
      throw new Error(`Unsupported Author field: ${field}`);
    }
    const input = this.addAuthorDialog().locator(`input[name="${field}"]`);
    await input.clear();
    await input.fill(value);
    await expect(input).toHaveValue(value);
    // Click within the popup to trigger blur validation without dismissing it.
    await this.addAuthorDialog().getByText('Add Author Information', { exact: true }).click();
  }

  async verifyAuthorEmailAccepted() {
    const input = this.addAuthorDialog().locator('input[name="email"]');
    const field = input.locator(
      'xpath=ancestor::*[.//p[contains(normalize-space(.), "Email")] or .//*[@id="Email"]][1]',
    );
    await expect(input).not.toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveCount(1);
    await expect(field.locator('svg[data-icon="triangle-exclamation"]')).toHaveCount(0);
    for (const message of [
      'Email is required',
      'Please enter a valid email address',
      'This email is already used by another author',
    ]) {
      await expect(this.addAuthorDialog().getByText(message, { exact: true })).toBeHidden();
    }
  }

  private async verifyAuthorControlMessage(control: Locator, message: Locator, icon: string) {
    await expect(message).toBeVisible({ timeout: 30000 });
    await expect(message.locator('..').locator(`svg[data-icon="${icon}"]`)).toBeVisible();
    await expect
      .poll(async () => {
        const [controlBox, messageBox] = await Promise.all([
          control.boundingBox(),
          message.boundingBox(),
        ]);
        return controlBox && messageBox
          ? messageBox.y - controlBox.y - controlBox.height
          : -Infinity;
      })
      .toBeGreaterThanOrEqual(-1);
  }

  async verifyAuthorOrcidResult(verified: boolean) {
    const dialog = this.addAuthorDialog();
    const invalid = dialog.getByText('Please enter a valid ORCID (0000-0001-2345-6789)', {
      exact: true,
    });
    const success = dialog.getByText('ORCID successfully verified', { exact: true });
    await this.verifyAuthorControlMessage(
      dialog.locator('input[name="orcid"]'),
      verified ? success : invalid,
      verified ? 'circle-check' : 'triangle-exclamation',
    );
    await expect(verified ? invalid : success).toBeHidden();
  }

  async clickAddAuthorAffiliation() {
    await this.addAuthorDialog()
      .getByRole('button', { name: 'Add Affiliation', exact: true })
      .click();
  }

  private affiliationDialog() {
    return this.page.getByRole('dialog').filter({
      has: this.page.locator('p').getByText('Add Affiliation', { exact: true }),
    });
  }

  async verifyAffiliationDialog() {
    await expect(this.affiliationDialog()).toBeVisible();
    await expect(
      this.affiliationDialog().getByText(
        'Add your affiliation by searching the Ringgold database. If you cannot find it, select “Add Affiliation Manually” and enter the details.',
        { exact: true },
      ),
    ).toBeVisible();
  }

  async verifyAffiliationSearch() {
    const dialog = this.affiliationDialog();
    const input = dialog.locator('[data-cy="ringgold-search-input"]');
    await expect(input).toBeVisible();
    await expect(input).toHaveAttribute('placeholder', 'Search affiliations');
    await this.verifyAuthorControlMessage(
      input,
      dialog.getByText('Please type at least 3 characters to search', { exact: true }),
      'triangle-exclamation',
    );
  }

  async verifyAffiliationActions() {
    const dialog = this.affiliationDialog();
    await expect(dialog.locator('[data-cy="cancel-button"]')).toHaveText('Cancel');
    await expect(dialog.locator('[data-cy="cancel-button"]')).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Close', exact: true })).toBeVisible();
    await expect(dialog.locator('[data-cy="apply-button"]')).toHaveText('Add Affiliation');
    await expect(dialog.locator('[data-cy="apply-button"]')).toBeVisible();
    await expect(dialog.locator('[data-cy="apply-button"]')).toBeDisabled();
  }

  async searchAuthorAffiliation(query: string) {
    await this.affiliationDialog().locator('[data-cy="ringgold-search-input"]').fill(query);
  }

  async selectAuthorAffiliation(name: string) {
    const option = this.affiliationDialog().getByRole('option', {
      name: `Select ${name}`,
      exact: true,
    });
    await expect(option).toBeVisible({ timeout: 30000 });
    await option.click();
  }

  async verifyAffiliationConfirmationEnabled() {
    await expect(this.affiliationDialog().locator('[data-cy="apply-button"]')).toBeEnabled();
  }

  async confirmAuthorAffiliation() {
    await this.affiliationDialog().locator('[data-cy="apply-button"]').click();
    await expect(this.affiliationDialog()).toBeHidden();
  }

  async verifySelectedAuthorAffiliation() {
    await expect(
      this.addAuthorDialog()
        .getByText(/102nd Intelligence Wing Massachusetts Air National Guard/)
        .first(),
    ).toBeVisible();
  }

  async clickAddAuthorContributions() {
    await this.addAuthorDialog()
      .getByRole('button', { name: 'Add Contributions', exact: true })
      .click();
    await expect(this.contributionsDialog()).toBeVisible();
  }

  private contributionsDialog() {
    return this.page.getByRole('dialog').filter({
      has: this.page.locator('[data-cy="contribution-checkbox-Data curation"]'),
    });
  }

  async setAuthorContribution(name: string, selected: boolean) {
    const label = this.contributionsDialog().locator(
      `label[data-cy="contribution-checkbox-${name}"]`,
    );
    const checkbox = label.getByRole('checkbox');
    if ((await checkbox.isChecked()) !== selected) await label.click();
    await expect(checkbox).toBeChecked({ checked: selected });
  }

  async applyAuthorContributions() {
    await this.contributionsDialog().getByRole('button', { name: 'Apply', exact: true }).click();
    await expect(this.contributionsDialog()).toBeHidden();
  }

  async verifyHermioneCoAuthor() {
    await expect(this.addAuthorDialog()).toBeHidden({ timeout: 30000 });
    const row = this.page.getByRole('row').filter({
      has: this.page
        .locator('[data-cy="author-name"]')
        .getByText('Hermione Granger', { exact: true }),
    });
    await expect(row).toHaveCount(1);
    await expect(row).toBeVisible();
    await expect(row.getByText('user@test.mail.example.com', { exact: true })).toBeVisible();
    await expect(row.getByText('No ORCID provided', { exact: true })).toBeVisible();
    await expect(row.locator('[data-cy="author-affiliation"]')).toHaveText(
      '102nd Intelligence Wing Massachusetts Air National Guard, Otis, United States, 02542',
    );
    await expect(row.locator('svg[data-icon="shield-check"]')).toBeVisible();
    await expect(row.locator('[data-cy="contribution-badge"]')).toHaveText(['Data curation']);
    await expect(row.getByRole('checkbox', { name: 'Hermione', exact: true })).toBeEnabled();
    await expect(row.getByRole('checkbox', { name: 'Hermione', exact: true })).not.toBeChecked();
  }

  async verifyThirdAuthorWithCaseVariantEmail() {
    await expect(this.addAuthorDialog()).toBeHidden({ timeout: 30000 });
    const rows = this.page
      .getByRole('row')
      .filter({ has: this.page.locator('[data-cy="author-name"]') });
    await expect(rows).toHaveCount(3);
    const thirdAuthor = rows.nth(2);
    await expect(thirdAuthor.locator('[data-cy="author-name"]')).toHaveText('Hermione Granger');
    await expect(
      thirdAuthor.getByText('user@test.mail.example.coM', { exact: true }),
    ).toBeVisible();
    await expect(thirdAuthor.locator('[data-cy="author-affiliation"]')).toContainText(
      '102nd Intelligence Wing Massachusetts Air National Guard',
    );
    await expect(thirdAuthor.locator('[data-cy="delete-author-button-2"]')).toBeVisible();
  }

  async verifyDuplicateEmailsBanner() {
    const banner = this.page.locator('[data-cy="validation-errors-banner"]').filter({
      has: this.page.getByText('Duplicate emails found', { exact: true }),
    });
    await expect(banner).toBeVisible();
    await expect(
      banner.getByText('Each author must have a unique email.', { exact: true }),
    ).toBeVisible();
    await expect(banner.locator('svg[data-icon="triangle-exclamation"]')).toBeVisible();
  }

  async saveEditAuthorInformation() {
    await this.verifyEditAuthorInformationPage();
    await expect(this.addAuthorDialog()).toBeHidden();
    await this.page.getByRole('button', { name: /^Save changes$/i }).click();
    await this.verifyWorkflowStep(2);
  }

  async verifyMissingAuthorInformationBanner() {
    const banner = this.page.locator('[data-cy="validation-errors-banner"]').filter({
      has: this.page.getByText('Missing Author Information', { exact: true }),
    });
    await expect(banner).toBeVisible();
    await expect(
      banner.getByText(
        'Some author entries have missing data (names, emails, affiliations, ORCID) and we have detected 2 authors with duplicated email. Although your edits were saved, you must fix these issues now. Check for duplicates and fill all required fields before proceeding.',
        { exact: true },
      ),
    ).toBeVisible();
    await expect(banner.locator('svg[data-icon="triangle-exclamation"]')).toBeVisible();
  }

  async verifyDuplicateEmailsBlockProgression() {
    await this.verifyMissingAuthorInformationBanner();
    await this.verifyWorkflowStep(2);
    await this.verifyAuthorInformationHeading();
    await expect(this.page.getByText('Step 3 of 4', { exact: true })).toBeHidden();
    await expect(this.page.locator('[data-cy="edit-authors-button"]')).toBeVisible();
  }

  async clickThirdAuthorTrashIcon() {
    await this.verifyThirdAuthorWithCaseVariantEmail();
    await this.page.locator('[data-cy="delete-author-button-2"]').click();
  }

  async verifyReadyAfterThirdAuthorDeletion() {
    await this.verifyEditAuthorInformationPage();
    await expect(
      this.page.getByRole('row').filter({
        has: this.page.locator('[data-cy="author-name"]'),
      }),
    ).toHaveCount(2);
    await expect(this.page.locator('[data-cy="delete-author-button-2"]')).toHaveCount(0);
  }

  async openManualAffiliation() {
    const button = this.affiliationDialog()
      .locator('[data-cy="ringgold-add-unverified-affiliation-button"]')
      .filter({ visible: true });
    await expect(button).toBeVisible({ timeout: 30000 });
    await button.click();
  }

  private manualAffiliationInput(field: string) {
    const placeholders: Record<string, string> = {
      'Organization Name': 'e.g., Molecular Connections',
      City: 'e.g., London',
      'Postal Code': 'e.g., 10001',
    };
    if (!placeholders[field]) throw new Error(`Unknown manual affiliation field: ${field}`);
    return this.affiliationDialog().getByPlaceholder(placeholders[field], { exact: true });
  }

  async verifyManualAffiliationControls() {
    await this.verifyAffiliationDialog();
    const dialog = this.affiliationDialog();
    const back = dialog.getByRole('button', { name: 'Back to affiliation search', exact: true });
    await expect(back).toBeVisible();
    await expect(back).toHaveText('Back to Search');
    for (const field of ['Organization Name', 'City', 'Postal Code']) {
      await expect(dialog.locator(`[id="${field}"]`)).toContainText(field);
      await expect(this.manualAffiliationInput(field)).toBeVisible();
    }
    await expect(dialog.locator('[id="Country"]')).toContainText('Country');
    await expect(dialog.getByRole('button', { name: 'Select country', exact: true })).toBeVisible();
    await expect(dialog.locator('[data-cy="cancel-button"]')).toBeVisible();
    await expect(dialog.locator('[data-cy="cancel-button"]')).toHaveText('Cancel');
    await expect(dialog.locator('[data-cy="apply-button"]')).toBeVisible();
    await expect(dialog.locator('[data-cy="apply-button"]')).toHaveText('Add Affiliation');
  }

  async enterManualAffiliationField(field: string, value: string) {
    const input = this.manualAffiliationInput(field);
    await input.fill(value);
    await expect(input).toHaveValue(value);
  }

  async verifyManualRequiredFieldsEmpty() {
    for (const field of ['Organization Name', 'City']) {
      await expect(this.manualAffiliationInput(field)).toHaveValue('');
    }
  }

  async submitEmptyManualAffiliation() {
    await this.verifyManualRequiredFieldsEmpty();
    await this.affiliationDialog().locator('[data-cy="apply-button"]').click();
    await expect(this.affiliationDialog()).toBeVisible();
  }

  async verifyManualAffiliationError(field: string, message: string) {
    await this.verifyAuthorControlMessage(
      this.manualAffiliationInput(field),
      this.affiliationDialog().getByText(message, { exact: true }),
      'triangle-exclamation',
    );
  }

  async openAffiliationCountryDropdown() {
    await this.affiliationDialog()
      .getByRole('button', { name: 'Select country', exact: true })
      .click();
  }

  async verifyAffiliationCountryList() {
    await expect(this.affiliationDialog().getByRole('menu')).toBeVisible();
    await expect(this.affiliationDialog().getByRole('menuitem').first()).toBeVisible();
    await expect(
      this.affiliationDialog().getByPlaceholder('Search country', { exact: true }),
    ).toBeVisible();
  }

  async searchAffiliationCountries(country: string) {
    await this.affiliationDialog()
      .getByPlaceholder('Search country', { exact: true })
      .fill(country);
  }

  async selectAffiliationCountry(country: string) {
    await this.affiliationDialog()
      .getByRole('menuitem')
      .filter({
        has: this.page.getByText(country, { exact: true }),
      })
      .click();
  }

  async verifyAffiliationCountrySelected(country: string) {
    const selectedCountry = this.affiliationDialog().getByRole('button', {
      name: `Selected country ${country}`,
      exact: true,
    });
    await expect(selectedCountry).toBeVisible();
    await expect(selectedCountry).toContainText(country);
    await expect(selectedCountry).toHaveAttribute('aria-expanded', 'false');
    await expect(this.affiliationDialog().getByRole('menu')).toBeHidden();
  }

  async verifyManualAffiliationAdded() {
    await expect(this.affiliationDialog()).toBeHidden();
    await expect(
      this.addAuthorDialog().getByText('Morressier, Berlin, Germany, 814133', { exact: true }),
    ).toBeVisible();
  }

  async verifyJohnSnowAdded() {
    await expect(this.addAuthorDialog()).toBeHidden({ timeout: 30000 });
    await this.verifyThirdManualAuthor('John Snow', 'John');
  }

  private async verifyThirdManualAuthor(fullName: string, firstName: string) {
    const rows = this.page
      .getByRole('row')
      .filter({ has: this.page.locator('[data-cy="author-name"]') });
    await expect(rows).toHaveCount(3);
    const row = rows.nth(2);
    await expect(row.locator('[data-cy="author-name"]')).toHaveText(fullName);
    await expect(row.getByRole('cell', { name: '3', exact: true })).toBeVisible();
    await expect(row.getByText('kumar999anshu@gmail.com', { exact: true })).toBeVisible();
    await expect(row.locator('[data-cy="author-affiliation"]')).toHaveText(
      'Morressier, Berlin, Germany, 814133',
    );
    await expect(row.getByText('No ORCID provided', { exact: true })).toBeVisible();
    await expect(row.locator('[data-cy="no-contribution-data"]')).toHaveText('No data available');
    await expect(row.locator('[data-cy="contribution-badge"]')).toHaveCount(0);
    const checkbox = row.getByRole('checkbox', { name: firstName, exact: true });
    await expect(checkbox).toBeEnabled();
    await expect(checkbox).not.toBeChecked();
    await expect(row.locator('[aria-roledescription="sortable"]')).toBeVisible();
    await expect(
      row.locator('button').filter({ has: this.page.locator('svg[data-icon="pencil"]') }),
    ).toBeVisible();
    await expect(row.locator('[data-cy="delete-author-button-2"]')).toBeVisible();
  }

  async clickThirdAuthorEditIcon() {
    const row = this.page.getByRole('row').filter({
      has: this.page.locator('[data-cy="delete-author-button-2"]'),
    });
    await expect(row.locator('[data-cy="author-name"]')).toHaveText('John Snow');
    await row
      .locator('button')
      .filter({ has: this.page.locator('svg[data-icon="pencil"]') })
      .click();
  }

  private submissionManagement() {
    return this.page.locator('[data-cy="submission-management"]');
  }

  private managementRole(role: string) {
    return this.submissionManagement().getByText(role, { exact: true }).locator('..').locator('..');
  }

  async verifySubmissionManagement() {
    await expect(
      this.submissionManagement().locator('[data-cy="submission-management-heading"]'),
    ).toHaveText('Submission Management');
    await expect(this.submissionManagement()).toBeVisible();
    await expect(
      this.submissionManagement().locator('[data-cy="submission-management-description"]'),
    ).toHaveText(
      'Allocate authors or representatives to specific roles for efficient submission management.',
    );
  }

  async verifyInitialManagementRoles() {
    // The submitting author comes from the logged-in user's profile, so the name casing and ORCID iD
    // are not fixed. Validate the format and make sure both roles show the same person.
    let profileOrcid = '';
    for (const role of ['Submitting Author', 'Corresponding Author']) {
      const card = this.managementRole(role);
      for (const text of [
        role,
        'anshu.k@morressier.com',
        'Aaa Trans World Express Inc, United States',
      ]) {
        await expect(card.getByText(text, { exact: true })).toBeVisible();
      }
      await expect(card.getByText(/^Anshu kumar$/i)).toBeVisible();
      const orcidLink = card.locator('a[href^="https://orcid.org/"]');
      await expect(orcidLink).toHaveCount(1);
      const orcid = (await orcidLink.getAttribute('href'))!.replace('https://orcid.org/', '');
      expect(orcid).toMatch(/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/);
      if (!profileOrcid) profileOrcid = orcid;
      expect(orcid).toBe(profileOrcid);
      await expect(card.getByText(orcid, { exact: true })).toBeVisible();
      await expect(orcidLink.getByAltText('ORCID Logo')).toBeVisible();
      await expect(card.locator('svg[data-icon="shield-check"]')).toBeVisible();
      const edit = card.getByRole('button', { name: 'Edit', exact: true });
      await expect(edit).toBeVisible();
      if (role === 'Submitting Author') await expect(edit).toBeDisabled();
      else await expect(edit).toBeEnabled();
    }
  }

  async editCorrespondingAuthor() {
    await this.managementRole('Corresponding Author')
      .getByRole('button', { name: 'Edit', exact: true })
      .click();
  }

  private correspondingAuthorConfirmation() {
    return this.page.getByRole('dialog').filter({
      has: this.page.getByText('Edit Corresponding Author?', { exact: true }),
    });
  }

  async verifyCorrespondingAuthorConfirmation() {
    const dialog = this.correspondingAuthorConfirmation();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Edit Corresponding Author?', { exact: true })).toBeVisible();
    await expect(
      dialog.getByText(
        'This role manages important submission communications and commitments. Ensure consensus among all co-authors before making this change to avoid potential conflicts.',
        { exact: true },
      ),
    ).toBeVisible();
    for (const name of ['Cancel', 'Edit', 'Close']) {
      await expect(dialog.getByRole('button', { name, exact: true })).toBeVisible();
    }
    await expect(dialog.locator('svg[data-icon="triangle-exclamation"]')).toBeVisible();
  }

  async clickCorrespondingAuthorConfirmation(action: string) {
    if (!['Close', 'Cancel', 'Edit'].includes(action))
      throw new Error(`Unknown confirmation action: ${action}`);
    await this.correspondingAuthorConfirmation()
      .getByRole('button', { name: action, exact: true })
      .click();
    await this.verifyCorrespondingAuthorConfirmationClosed();
  }

  async verifyCorrespondingAuthorConfirmationClosed() {
    await expect(this.correspondingAuthorConfirmation()).toBeHidden();
  }

  async selectHarryCorrespondingAuthor() {
    const select = this.managementRole('Corresponding Author').getByRole('combobox');
    await expect(select).toBeVisible();
    await expect(select.locator('option[value="kumar999anshu@gmail.com"]')).toHaveText(
      'Harry Potter',
    );
    await select.selectOption({ label: 'Harry Potter' });
    await expect(select).toHaveValue('kumar999anshu@gmail.com');
  }

  async saveCorrespondingAuthor() {
    await this.managementRole('Corresponding Author')
      .getByRole('button', { name: 'Save Changes', exact: true })
      .click();
  }

  async verifyHarryCorrespondingAuthor() {
    const card = this.managementRole('Corresponding Author');
    for (const text of ['Harry James Potter', 'kumar999anshu@gmail.com', 'Morressier, Germany']) {
      await expect(card.getByText(text, { exact: true })).toBeVisible();
    }
    await expect(card.getByRole('combobox')).toBeHidden();
    await expect(card.getByRole('button', { name: 'Edit', exact: true })).toBeEnabled();
  }

  async editHarryThirdAuthor() {
    const row = this.page
      .getByRole('row')
      .filter({
        has: this.page
          .locator('[data-cy="author-name"]')
          .filter({ hasText: /^Harry James Potter$/ }),
      })
      .filter({
        has: this.page.getByText('kumar999anshu@gmail.com', { exact: true }),
      });
    await expect(row).toHaveCount(1);
    await expect(row.locator('[data-cy="author-name"]')).toHaveText('Harry James Potter');
    const edit = row
      .locator('button')
      .filter({ has: this.page.locator('svg[data-icon="pencil"]') });
    await expect(edit).toBeVisible();
    await expect(edit).toBeEnabled();
    await edit.click();
  }

  async verifyLockedCorrespondingAuthor() {
    const dialog = this.editAuthorDialog();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Edit Author Information', { exact: true })).toBeVisible();
    await expect(dialog.getByText('Corresponding Author', { exact: true })).toBeVisible();
    for (const [name, value] of Object.entries({
      firstName: 'Harry',
      middleName: 'James',
      lastName: 'Potter',
      email: 'kumar999anshu@gmail.com',
      orcid: '',
    })) {
      const input = dialog.locator(`input[name="${name}"]`);
      await expect(input).toBeVisible();
      await expect(input).toHaveValue(value);
      await expect(input).toBeDisabled();
      await expect(input).toHaveAttribute('aria-disabled', 'true');
    }
    await expect(
      dialog.getByText('Morressier, Berlin, Germany, 814133', { exact: true }),
    ).toBeVisible();
    await expect(
      dialog.locator('button').filter({
        has: this.page.locator('svg[data-icon="pencil"]'),
      }),
    ).toBeDisabled();
  }

  async closeEditAuthorPopup() {
    await this.editAuthorDialog().locator('[data-cy="cancel-button"]').click();
  }

  async verifyEditAuthorPopupClosed() {
    await expect(this.editAuthorDialog()).toBeHidden();
  }

  async closeEditAuthorsPage() {
    await this.page.locator('[data-cy="close-button"]').click();
    await this.verifyWorkflowStep(2);
  }

  async verifySubmissionPreferences() {
    await this.verifyWorkflowStep(3);
    const stepHeader = this.page.getByText('Step 3 of 4', { exact: true }).locator('..');
    await expect(stepHeader.getByText('Submission Preferences', { exact: true })).toBeVisible();
    await expect(
      stepHeader.getByText(
        'Select the following preferences to tailor how your manuscript is processed and published.',
        { exact: true },
      ),
    ).toBeVisible();
  }

  async openSavedSubmissionPreferences(stateFile: string, timeout: number) {
    const step = this.page.getByText('Step 3 of 4', { exact: true });
    if (await step.isVisible().catch(() => false)) return;
    const state = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), stateFile), 'utf8'),
    ) as SubmissionState;
    if (!state.url) throw new Error(`Submission URL is missing from ${stateFile}.`);
    await this.page.goto(state.url, { waitUntil: 'domcontentloaded' });
    const stepTwo = this.page.getByText('Step 2 of 4', { exact: true });
    await expect(step.or(stepTwo)).toBeVisible({ timeout });
    if (await stepTwo.isVisible().catch(() => false)) {
      throw new Error(
        'The saved draft reopened on Step 2 of 4 with the originally extracted authors. Author edits are only ' +
          'stored on the server when Next is clicked, so Scenario 33 must reach Step 3 before later scenarios run.',
      );
    }
    await expect(step).toBeVisible({ timeout });
  }

  async verifyRecommendedReviewersQuestion() {
    await expect(
      this.recommendedReviewersSection().getByText(
        'Would you like to recommend specific reviewers for this submission?',
        { exact: false },
      ),
    ).toBeVisible();
  }

  async verifyRecommendedReviewerAuthorMatchError() {
    await this.verifyAuthorControlMessage(
      this.recommendedReviewerField('email'),
      this.firstReviewerSection().getByText(AUTHOR_MATCH_WARNING),
      'triangle-exclamation',
    );
  }

  async selectRecommendedReviewerOrganisation() {
    const input = this.recommendedReviewerField('affiliation');
    await input.fill('Google Beijing Institute');
    await expect(input).toHaveAttribute('aria-controls', /\S+/);
    const resultsId = await input.getAttribute('aria-controls');
    const option = this.page
      .locator(`[id="${resultsId}"]`)
      .locator('[data-cy="ringgold-org-708619"]');
    await expect(option).toBeVisible();
    await expect(option.getByText('Google Beijing Institute', { exact: true })).toBeVisible();
    await option.click();
    await expect(input).toHaveValue('Google Beijing Institute');
  }

  async verifyRecommendedReviewerReasonAccepted() {
    const reason = this.recommendedReviewerField('reason');
    await expect(reason).toHaveValue('This is an experienced reviewer.');
    const field = reason.locator('..');
    await expect(
      field
        .locator('p, [role="alert"], svg[data-icon="triangle-exclamation"]')
        .filter({ visible: true }),
    ).toHaveCount(0);
    await expect(reason).not.toHaveAttribute('aria-invalid', 'true');
    await expect(this.firstReviewerSection().getByText(AUTHOR_MATCH_WARNING)).toBeHidden();
    await expect(
      this.firstReviewerSection()
        .locator('svg[data-icon="triangle-exclamation"]')
        .filter({ visible: true }),
    ).toHaveCount(0);
  }

  async verifyRecommendedReviewersGuidance() {
    await expect(
      this.recommendedReviewersSection().getByText(
        'If your expertise helps identify the best reviewers for your work, please specify which reviewers you recommend for peer review of your work.',
        { exact: true },
      ),
    ).toBeVisible();
  }

  async verifyRecommendedReviewersOptions() {
    for (const [value, text] of [
      ['true', 'Yes'],
      ['false', 'No'],
    ]) {
      const label = this.page.locator(
        `label[for="preference.recommendedReviewers.exists-${value}"]`,
      );
      await expect(label).toBeVisible();
      await expect(label.getByText(text, { exact: true })).toBeVisible();
      await expect(
        label.getByRole('radio', {
          name: `preference.recommendedReviewers.exists-${value}`,
          exact: true,
        }),
      ).toBeVisible();
    }
  }

  private recommendedReviewerRadio(value: boolean) {
    return this.page.locator(
      `input[name="preference.recommendedReviewers.exists"][value="${value}"]`,
    );
  }

  private recommendedReviewersSection() {
    // Find the nearest shared container for the question, guidance and choices.
    return this.recommendedReviewerRadio(false).locator(
      'xpath=ancestor::div[.//p[contains(normalize-space(.), "Would you like to recommend specific reviewers for this submission?")] and .//p[contains(normalize-space(.), "If your expertise helps identify the best reviewers")]][1]',
    );
  }

  private recommendedReviewerField(field: string, reviewerIndex = 0) {
    if (!['firstName', 'lastName', 'email', 'affiliation', 'reason'].includes(field)) {
      throw new Error(`Unknown recommended reviewer field: ${field}`);
    }
    return this.page.locator(
      `[name="preference.recommendedReviewers.value.${reviewerIndex}.${field}"]`,
    );
  }

  async verifyReviewerChoiceUnselected() {
    await expect(this.recommendedReviewerRadio(true)).not.toBeChecked();
    await expect(this.recommendedReviewerRadio(false)).not.toBeChecked();
  }

  async verifyReviewerChoiceError() {
    const question = this.recommendedReviewersSection().getByText(
      'Would you like to recommend specific reviewers for this submission?',
      { exact: false },
    );
    const error = this.page.getByText(
      'Please indicate whether you would like to recommend specific reviewers',
      { exact: true },
    );
    await expect(question).toBeVisible();
    await this.verifyAuthorControlMessage(question, error, 'triangle-exclamation');
  }

  async selectRecommendedReviewerChoice(choice: string) {
    if (!['Yes', 'No'].includes(choice)) throw new Error(`Unknown reviewer choice: ${choice}`);
    await this.page
      .locator(`label[for="preference.recommendedReviewers.exists-${choice === 'Yes'}"]`)
      .click();
    await expect(this.recommendedReviewerRadio(choice === 'Yes')).toBeChecked();
    await expect(this.recommendedReviewerRadio(choice !== 'Yes')).not.toBeChecked();
  }

  async verifyNoRecommendedReviewerFields() {
    await expect(this.recommendedReviewerRadio(false)).toBeChecked();
    await expect(
      this.page
        .locator('[name^="preference.recommendedReviewers.value."]')
        .filter({ visible: true }),
    ).toHaveCount(0);
    await expect(this.page.getByText('Recommended Reviewers', { exact: true })).toBeHidden();
    await expect(
      this.page.getByText(
        'Please indicate whether you would like to recommend specific reviewers',
        { exact: true },
      ),
    ).toBeHidden();
    await expect(this.recommendedReviewersSection()).toBeVisible();
    await expect(
      this.recommendedReviewersSection()
        .locator('svg[data-icon="triangle-exclamation"]')
        .filter({ visible: true }),
    ).toHaveCount(0);
    await expect(
      this.page.getByRole('button', { name: 'Delete Reviewer', exact: true }),
    ).toBeHidden();
    await expect(
      this.page.getByRole('button', { name: 'Add another Reviewer', exact: true }),
    ).toBeHidden();
  }

  async verifyRecommendedReviewerForm() {
    await expect(this.recommendedReviewerRadio(true)).toBeChecked();
    await expect(this.page.getByText('Recommended Reviewers', { exact: true })).toBeVisible();
  }

  async verifyRecommendedReviewerFields(reviewerIndex = 0) {
    const fields = [
      ['firstName', 'First Name', "Enter the reviewer's first name"],
      ['lastName', 'Last Name', "Enter the reviewer's last name"],
      ['email', 'Professional Email', 'e.g., fabius@molecularconnections.com'],
      ['affiliation', 'Affiliated Organisation', 'Enter an affiliation'],
      ['reason', 'Reason for Recommendation', ''],
    ];
    for (const [field, label, placeholder] of fields) {
      const input = this.recommendedReviewerField(field, reviewerIndex);
      await expect(input).toBeVisible();
      await expect(input).toHaveValue('');
      const container = input.locator(`xpath=ancestor::div[.//*[@id="${label}"]][1]`);
      await expect(container.locator(`[id="${label}"]`)).toContainText(label);
      if (placeholder) await expect(input).toHaveAttribute('placeholder', placeholder);
    }
    for (const [field, label, guidance] of [
      ['email', 'Professional Email', "Enter the reviewer's professional email address."],
      [
        'affiliation',
        'Affiliated Organisation',
        "Enter the reviewer's current affiliated organisation. Affiliation information is sourced from the Ringgold database.",
      ],
      [
        'reason',
        'Reason for Recommendation',
        "Provide the reason behind this reviewer's recommendation.",
      ],
    ]) {
      await expect(
        this.recommendedReviewerField(field, reviewerIndex)
          .locator(`xpath=ancestor::div[.//*[@id="${label}"]][1]`)
          .getByText(guidance, { exact: true }),
      ).toBeVisible();
    }
    await expect(this.recommendedReviewerField('email', reviewerIndex)).toHaveAttribute(
      'type',
      'email',
    );
    await expect(this.recommendedReviewerField('reason', reviewerIndex)).toHaveAttribute(
      'rows',
      '3',
    );
  }

  private reviewerDeleteButton(reviewerNumber: number) {
    return this.recommendedReviewerField('firstName', reviewerNumber - 1)
      .locator('xpath=ancestor::div[.//button[normalize-space(.)="Delete Reviewer"]][1]')
      .getByRole('button', { name: 'Delete Reviewer', exact: true });
  }

  async verifyRecommendedReviewerCount(count: number) {
    await expect(
      this.page.locator(
        'input[name^="preference.recommendedReviewers.value."][name$=".firstName"]',
      ),
    ).toHaveCount(count);
    for (let index = 0; index < count; index++) {
      await expect(this.recommendedReviewerField('firstName', index)).toBeVisible();
    }
  }

  async addAnotherRecommendedReviewer() {
    const button = this.page.getByRole('button', { name: 'Add another Reviewer', exact: true });
    await expect(button).toBeEnabled();
    await button.click();
  }

  async verifyRecommendedReviewerSection(reviewerNumber: number) {
    await this.verifyRecommendedReviewerFields(reviewerNumber - 1);
    await expect(this.reviewerDeleteButton(reviewerNumber)).toBeVisible();
    await expect(
      this.reviewerDeleteButton(reviewerNumber).locator('svg[data-icon="trash"]'),
    ).toBeVisible();
  }

  async verifyAddReviewerAvailability(enabled: boolean) {
    const button = this.page.getByRole('button', { name: 'Add another Reviewer', exact: true });
    await expect(button).toBeVisible();
    if (enabled) await expect(button).toBeEnabled();
    else await expect(button).toBeDisabled();
  }

  async deleteRecommendedReviewer(reviewerNumber: number) {
    await this.reviewerDeleteButton(reviewerNumber).click();
  }

  async verifyLastRecommendedReviewerRemoved(reviewerNumber: number) {
    for (const field of ['firstName', 'lastName', 'email', 'affiliation', 'reason']) {
      await expect(this.recommendedReviewerField(field, reviewerNumber - 1)).toHaveCount(0);
    }
    await this.verifyRecommendedReviewerCount(reviewerNumber - 1);
  }

  async verifyRecommendedReviewerActions() {
    for (const [name, icon] of [
      ['Delete Reviewer', 'trash'],
      ['Add another Reviewer', 'plus'],
    ]) {
      const button = this.page.getByRole('button', { name, exact: true });
      await expect(button).toBeVisible();
      await expect(button.locator(`svg[data-icon="${icon}"]`)).toBeVisible();
    }
  }

  async verifyRecommendedReviewerError(field: string, message: string) {
    const input = this.recommendedReviewerField(field);
    const labels: Record<string, string> = {
      firstName: 'First Name',
      lastName: 'Last Name',
      email: 'Professional Email',
      affiliation: 'Affiliated Organisation',
      reason: 'Reason for Recommendation',
    };
    const container = input.locator(`xpath=ancestor::div[.//*[@id="${labels[field]}"]][1]`);
    await this.verifyAuthorControlMessage(
      input,
      container.getByText(message, { exact: true }),
      'triangle-exclamation',
    );
  }

  async enterRecommendedReviewerField(field: string, value: string, reviewerIndex = 0) {
    const input = this.recommendedReviewerField(field, reviewerIndex);
    await input.fill(value);
    await input.blur();
    const expectedValue = ['firstName', 'lastName'].includes(field) ? value.trim() : value;
    await expect(input).toHaveValue(expectedValue);
  }

  private firstReviewerSection() {
    return this.reviewerSection(0);
  }

  async enterOpposedReviewerField(field: string, value: string, reviewerIndex = 0) {
    if (field.trim() === 'Reason for opposing reviewer') field = 'reason';
    if (!['firstName', 'lastName', 'email', 'reason'].includes(field)) {
      throw new Error(`Unsupported opposed reviewer field: ${field}`);
    }
    const input = this.opposedReviewerField(field, reviewerIndex);
    await input.fill(value);
    await input.blur();
    await expect(input).toHaveValue(
      ['firstName', 'lastName'].includes(field) ? value.trim() : value,
    );
  }

  async verifyOpposedReviewerFieldsAndDeleteControl(reviewerIndex: number) {
    for (const field of ['firstName', 'lastName', 'email', 'affiliation', 'reason']) {
      await expect(this.opposedReviewerField(field, reviewerIndex)).toBeVisible();
    }
    await expect(
      this.opposedReviewerSection(reviewerIndex).getByRole('button', {
        name: 'Delete Reviewer',
        exact: true,
      }),
    ).toBeVisible();
  }

  private opposedReviewerCountryButton(reviewerIndex: number) {
    return this.opposedReviewerSection(reviewerIndex)
      .locator('[id="Affiliated Country"]')
      .locator('..')
      .locator('button[aria-haspopup="menu"]');
  }

  async verifyOpposedReviewerCountryField(reviewerIndex: number) {
    const button = this.opposedReviewerCountryButton(reviewerIndex);
    await expect(
      this.opposedReviewerSection(reviewerIndex).locator('[id="Affiliated Country"]'),
    ).toBeVisible();
    await expect(button).toBeVisible();
    await expect(button).toBeEnabled();
  }

  async searchAndAddManualOpposedReviewerAffiliation(affiliation: string, reviewerIndex: number) {
    const input = this.opposedReviewerField('affiliation', reviewerIndex);
    await input.fill(affiliation);
    await expect(input).toHaveAttribute('aria-controls', /\S+/);
    const resultsId = await input.getAttribute('aria-controls');
    const results = this.page.locator(`[id="${resultsId}"]`);
    await expect(results).toBeVisible();
    const addManually = results.locator('[data-cy="ringgold-add-unverified-affiliation-button"]');
    await expect(addManually).toBeVisible({ timeout: 30000 });
    await expect(addManually).toBeEnabled({ timeout: 30000 });
    await addManually.click();
    await this.verifyOpposedReviewerCountryField(reviewerIndex);
    await expect(input).toHaveValue(affiliation);
  }

  async selectOpposedReviewerCountryFromList(country: string, reviewerIndex: number) {
    const button = this.opposedReviewerCountryButton(reviewerIndex);
    await button.click();
    await expect(button).toHaveAttribute('aria-controls', /\S+/);
    const menuId = await button.getAttribute('aria-controls');
    const menu = this.page.locator(`[id="${menuId}"]`);
    await expect(menu).toBeVisible();
    await menu
      .getByRole('menuitem')
      .filter({
        has: this.page.getByText(country, { exact: true }),
      })
      .click();
    await expect(button).toContainText(country);
    await expect(menu).toBeHidden();
  }

  async verifyOpposedReviewerAuthorMatchError() {
    await this.verifyAuthorControlMessage(
      this.opposedReviewerField('email'),
      this.opposedReviewerSection(0).getByText(AUTHOR_MATCH_WARNING),
      'triangle-exclamation',
    );
  }

  async verifyOpposedReviewerFieldsCleared() {
    await this.verifyOpposedReviewerCount(1);
    for (const field of ['firstName', 'lastName', 'email', 'affiliation', 'reason']) {
      await expect(this.opposedReviewerField(field)).toBeVisible();
      await expect(this.opposedReviewerField(field)).toHaveValue('');
    }
  }

  async selectOpposedReviewerChoice(choice: string) {
    if (!['Yes', 'No'].includes(choice))
      throw new Error(`Unknown opposed reviewer choice: ${choice}`);
    await this.page
      .locator(`label[for="preference.opposedReviewers.exists-${choice === 'Yes'}"]`)
      .click();
    await expect(
      this.page.locator(
        `input[name="preference.opposedReviewers.exists"][value="${choice === 'Yes'}"]`,
      ),
    ).toBeChecked();
    await expect(
      this.page.locator(
        `input[name="preference.opposedReviewers.exists"][value="${choice !== 'Yes'}"]`,
      ),
    ).not.toBeChecked();
  }

  async verifyNoOpposedReviewerFields() {
    await expect(
      this.page.locator('input[name="preference.opposedReviewers.exists"][value="false"]'),
    ).toBeChecked();
    await expect(
      this.page.locator('input[name="preference.opposedReviewers.exists"][value="true"]'),
    ).not.toBeChecked();
    await expect(
      this.page.locator('[name^="preference.opposedReviewers.value."]').filter({ visible: true }),
    ).toHaveCount(0);
    await expect(this.page.getByText('Opposed Reviewers', { exact: true })).toBeHidden();
    await expect(
      this.page.getByText('Please indicate whether you would like to oppose specific reviewers', {
        exact: true,
      }),
    ).toBeHidden();
    const section = this.opposedReviewersSection();
    await expect(section).toBeVisible();
    await expect(
      section
        .locator('[role="alert"], [aria-invalid="true"], svg[data-icon="triangle-exclamation"]')
        .filter({ visible: true }),
    ).toHaveCount(0);
  }

  async verifyOpposedReviewerForm() {
    await expect(
      this.page.locator('input[name="preference.opposedReviewers.exists"][value="true"]'),
    ).toBeChecked();
    await this.verifyOpposedReviewerHeading();
    for (const field of ['firstName', 'lastName', 'email', 'affiliation', 'reason']) {
      await expect(this.opposedReviewerField(field)).toBeVisible();
    }
  }

  async selectOpposedReviewerOrganisation(name: string) {
    const input = this.opposedReviewerField('affiliation');
    await input.fill(name);
    await expect(input).toHaveAttribute('aria-controls', /\S+/);
    const resultsId = await input.getAttribute('aria-controls');
    const option = this.page
      .locator(`[id="${resultsId}"]`)
      .locator('li[data-cy^="ringgold-org-"]')
      .filter({ has: this.page.getByText(name, { exact: true }) });
    await expect(option).toBeVisible();
    await option.click();
    await expect(input).toHaveValue(name);
  }

  async verifyOpposedReviewerReasonAccepted() {
    const reason = this.opposedReviewerField('reason');
    await expect(reason).toHaveValue('This reviewer has a potential conflict of interest.');
    await expect(
      reason
        .locator('..')
        .locator('p, [role="alert"], svg[data-icon="triangle-exclamation"]')
        .filter({ visible: true }),
    ).toHaveCount(0);
    await expect(reason).not.toHaveAttribute('aria-invalid', 'true');
  }

  private opposedReviewersSection() {
    return this.page
      .locator('input[name="preference.opposedReviewers.exists"][value="false"]')
      .locator(
        'xpath=ancestor::div[.//p[contains(normalize-space(.), "Would you like to oppose specific reviewers from this submission?")]][1]',
      );
  }

  private opposedReviewerField(field: string, reviewerIndex = 0) {
    return this.page.locator(
      `[name="preference.opposedReviewers.value.${reviewerIndex}.${field}"]`,
    );
  }

  private opposedReviewerSection(reviewerIndex: number) {
    return this.opposedReviewerField('firstName', reviewerIndex).locator(
      'xpath=ancestor::div[.//button[normalize-space(.)="Delete Reviewer"]][1]',
    );
  }

  async addAnotherOpposedReviewer() {
    const button = this.opposedReviewerForm().getByRole('button', {
      name: 'Add another Reviewer',
      exact: true,
    });
    await expect(button).toBeEnabled();
    await button.click();
  }

  async verifyAddOpposedReviewerAvailability(enabled: boolean) {
    const button = this.opposedReviewerForm().getByRole('button', {
      name: 'Add another Reviewer',
      exact: true,
    });
    await expect(button).toBeVisible();
    if (enabled) await expect(button).toBeEnabled();
    else await expect(button).toBeDisabled();
  }

  async deleteOpposedReviewer(reviewerNumber: number) {
    await this.opposedReviewerSection(reviewerNumber - 1)
      .getByRole('button', { name: 'Delete Reviewer', exact: true })
      .click();
  }

  async verifyLastOpposedReviewerRemoved(reviewerNumber: number) {
    for (const field of ['firstName', 'lastName', 'email', 'affiliation', 'reason']) {
      await expect(this.opposedReviewerField(field, reviewerNumber - 1)).toHaveCount(0);
    }
    await this.verifyOpposedReviewerCount(reviewerNumber - 1);
  }

  async verifyOpposedReviewerCount(count: number) {
    await expect(
      this.page.locator('input[name^="preference.opposedReviewers.value."][name$=".firstName"]'),
    ).toHaveCount(count);
    for (let index = 0; index < count; index++) {
      await expect(this.opposedReviewerField('firstName', index)).toBeVisible();
    }
  }

  async verifyNewOpposedReviewer(reviewerIndex: number) {
    for (const field of ['firstName', 'lastName', 'email', 'affiliation', 'reason']) {
      await expect(this.opposedReviewerField(field, reviewerIndex)).toHaveValue('');
    }
    const button = this.opposedReviewerSection(reviewerIndex).getByRole('button', {
      name: 'Delete Reviewer',
      exact: true,
    });
    await expect(button).toBeVisible();
    await expect(button.locator('svg[data-icon="trash"]')).toBeVisible();
  }

  async verifyOpposedReviewerRequiredFieldsEmpty(reviewerIndex = 0) {
    for (const field of ['firstName', 'lastName', 'email', 'affiliation']) {
      await expect(this.opposedReviewerField(field, reviewerIndex)).toBeVisible();
      await expect(this.opposedReviewerField(field, reviewerIndex)).toHaveValue('');
    }
  }

  async verifyOpposedReviewerError(field: string, message: string, reviewerIndex = 0) {
    const labels: Record<string, string> = {
      firstName: 'First Name',
      lastName: 'Last Name',
      email: 'Professional Email',
      affiliation: 'Affiliated Organisation',
    };
    if (!Object.hasOwn(labels, field))
      throw new Error(`Unsupported opposed reviewer field: ${field}`);
    const input = this.opposedReviewerField(field, reviewerIndex);
    const container = input.locator(`xpath=ancestor::div[.//*[@id="${labels[field]}"]][1]`);
    await this.verifyAuthorControlMessage(
      input,
      container.getByText(message, { exact: true }),
      'triangle-exclamation',
    );
  }

  private opposedReviewerForm() {
    return this.opposedReviewerField('firstName').locator(
      'xpath=ancestor::div[.//button[normalize-space(.)="Add another Reviewer"]][1]',
    );
  }

  async selectYesOpposedReviewers() {
    await this.page.locator('label[for="preference.opposedReviewers.exists-true"]').click();
    await expect(
      this.page.locator('input[name="preference.opposedReviewers.exists"][value="true"]'),
    ).toBeChecked();
    await expect(
      this.page.locator('input[name="preference.opposedReviewers.exists"][value="false"]'),
    ).not.toBeChecked();
  }

  async verifyOpposedReviewerHeading() {
    // The heading sits outside the container holding the reviewer fields and Add button.
    await expect(this.page.getByText('Opposed Reviewers', { exact: true })).toBeVisible();
    await expect(this.opposedReviewerField('firstName')).toBeVisible();
  }

  async verifyOpposedReviewerFields(reviewerIndex = 0) {
    for (const [field, label, placeholder] of [
      ['firstName', 'First Name', "Enter the reviewer's first name"],
      ['lastName', 'Last Name', "Enter the reviewer's last name"],
      ['email', 'Professional Email', 'e.g., fabius@molecularconnections.com'],
      ['affiliation', 'Affiliated Organisation', 'Enter an affiliation'],
    ]) {
      const input = this.opposedReviewerField(field, reviewerIndex);
      await expect(input).toBeVisible();
      await expect(input).toHaveAttribute('placeholder', placeholder);
      const labelText = this.opposedReviewerSection(reviewerIndex)
        .locator('p')
        .filter({ hasText: `${label}*` });
      await expect(labelText).toHaveText(`${label}*`);
      await expect(labelText).toBeVisible();
      await expect(labelText.locator('span').filter({ hasText: /^\*$/ })).toBeVisible();
    }
    await expect(this.opposedReviewerField('email', reviewerIndex)).toHaveAttribute(
      'type',
      'email',
    );
  }

  async verifyOpposedReviewerFieldGuidance(reviewerIndex = 0) {
    for (const guidance of [
      "Enter the reviewer's professional email address.",
      "Enter the reviewer's current affiliated organisation. Affiliation information is sourced from the Ringgold database.",
    ]) {
      await expect(
        this.opposedReviewerSection(reviewerIndex).getByText(guidance, { exact: true }),
      ).toBeVisible();
    }
  }

  async verifyOpposedReviewerReason(reviewerIndex = 0) {
    await expect(
      this.opposedReviewerSection(reviewerIndex).getByText('Reason for opposing reviewer', {
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      this.opposedReviewerSection(reviewerIndex).getByText(
        'Provide the reason for opposing this reviewer.',
        { exact: true },
      ),
    ).toBeVisible();
    const reason = this.opposedReviewerField('reason', reviewerIndex);
    await expect(reason).toBeVisible();
    await expect(reason).toHaveAttribute('rows', '3');
    await expect(reason).toHaveAttribute('aria-label', 'Reason');
  }

  async verifyOpposedReviewerActions() {
    for (const [name, icon] of [
      ['Delete Reviewer', 'trash'],
      ['Add another Reviewer', 'plus'],
    ]) {
      const button = this.opposedReviewerForm().getByRole('button', { name, exact: true });
      await expect(button).toBeVisible();
      await expect(button.locator(`svg[data-icon="${icon}"]`)).toBeVisible();
    }
  }

  async verifyOpposedReviewersQuestion() {
    const question = this.opposedReviewersSection().locator('p').filter({
      hasText: 'Would you like to oppose specific reviewers from this submission?',
    });
    await expect(question).toBeVisible();
    await expect(question).toHaveText(
      'Would you like to oppose specific reviewers from this submission?*',
    );
    await expect(question.locator('span').filter({ hasText: /^\*$/ })).toBeVisible();
  }

  async verifyOpposedReviewersGuidance() {
    await expect(
      this.opposedReviewersSection().getByText(
        'We encourage you to make us aware of opposed reviewers. However, we retain the right to select reviewers independently. Examples of opposed reviewers can include anyone who may have a conflict of interest, or those who have proofread or checked your submission.',
        { exact: true },
      ),
    ).toBeVisible();
  }

  async verifyOpposedReviewersOptions() {
    for (const [value, text] of [
      ['true', 'Yes'],
      ['false', 'No'],
    ]) {
      const label = this.opposedReviewersSection().locator(
        `label[for="preference.opposedReviewers.exists-${value}"]`,
      );
      await expect(label.getByText(text, { exact: true })).toBeVisible();
      const radio = label.getByRole('radio', {
        name: `preference.opposedReviewers.exists-${value}`,
        exact: true,
      });
      await expect(radio).toBeVisible();
      await expect(radio).not.toBeChecked();
    }
  }

  async verifyOpposedReviewerChoiceError() {
    const noOption = this.opposedReviewersSection().locator(
      'label[for="preference.opposedReviewers.exists-false"]',
    );
    const error = this.page.getByText(
      'Please indicate whether you would like to oppose specific reviewers',
      { exact: true },
    );
    await expect(noOption).toBeVisible();
    await this.verifyAuthorControlMessage(noOption, error, 'triangle-exclamation');
  }

  private reviewerSection(reviewerIndex: number) {
    return this.recommendedReviewerField('firstName', reviewerIndex).locator(
      'xpath=ancestor::div[.//button[normalize-space(.)="Delete Reviewer"]][1]',
    );
  }

  private async reviewerAffiliationResults() {
    const input = this.recommendedReviewerField('affiliation');
    await expect(input).toHaveAttribute('aria-controls', /\S+/);
    const id = await input.getAttribute('aria-controls');
    const results = this.page.locator(`[id="${id}"]`);
    await expect(results).toBeVisible();
    await expect(results.locator('[data-cy="ringgold-org-824004"]')).toBeVisible();
    return results;
  }

  async selectReviewerConflictAffiliation(name: string) {
    await this.recommendedReviewerField('affiliation').fill(name.trim());
    const results = await this.reviewerAffiliationResults();
    const option = results.locator('[data-cy="ringgold-org-824004"]');
    await expect(option).toContainText(name.trim());
    await option.click();
    await expect(this.recommendedReviewerField('affiliation')).toHaveValue(name.trim());
  }

  async useManualReviewerAffiliation() {
    await this.recommendedReviewerField('affiliation').click();
    const results = await this.reviewerAffiliationResults();
    await results.locator('[data-cy="ringgold-add-unverified-affiliation-button"]').click();
  }

  private reviewerCountryButton(reviewerIndex = 0) {
    // A selected Ringgold organisation can prepopulate the country and change
    // the button's accessible name. Locate the control by its field label.
    return this.reviewerSection(reviewerIndex)
      .locator('[id="Affiliated Country"]')
      .locator('..')
      .locator('button[aria-haspopup="menu"]');
  }

  async verifyReviewerCountryField(reviewerIndex = 0) {
    const section = this.reviewerSection(reviewerIndex);
    await expect(section.locator('[id="Affiliated Country"]')).toContainText('Affiliated Country');
    const button = this.reviewerCountryButton(reviewerIndex);
    await expect(button).toBeVisible();
    await expect(button).toBeEnabled();
    await expect(button).toHaveAttribute('aria-controls', /\S+/);
  }

  async searchAndAddManualReviewerAffiliation(affiliation: string, reviewerIndex: number) {
    const input = this.recommendedReviewerField('affiliation', reviewerIndex);
    await input.fill(affiliation);
    await expect(input).toHaveAttribute('aria-controls', /\S+/);
    const resultsId = await input.getAttribute('aria-controls');
    const results = this.page.locator(`[id="${resultsId}"]`);
    await expect(results).toBeVisible();
    const addManually = results.locator('[data-cy="ringgold-add-unverified-affiliation-button"]');
    // Search can show "No matching results?" instead of the older "No Results" view.
    // Wait for the action needed by this workflow in either search-result layout.
    await expect(addManually).toBeVisible({ timeout: 30000 });
    await expect(addManually).toBeEnabled({ timeout: 30000 });
    await addManually.click();
    await this.verifyReviewerCountryField(reviewerIndex);
    await expect(input).toHaveValue(affiliation);
  }

  async selectReviewerCountryFromList(country: string, reviewerIndex: number) {
    const button = this.reviewerCountryButton(reviewerIndex);
    await button.click();
    await expect(button).toHaveAttribute('aria-controls', /\S+/);
    const menuId = await button.getAttribute('aria-controls');
    const menu = this.page.locator(`[id="${menuId}"]`);
    await expect(menu).toBeVisible();
    const option = menu.getByRole('menuitem').filter({
      has: this.page.getByText(country, { exact: true }),
    });
    await expect(option).toBeVisible();
    await option.click();
    await expect(button).toContainText(country);
    await expect(menu).toBeHidden();
  }

  async selectReviewerCountry(search: string, country: string) {
    const button = this.reviewerCountryButton();
    await button.click();
    const menuId = await button.getAttribute('aria-controls');
    if (!menuId) throw new Error('Reviewer country menu is not associated with its button');
    const menu = this.page.locator(`[id="${menuId}"]`);
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('menuitem').first()).toBeVisible();
    const searchInput = menu.getByRole('textbox', { name: 'country-search', exact: true });
    await expect(searchInput).toBeVisible();
    await searchInput.fill(search);
    const option = menu.getByRole('menuitem').filter({
      has: this.page.getByText(country, { exact: true }),
    });
    await expect(option).toBeVisible();
    await option.click();
    await expect(
      this.firstReviewerSection().getByText(
        'Affiliation is somewhat akin to that of an author or co-author, but you can progress further.',
        { exact: true },
      ),
    ).toBeVisible({ timeout: 2000 });
    await expect(button).toContainText(country);
  }

  async verifyReviewerAffiliationWarning() {
    const warning = this.firstReviewerSection().getByText(
      'Affiliation is somewhat akin to that of an author or co-author, but you can progress further.',
      { exact: true },
    );
    await expect(warning).toBeVisible({ timeout: 2000 });
    await expect(warning.locator('svg[data-icon="circle-info"]')).toBeVisible();
  }

  async verifyReviewerFieldsCleared() {
    await this.verifyRecommendedReviewerCount(1);
    for (const field of ['firstName', 'lastName', 'email', 'affiliation', 'reason']) {
      await expect(this.recommendedReviewerField(field)).toHaveValue('');
    }
    const section = this.firstReviewerSection();
    await expect(section.getByText('United Kingdom', { exact: true })).toBeHidden();
    for (const message of [
      'Reviewer is an author or co-author',
      "Reviewer affiliation matches an author's",
      'Affiliation is somewhat akin to that of an author or co-author, but you can progress further.',
    ]) {
      await expect(section.getByText(message, { exact: true })).toBeHidden();
    }
  }

  private editAuthorDialog() {
    return this.page.getByRole('dialog').filter({
      has: this.page.getByText('Edit Author Information', { exact: true }),
    });
  }

  async verifyEditAuthorPopupDetails() {
    const dialog = this.editAuthorDialog();
    await expect(dialog).toBeVisible();
    for (const [field, value] of Object.entries({
      firstName: 'John',
      middleName: '',
      lastName: 'Snow',
      email: 'kumar999anshu@gmail.com',
      orcid: '',
    })) {
      await expect(dialog.locator(`input[name="${field}"]`)).toHaveValue(value);
    }
    await expect(
      dialog.getByText('Morressier, Berlin, Germany, 814133', { exact: true }),
    ).toBeVisible();
    await expect(
      dialog.getByRole('button', { name: 'Add Contributions', exact: true }),
    ).toBeVisible();
    await expect(dialog.locator('[data-cy="cancel-button"]')).toHaveText('Close');
    await expect(dialog.locator('[data-cy="apply-button"]')).toHaveText('Save Changes');
    await expect(
      dialog.getByRole('button', { name: 'Close', exact: true }).filter({
        has: this.page.locator('svg'),
      }),
    ).toBeVisible();
  }

  async replaceEditedAuthorName(field: string, value: string) {
    if (!['firstName', 'middleName', 'lastName'].includes(field)) {
      throw new Error(`Unsupported Author name field: ${field}`);
    }
    const input = this.editAuthorDialog().locator(`input[name="${field}"]`);
    await input.click();
    await input.clear();
    await input.fill(value);
    await expect(input).toHaveValue(value);
  }

  async saveEditedAuthorPopup() {
    await this.editAuthorDialog().locator('[data-cy="apply-button"]').click();
    await expect(this.editAuthorDialog()).toBeHidden({ timeout: 30000 });
  }

  async verifyHarryJamesPotterUpdated() {
    await this.verifyThirdManualAuthor('Harry James Potter', 'Harry');
    await expect(
      this.page.locator('[data-cy="author-name"]').getByText('John Snow', { exact: true }),
    ).toHaveCount(0);
  }

  async verifyAuthorChangesSavedToast() {
    // Stacked toasts can leave more than one "Changes saved" entry on screen at once.
    await expect(this.page.getByText('Changes saved', { exact: true }).first()).toBeVisible({
      timeout: 15000,
    });
  }

  private addAuthorDialog() {
    return this.page.getByRole('dialog').filter({
      has: this.page.getByText('Add Author Information', { exact: true }),
    });
  }

  private authorDeletionDialog() {
    return this.page.getByRole('dialog').filter({
      has: this.page.getByText('Delete Authors ?', { exact: true }),
    });
  }

  private async waitForFigureUploadCompletion(row: Locator) {
    const completedUpload = row.getByRole('button', { name: 'downloader' });
    const progress = row.locator('[role="progressbar"], [aria-valuenow]').first();
    const completedPercent = row.getByText(/^100\s*%$/).first();
    const progressWasShown = await progress
      .or(completedPercent)
      .waitFor({ state: 'visible', timeout: 10000 })
      .then(() => true)
      .catch(() => false);

    if (progressWasShown) {
      await expect
        .poll(
          async () => {
            if (await completedUpload.isVisible().catch(() => false)) return true;
            if (await completedPercent.isVisible().catch(() => false)) return true;
            if (await progress.isVisible().catch(() => false)) {
              const value = Number(await progress.getAttribute('aria-valuenow'));
              return Number.isFinite(value) && value >= 100;
            }
            return true;
          },
          { timeout: 90000 },
        )
        .toBe(true);
    }

    await expect(completedUpload).toBeVisible({ timeout: 120000 });
    await expect(row.locator('svg[data-icon="triangle-exclamation"]')).toHaveCount(0);
  }

  private reportingGuidelineRadio(value: boolean) {
    return this.reportingGuidelinesSection.locator(
      `input[name="preference.standardReportingGuidelines"][value="${value}"]`,
    );
  }

  private figureColumn(name: string) {
    switch (name) {
      case 'Figure No.':
        return this.figuresSection
          .locator('th')
          .filter({ has: this.page.locator('[id="Figure No."]') });
      case 'Caption / Alt-Text':
        return this.figuresSection
          .locator('th')
          .filter({
            has: this.page.locator('#Caption'),
          })
          .filter({ has: this.page.locator('[id="Alt-Text"]') });
      case 'Composite':
        return this.figuresSection.locator('th').filter({ has: this.page.locator('#Composite') });
      case 'File':
        return this.figuresSection.locator('th').filter({ has: this.page.locator('#File') });
      default:
        throw new Error(`Unsupported Figures column: ${name}`);
    }
  }

  private figureRow(figureNumber: number) {
    return this.figuresSection.locator('tr').filter({
      has: this.page.getByText(`Figure ${figureNumber}`, { exact: true }),
    });
  }

  private figureTextField(figureNumber: number, field: 'caption' | 'altText') {
    const figureIndex = figureNumber - 1;
    return this.figureRow(figureNumber).locator(
      `input[name="fileSet.Figures[${figureIndex}].${field}"]`,
    );
  }

  private subFigureRow(figureNumber: number, subPartIndex: number) {
    const suffix = String.fromCharCode(97 + subPartIndex);
    return this.figuresSection.locator('tr').filter({
      has: this.page.getByText(`Figure ${figureNumber}${suffix}`, { exact: true }),
    });
  }

  private subFigureTextField(
    figureNumber: number,
    subPartIndex: number,
    field: 'caption' | 'altText',
  ) {
    const figureIndex = figureNumber - 1;
    return this.subFigureRow(figureNumber, subPartIndex).locator(
      `input[name="fileSet.Figures[${figureIndex}].subParts[${subPartIndex}].${field}"]`,
    );
  }

  private numberOfTablesSection() {
    return this.page.locator('[id="Number of Tables"]').locator('..').locator('..');
  }

  private numberOfTablesInput() {
    return this.numberOfTablesSection().getByRole('spinbutton', {
      name: 'Number of Tables',
      exact: true,
    });
  }

  private numberOfWordsSection() {
    return this.page.locator('[id="Number of Words"]').locator('..').locator('..');
  }

  private numberOfWordsInput() {
    return this.numberOfWordsSection().getByRole('spinbutton', {
      name: 'Number of Words',
      exact: true,
    });
  }

  private figureDeleteDialog() {
    return this.page.getByRole('dialog').filter({ hasText: 'Delete Figures ?' });
  }

  private figureSelectionCheckbox(figureNumber: number) {
    return this.figureRow(figureNumber).getByRole('checkbox', {
      name: `Select figure ${figureNumber}`,
      exact: true,
    });
  }

  private checklistFileInput() {
    return this.checklistUploadSection().locator(
      'input[type="file"][multiple][aria-label="Upload file"]',
    );
  }

  private checklistFileRows(fileName: string) {
    return this.checklistUploadSection()
      .getByText(fileName, { exact: true })
      .locator('xpath=ancestor::div[button][1]');
  }

  private checklistUploadSection() {
    return this.reportingGuidelinesSection
      .locator('[id="Upload Checklist"]')
      .last()
      .locator('..')
      .locator('..')
      .locator('..');
  }

  private supplementaryFileInput() {
    return this.supplementaryFilesSection.locator(
      'input[type="file"][aria-label="Upload Supplementary Files"]',
    );
  }

  private supplementaryFileNotForReviewInput() {
    return this.supplementaryFilesNotForReviewSection.locator(
      'input[type="file"][multiple][aria-label="Upload Additonal Supplementary Files"]',
    );
  }

  private coverLetterFileInput() {
    return this.coverLetterSection.locator('input[type="file"][aria-label="Upload Cover Letter"]');
  }

  private async verifySupplementaryFileDisplayed(fileName: string) {
    await expect(this.supplementaryFilesSection.getByText(fileName, { exact: true })).toBeVisible({
      timeout: 60000,
    });
    await expect(
      this.supplementaryFilesSection.getByRole('button', {
        name: `${fileName} delete`,
        exact: true,
      }),
    ).toBeVisible();
  }

  private async verifySupplementaryFileNotForReviewDisplayed(fileName: string) {
    await expect(
      this.supplementaryFilesNotForReviewSection.getByText(fileName, { exact: true }),
    ).toBeVisible({ timeout: 60000 });
    await expect(
      this.supplementaryFilesNotForReviewSection.getByRole('button', {
        name: `${fileName} delete`,
        exact: true,
      }),
    ).toBeVisible();
  }

  private uploadPath(fileName: string) {
    return resolveUploadFile(fileName);
  }

  private keywordsView() {
    return this.page.locator('[data-cy="keywords-edit-view"]');
  }

  private keywordChips() {
    return this.keywordsView().locator('span.chakra-badge');
  }

  private emptyKeywordChip() {
    return this.keywordChips()
      .filter({ hasText: /^\s*$/ })
      .filter({
        has: this.page.locator('svg[data-icon="xmark"]'),
      });
  }

  private validationMessage(message: string) {
    return this.page.getByText(message, { exact: true });
  }
}

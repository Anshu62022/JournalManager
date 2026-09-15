import fs from 'fs';
import path from 'path';
import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './basePage';
import { resolveUploadFile } from '../utils/uploadFile';

type SubmissionState = { url: string };

export class SubmissionInformationPage extends BasePage {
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
    this.titleSection = page.locator('[data-cy="edit-view"]').filter({ has: page.locator('#Title') });
    this.titleEditor = this.titleSection.frameLocator('iframe#editor_Title_ifr').locator('body#tinymce');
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
    this.coverLetterSection = page
      .locator('[id="Cover Letter"]')
      .locator('..')
      .locator('..');
    this.figuresSection = page
      .locator('#Figures')
      .locator('..')
      .locator('..')
      .locator('..');
  }

  async openSavedSubmission(stateFile: string, timeout: number) {
    const currentStep = this.page.getByText('Step 1 of 4', { exact: true });
    if (await currentStep.isVisible().catch(() => false)) return;
    const statePath = path.resolve(process.cwd(), stateFile);
    const state = JSON.parse(fs.readFileSync(statePath, 'utf8')) as SubmissionState;
    if (!state.url) throw new Error(`Submission URL is missing from ${stateFile}.`);
    await this.page.goto(state.url, { waitUntil: 'domcontentloaded' });
    await expect(currentStep).toBeVisible({ timeout });
  }

  async verifyTitle(expectedTitle: string, timeout: number) {
    await expect(this.titleSection).toBeVisible({ timeout });
    await expect(this.titleSection.locator('iframe#editor_Title_ifr')).toBeVisible({ timeout });
    await expect(this.titleEditor).toHaveText(expectedTitle, { timeout });
  }

  async replaceTitle(title: string) {
    await this.titleEditor.fill(title);
    await this.titleEditor.evaluate(element => element.blur());
  }

  async clearTitle() {
    await this.titleEditor.clear();
    await this.titleEditor.evaluate(element => element.blur());
  }

  async verifyNoTitleError(lengthError: string, requiredError: string) {
    await expect(this.validationMessage(lengthError)).toBeHidden();
    await expect(this.validationMessage(requiredError)).toBeHidden();
  }

  async verifyTitleError(expectedMessage: string) {
    await expect(this.validationMessage(expectedMessage)).toBeVisible();
  }

  async replaceSubtitle(subtitle: string) {
    await this.subtitleEditor.fill(subtitle);
    await this.subtitleEditor.evaluate(element => element.blur());
  }

  async clearSubtitle() {
    await this.subtitleEditor.clear();
    await this.subtitleEditor.evaluate(element => element.blur());
  }

  async verifySubtitle(expectedSubtitle: string) {
    await expect(this.subtitleEditor).toHaveText(expectedSubtitle);
  }

  async verifyNoSubtitleError(lengthError: string) {
    await expect(this.validationMessage(lengthError)).toBeHidden();
  }

  async verifySubtitleError(expectedMessage: string) {
    await expect(this.validationMessage(expectedMessage)).toBeVisible();
  }

  async replaceAbstract(abstractText: string) {
    await this.abstractEditor.fill(abstractText);
    await this.abstractEditor.evaluate(element => element.blur());
  }

  async clearAbstract() {
    await this.abstractEditor.clear();
    await this.abstractEditor.evaluate(element => element.blur());
  }

  async verifyAbstract(expectedAbstract: string) {
    await expect(this.abstractEditor).toHaveText(expectedAbstract);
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
    await expect(this.reportingGuidelinesSection.getByText(yesLabel, { exact: true }).first()).toBeVisible();
    await expect(this.reportingGuidelinesSection.getByText(noLabel, { exact: true }).first()).toBeVisible();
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
    await this.checklistFileInput().setInputFiles(fileNames.map(fileName => this.uploadPath(fileName)));
  }

  async uploadAndRemoveChecklistFile(fileName: string) {
    await this.uploadChecklistFile(fileName);
    const fileRows = this.checklistFileRows(fileName);
    await expect(fileRows).toHaveCount(1);
    const deleteButton = fileRows.first().getByRole('button', { name: `${fileName} delete`, exact: true });
    await expect(deleteButton).toBeVisible();
    await deleteButton.evaluate((button: HTMLButtonElement) => button.click());
    await expect(fileRows).toHaveCount(0);
  }

  async verifyChecklistFileRemoved(fileName: string) {
    await expect(this.checklistFileRows(fileName)).toHaveCount(0);
  }

  async verifyChecklistError(message: string) {
    await expect(this.checklistUploadSection().getByText(message, { exact: true })).toBeVisible();
  }

  async verifyChecklistFiles(fileNames: readonly string[]) {
    const expectedCounts = new Map<string, number>();
    for (const fileName of fileNames) expectedCounts.set(fileName, (expectedCounts.get(fileName) ?? 0) + 1);
    for (const [fileName, count] of expectedCounts) {
      await expect(this.checklistFileRows(fileName)).toHaveCount(count);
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
      exact: true
    });
    await expect(deleteButton).toBeVisible();
    await deleteButton.click();
    await this.verifySupplementaryFileRemoved(fileName);
  }

  async verifyNoSupplementaryFileError() {
    await expect(this.supplementaryFilesSection.locator('svg[data-icon="triangle-exclamation"]')).toHaveCount(0);
  }

  async verifySupplementaryFileRemoved(fileName: string) {
    await expect(this.supplementaryFilesSection.getByText(fileName, { exact: true })).toHaveCount(0);
    await expect(this.supplementaryFilesSection.getByRole('button', {
      name: `${fileName} delete`,
      exact: true
    })).toHaveCount(0);
  }

  async verifySupplementaryError(message: string) {
    await expect(this.supplementaryFilesSection.getByText(message, { exact: true })).toBeVisible();
  }

  async uploadSupplementaryFiles(fileNames: readonly string[]) {
    await this.supplementaryFileInput().setInputFiles(fileNames.map(fileName => this.uploadPath(fileName)));
  }

  async verifySupplementaryFiles(fileNames: readonly string[]) {
    for (const fileName of fileNames) await this.verifySupplementaryFileDisplayed(fileName);
    await this.verifyNoDuplicateFilePopup();
  }

  async verifySupplementaryFilesNotForReviewField(heading: string) {
    await expect(this.supplementaryFilesNotForReviewSection.getByText(heading, { exact: true })).toBeVisible();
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
      exact: true
    });
    await deleteButton.click();
    await this.verifySupplementaryFileNotForReviewRemoved(fileName);
  }

  async verifyNoSupplementaryFileNotForReviewError() {
    await expect(this.supplementaryFilesNotForReviewSection.locator('svg[data-icon="triangle-exclamation"]')).toHaveCount(0);
  }

  async verifySupplementaryFileNotForReviewRemoved(fileName: string) {
    await expect(this.supplementaryFilesNotForReviewSection.getByText(fileName, { exact: true })).toHaveCount(0);
    await expect(this.supplementaryFilesNotForReviewSection.getByRole('button', {
      name: `${fileName} delete`,
      exact: true
    })).toHaveCount(0);
  }

  async verifySupplementaryFileNotForReviewError(message: string) {
    await expect(this.supplementaryFilesNotForReviewSection.getByText(message, { exact: true })).toBeVisible();
  }

  async uploadSupplementaryFilesNotForReview(fileNames: readonly string[]) {
    await this.supplementaryFileNotForReviewInput().setInputFiles(fileNames.map(fileName => this.uploadPath(fileName)));
  }

  async verifySupplementaryFilesNotForReview(fileNames: readonly string[]) {
    for (const fileName of fileNames) await this.verifySupplementaryFileNotForReviewDisplayed(fileName);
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
      exact: true
    });
    await deleteButton.click();
    await this.verifyCoverLetterRemoved(fileName);
  }

  async verifyNoCoverLetterError() {
    await expect(this.coverLetterSection.locator('svg[data-icon="triangle-exclamation"]')).toHaveCount(0);
  }

  async verifyCoverLetterRemoved(fileName: string) {
    await expect(this.coverLetterSection.getByText(fileName, { exact: true })).toHaveCount(0);
    await expect(this.coverLetterSection.getByRole('button', {
      name: `${fileName} delete`,
      exact: true
    })).toHaveCount(0);
  }

  async verifyCoverLetterError(message: string) {
    await expect(this.coverLetterSection.getByText(message, { exact: true })).toBeVisible();
  }

  async verifyCoverLetterDisplayed(fileName: string) {
    await expect(this.coverLetterSection.getByText(fileName, { exact: true })).toBeVisible();
    await expect(this.coverLetterSection.getByRole('button', {
      name: `${fileName} delete`,
      exact: true
    })).toBeVisible();
    await this.verifyNoDuplicateFilePopup();
  }

  private async verifyNoDuplicateFilePopup() {
    const duplicateDialog = this.page.getByRole('dialog').filter({ hasText: /duplicate\s+file/i });
    await expect(duplicateDialog).toHaveCount(0);
  }

  async verifyFiguresField() {
    await expect(this.figuresSection.getByText('Figures', { exact: true })).toBeVisible();
    await expect(this.figuresSection.getByRole('button', { name: 'Add Figures', exact: true })).toBeVisible();
  }

  async clickAddFigures() {
    const addFiguresButton = this.figuresSection.getByRole('button', { name: 'Add Figures', exact: true });
    await expect(addFiguresButton).toBeVisible();
    await addFiguresButton.click();
  }

  async verifyFigureColumn(name: string) {
    await expect(this.figureColumn(name)).toBeVisible();
  }

  async verifyFiguresTrashIcon() {
    await expect(this.figuresSection.getByRole('button', { name: 'right-delete-button', exact: true })).toBeVisible();
  }

  async verifyFiguresFieldsAligned() {
    const columnNames = ['Figure No.', 'Caption / Alt-Text', 'Composite', 'File'];
    const boxes = await Promise.all(columnNames.map(async name => {
      const box = await this.figureColumn(name).boundingBox();
      if (!box) throw new Error(`${name} column has no visible bounding box.`);
      return box;
    }));
    const rowTolerance = 5;
    for (let index = 1; index < boxes.length; index += 1) {
      expect(Math.abs(boxes[index].y - boxes[0].y)).toBeLessThanOrEqual(rowTolerance);
      expect(boxes[index].x).toBeGreaterThan(boxes[index - 1].x + boxes[index - 1].width - 1);
    }
  }

  async verifyFigureErrorBelowField(fieldName: 'Caption' | 'Alt-Text' | 'Select file', message: string) {
    const field = fieldName === 'Select file'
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
      await expect(row.getByRole('checkbox', {
        name: `Composite image toggle for figure ${figureNumber}`,
        exact: true
      })).toBeAttached();
      await expect(row.locator('input[type="file"][aria-label="File Upload"]')).toBeAttached();
      await expect(row.getByRole('button', {
        name: `Delete figure ${figureNumber}`,
        exact: true
      })).toBeVisible();
    }
  }

  async verifyFiguresAddDisabled() {
    await expect(this.figuresSection.getByRole('button', { name: 'Add', exact: true })).toBeDisabled();
  }

  async clickFigureDelete(figureNumber: number) {
    await this.figureRow(figureNumber).getByRole('button', {
      name: `Delete figure ${figureNumber}`,
      exact: true
    }).click();
  }

  async verifyFigureDeletePopup() {
    await expect(this.figureDeleteDialog()).toBeVisible();
    await expect(this.figureDeleteDialog().getByText('Delete Figures ?', { exact: true })).toBeVisible();
  }

  async verifyFigureDeleteWarning(count = 1) {
    await expect(this.figureDeleteDialog().getByText(
      `Do you confirm that you wish to delete ${count} ${count === 1 ? 'figure' : 'figures'}? This action cannot be undone.`,
      { exact: true }
    )).toBeVisible();
  }

  async verifyFigureDeleteActions() {
    await expect(this.figureDeleteDialog().getByRole('button', { name: 'Cancel', exact: true })).toBeVisible();
    await expect(this.figureDeleteDialog().getByRole('button', { name: 'Delete', exact: true })).toBeVisible();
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
    await this.figuresSection.getByRole('checkbox', { name: 'Select All', exact: true }).check({ force: true });
  }

  async deselectFigures(figureNumbers: number[]) {
    for (const figureNumber of figureNumbers) {
      const checkbox = this.figureSelectionCheckbox(figureNumber);
      await checkbox.locator('xpath=following-sibling::span[contains(@class, "chakra-checkbox__control")][1]').click();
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
    await this.figuresSection.getByRole('button', { name: 'right-delete-button', exact: true }).click();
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
    const toastRegion = this.page.getByRole('region', { name: 'Notifications-top-right', exact: true });
    await expect(toastRegion.getByText(`${count} figures deleted successfully.`, { exact: true })).toBeVisible();
  }

  async verifyNoFiguresSelected() {
    const figureCheckboxes = this.figuresSection.getByRole('checkbox', { name: /^Select figure \d+$/ });
    await expect(figureCheckboxes).toHaveCount(2);
    for (let index = 0; index < await figureCheckboxes.count(); index += 1) {
      await expect(figureCheckboxes.nth(index)).not.toBeChecked();
    }
  }

  async verifyNoFigureSelectedToast() {
    const toastRegion = this.page.getByRole('region', { name: 'Notifications-top-right', exact: true });
    await expect(toastRegion.getByText('No figure selected', { exact: true })).toBeVisible();
    await expect(toastRegion.getByRole('button', {
      name: 'close No figure selected toast',
      exact: true
    })).toBeVisible();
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
    if (!inputBox || !errorBox) throw new Error('Unable to determine Caption validation positions.');
    expect(errorBox.y).toBeGreaterThanOrEqual(inputBox.y + inputBox.height - 1);
  }

  async verifyFigureTextFieldAccepted(
    figureNumber: number,
    field: 'caption' | 'altText',
    expectedValue: string
  ) {
    await expect(this.figureTextField(figureNumber, field)).toHaveValue(expectedValue);
    const rejectedMessages = field === 'caption'
      ? ['Please add valid caption', 'Captions cannot start with “Figure” followed by a numeric identifier']
      : ['Please add valid Alt-Text'];
    for (const message of rejectedMessages) {
      await expect(this.figureRow(figureNumber).getByText(message, { exact: true })).toBeHidden();
    }
  }

  async uploadFigureFile(figureNumber: number, fileName: string) {
    const row = this.figureRow(figureNumber);
    await row.locator('input[type="file"][aria-label="File Upload"]').setInputFiles(
      this.uploadPath(fileName)
    );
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
      exact: true
    });
    await checkbox.locator('xpath=following-sibling::span[contains(@class, "chakra-checkbox__control")][1]').click();
    await expect(checkbox).toBeChecked();
  }

  async verifySubFigureControls(figureNumber: number, subPartIndex: number) {
    const row = this.subFigureRow(figureNumber, subPartIndex);
    const figureIndex = figureNumber - 1;
    await expect(row).toBeVisible();
    await expect(row.locator(`input[name="fileSet.Figures[${figureIndex}].subParts[${subPartIndex}].caption"]`)).toBeVisible();
    await expect(row.locator(`input[name="fileSet.Figures[${figureIndex}].subParts[${subPartIndex}].altText"]`)).toBeVisible();
    await expect(row.locator('input[type="file"][aria-label="File Upload"]')).toBeAttached();
    await expect(row.getByRole('button', { name: 'Delete the sub figure', exact: true })).toBeVisible();
  }

  async fillSubFigureTextField(
    figureNumber: number,
    subPartIndex: number,
    field: 'caption' | 'altText',
    value: string
  ) {
    const input = this.subFigureTextField(figureNumber, subPartIndex, field);
    await input.fill(value);
    await input.blur();
  }

  async verifySubFigureTextAccepted(
    figureNumber: number,
    subPartIndex: number,
    expectedCaption: string,
    expectedAltText: string
  ) {
    await expect(this.subFigureTextField(figureNumber, subPartIndex, 'caption')).toHaveValue(expectedCaption);
    await expect(this.subFigureTextField(figureNumber, subPartIndex, 'altText')).toHaveValue(expectedAltText);
    await expect(this.subFigureRow(figureNumber, subPartIndex).locator('svg[data-icon="triangle-exclamation"]')).toHaveCount(0);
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
    await expect.poll(async () => fileInput.evaluate((input: HTMLInputElement) => input.files?.[0]?.name), {
      timeout: 120000
    }).toBe(fileName);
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
    if (!inputBox || !errorBox) throw new Error('Unable to determine Number of Tables validation positions.');
    expect(errorBox.y).toBeGreaterThanOrEqual(inputBox.y + inputBox.height - 1);
  }

  async verifyNumberOfTablesAccepted(expectedValue: string) {
    const input = this.numberOfTablesInput();
    await expect(input).toHaveValue(expectedValue);
    await expect(input).not.toHaveAttribute('aria-invalid', 'true');
    await expect(this.numberOfTablesSection().locator('svg[data-icon="triangle-exclamation"]')).toHaveCount(0);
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
    if (!inputBox || !errorBox) throw new Error('Unable to determine Number of Words validation positions.');
    expect(errorBox.y).toBeGreaterThanOrEqual(inputBox.y + inputBox.height - 1);
  }

  async verifyNumberOfWordsAccepted(expectedValue: string) {
    const input = this.numberOfWordsInput();
    await expect(input).toHaveValue(expectedValue);
    await expect(input).not.toHaveAttribute('aria-invalid', 'true');
    await expect(this.numberOfWordsSection().locator('svg[data-icon="triangle-exclamation"]')).toHaveCount(0);
  }

  async verifyWorkflowStep(step: number) {
    try {
      await expect(this.page.getByText(`Step ${step} of 4`, { exact: true })).toBeVisible({ timeout: 15000 });
    } catch (error) {
      const visibleValidationMessages = await this.page
        .locator('div:has(> svg[data-icon="triangle-exclamation"]) p')
        .filter({ visible: true })
        .allTextContents();
      throw new Error(
        `${error instanceof Error ? error.message : String(error)}\n` +
        `Visible validation messages: ${visibleValidationMessages.join(' | ') || 'none'}`
      );
    }
  }

  async verifyAuthorInformationHeading() {
    await expect(
      this.page.getByText('Author Information', { exact: true }).filter({ visible: true }).first()
    ).toBeVisible();
  }

  async verifyAuthorInformationGuidance() {
    await expect(this.page.getByText(
      'Review and edit the extracted author information to ensure all required information is included.',
      { exact: true }
    )).toBeVisible();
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
      await expect(this.page.getByRole('columnheader').getByText(heading, { exact: true })).toBeVisible();
    }
    await expect(this.page.locator('th[data-cy="affiliation-header-cell"]')).toContainText('Affiliation');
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
    const button = this.page.getByRole('button', { name: new RegExp(`Delete Authors \\(${count}\\)`) });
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
    await expect(this.authorDeletionDialog().getByText(
      `Are you certain you want to delete ${count} authors? This action cannot be undone.`,
      { exact: true }
    )).toBeVisible();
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
    await expect(this.page.getByText(`${count} authors deleted successfully.`, { exact: true }))
      .toBeVisible({ timeout: 15000 });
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
    await expect(dialog.locator('input[name="firstName"]')).toHaveAttribute('placeholder', 'Enter first name');
    await expect(dialog.locator('#Middle\\ Name')).toContainText('Middle Name');
    await expect(dialog.locator('input[name="middleName"]')).toHaveAttribute('placeholder', 'Enter middle name');
    await expect(dialog.locator('#Last\\ Name')).toContainText('Last Name');
    await expect(dialog.locator('input[name="lastName"]')).toHaveAttribute('placeholder', 'Enter last name');
  }

  async verifyAuthorEmailAndOrcidFields() {
    const dialog = this.addAuthorDialog();
    await expect(dialog.locator('#Email')).toContainText('Email');
    await expect(dialog.locator('input[name="email"]')).toHaveAttribute(
      'placeholder',
      'e.g., fabius@molecularconnections.com'
    );
    await expect(dialog.locator('#ORCID\\ iD')).toContainText('ORCID iD');
    await expect(dialog.locator('input[name="orcid"]')).toHaveAttribute(
      'placeholder',
      "Enter the author's ORCID iD"
    );
  }

  async verifyAuthorAffiliationControls() {
    const dialog = this.addAuthorDialog();
    await expect(dialog.locator('#Affiliation')).toContainText('Affiliation');
    await expect(dialog.getByRole('button', { name: 'Add Affiliation', exact: true })).toBeVisible();
  }

  async verifyAuthorContributionControls() {
    const dialog = this.addAuthorDialog();
    await expect(dialog.locator('#CRediT\\ Contributions')).toContainText('CRediT Contributions');
    await expect(dialog.getByRole('button', { name: 'Add Contributions', exact: true })).toBeVisible();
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

  async verifyRequiredAuthorError(field: 'firstName' | 'lastName' | 'email' | 'affiliation', message: string) {
    const dialog = this.addAuthorDialog();
    const control = field === 'affiliation'
      ? dialog.getByRole('button', { name: 'Add Affiliation', exact: true })
      : dialog.locator(`input[name="${field}"]`);
    const error = dialog.getByText(message, { exact: true });
    await expect(control).toBeVisible();
    await expect(error).toBeVisible();
    await expect(error.locator('..').locator('svg[data-icon="triangle-exclamation"]')).toBeVisible();
    await expect.poll(async () => {
      const [controlBox, errorBox] = await Promise.all([control.boundingBox(), error.boundingBox()]);
      return controlBox && errorBox ? errorBox.y - (controlBox.y + controlBox.height) : -Infinity;
    }, { message: `${message} should be displayed below its Author control` }).toBeGreaterThanOrEqual(-1);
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
    const field = input.locator('xpath=ancestor::*[.//p[contains(normalize-space(.), "Email")] or .//*[@id="Email"]][1]');
    await expect(input).not.toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveCount(1);
    await expect(field.locator('svg[data-icon="triangle-exclamation"]')).toHaveCount(0);
    for (const message of ['Email is required', 'Please enter a valid email address', 'This email is already used by another author']) {
      await expect(this.addAuthorDialog().getByText(message, { exact: true })).toBeHidden();
    }
  }

  private async verifyAuthorControlMessage(control: Locator, message: Locator, icon: string) {
    await expect(message).toBeVisible({ timeout: 30000 });
    await expect(message.locator('..').locator(`svg[data-icon="${icon}"]`)).toBeVisible();
    await expect.poll(async () => {
      const [controlBox, messageBox] = await Promise.all([control.boundingBox(), message.boundingBox()]);
      return controlBox && messageBox ? messageBox.y - controlBox.y - controlBox.height : -Infinity;
    }).toBeGreaterThanOrEqual(-1);
  }

  async verifyAuthorOrcidResult(verified: boolean) {
    const dialog = this.addAuthorDialog();
    const invalid = dialog.getByText('Please enter a valid ORCID (0000-0001-2345-6789)', { exact: true });
    const success = dialog.getByText('ORCID successfully verified', { exact: true });
    await this.verifyAuthorControlMessage(
      dialog.locator('input[name="orcid"]'),
      verified ? success : invalid,
      verified ? 'circle-check' : 'triangle-exclamation'
    );
    await expect(verified ? invalid : success).toBeHidden();
  }

  async clickAddAuthorAffiliation() {
    await this.addAuthorDialog().getByRole('button', { name: 'Add Affiliation', exact: true }).click();
  }

  private affiliationDialog() {
    return this.page.getByRole('dialog').filter({
      has: this.page.locator('p').getByText('Add Affiliation', { exact: true })
    });
  }

  async verifyAffiliationDialog() {
    await expect(this.affiliationDialog()).toBeVisible();
    await expect(this.affiliationDialog().getByText(
      'Add your affiliation by searching the Ringgold database. If you cannot find it, select “Add Affiliation Manually” and enter the details.',
      { exact: true }
    )).toBeVisible();
  }

  async verifyAffiliationSearch() {
    const dialog = this.affiliationDialog();
    const input = dialog.locator('[data-cy="ringgold-search-input"]');
    await expect(input).toBeVisible();
    await expect(input).toHaveAttribute('placeholder', 'Search affiliations');
    await this.verifyAuthorControlMessage(input,
      dialog.getByText('Please type at least 3 characters to search', { exact: true }), 'triangle-exclamation');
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
    const option = this.affiliationDialog().getByRole('option', { name: `Select ${name}`, exact: true });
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
    await expect(this.addAuthorDialog().getByText(
      /102nd Intelligence Wing Massachusetts Air National Guard/
    ).first()).toBeVisible();
  }

  async clickAddAuthorContributions() {
    await this.addAuthorDialog().getByRole('button', { name: 'Add Contributions', exact: true }).click();
    await expect(this.contributionsDialog()).toBeVisible();
  }

  private contributionsDialog() {
    return this.page.getByRole('dialog').filter({
      has: this.page.locator('[data-cy="contribution-checkbox-Data curation"]')
    });
  }

  async setAuthorContribution(name: string, selected: boolean) {
    const label = this.contributionsDialog().locator(`label[data-cy="contribution-checkbox-${name}"]`);
    const checkbox = label.getByRole('checkbox');
    if (await checkbox.isChecked() !== selected) await label.click();
    await expect(checkbox).toBeChecked({ checked: selected });
  }

  async applyAuthorContributions() {
    await this.contributionsDialog().getByRole('button', { name: 'Apply', exact: true }).click();
    await expect(this.contributionsDialog()).toBeHidden();
  }

  async verifyHermioneCoAuthor() {
    await expect(this.addAuthorDialog()).toBeHidden({ timeout: 30000 });
    const row = this.page.getByRole('row').filter({
      has: this.page.locator('[data-cy="author-name"]').getByText('Hermione Granger', { exact: true })
    });
    await expect(row).toHaveCount(1);
    await expect(row).toBeVisible();
    await expect(row.getByText('user@test.mail.example.com', { exact: true })).toBeVisible();
    await expect(row.getByText('No ORCID provided', { exact: true })).toBeVisible();
    await expect(row.locator('[data-cy="author-affiliation"]')).toHaveText(
      '102nd Intelligence Wing Massachusetts Air National Guard, Otis, United States, 02542'
    );
    await expect(row.locator('svg[data-icon="shield-check"]')).toBeVisible();
    await expect(row.locator('[data-cy="contribution-badge"]')).toHaveText(['Data curation']);
    await expect(row.getByRole('checkbox', { name: 'Hermione', exact: true })).toBeEnabled();
    await expect(row.getByRole('checkbox', { name: 'Hermione', exact: true })).not.toBeChecked();
  }

  async verifyThirdAuthorWithCaseVariantEmail() {
    await expect(this.addAuthorDialog()).toBeHidden({ timeout: 30000 });
    const rows = this.page.getByRole('row').filter({ has: this.page.locator('[data-cy="author-name"]') });
    await expect(rows).toHaveCount(3);
    const thirdAuthor = rows.nth(2);
    await expect(thirdAuthor.locator('[data-cy="author-name"]')).toHaveText('Hermione Granger');
    await expect(thirdAuthor.getByText('user@test.mail.example.coM', { exact: true })).toBeVisible();
    await expect(thirdAuthor.locator('[data-cy="author-affiliation"]')).toContainText(
      '102nd Intelligence Wing Massachusetts Air National Guard'
    );
    await expect(thirdAuthor.locator('[data-cy="delete-author-button-2"]')).toBeVisible();
  }

  async verifyDuplicateEmailsBanner() {
    const banner = this.page.locator('[data-cy="validation-errors-banner"]').filter({
      has: this.page.getByText('Duplicate emails found', { exact: true })
    });
    await expect(banner).toBeVisible();
    await expect(banner.getByText('Each author must have a unique email.', { exact: true })).toBeVisible();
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
      has: this.page.getByText('Missing Author Information', { exact: true })
    });
    await expect(banner).toBeVisible();
    await expect(banner.getByText(
      'Some author entries have missing data (names, emails, affiliations, ORCID) and we have detected 2 authors with duplicated email. Although your edits were saved, you must fix these issues now. Check for duplicates and fill all required fields before proceeding.',
      { exact: true }
    )).toBeVisible();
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
    await expect(this.page.getByRole('row').filter({
      has: this.page.locator('[data-cy="author-name"]')
    })).toHaveCount(2);
    await expect(this.page.locator('[data-cy="delete-author-button-2"]')).toHaveCount(0);
  }

  async openManualAffiliation() {
    const button = this.affiliationDialog()
      .locator('[data-cy="ringgold-add-unverified-affiliation-button"]').filter({ visible: true });
    await expect(button).toBeVisible({ timeout: 30000 });
    await button.click();
  }

  private manualAffiliationInput(field: string) {
    const placeholders: Record<string, string> = {
      'Organization Name': 'e.g., Molecular Connections',
      City: 'e.g., London',
      'Postal Code': 'e.g., 10001'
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
      'triangle-exclamation'
    );
  }

  async openAffiliationCountryDropdown() {
    await this.affiliationDialog().getByRole('button', { name: 'Select country', exact: true }).click();
  }

  async verifyAffiliationCountryList() {
    await expect(this.affiliationDialog().getByRole('menu')).toBeVisible();
    await expect(this.affiliationDialog().getByRole('menuitem').first()).toBeVisible();
    await expect(this.affiliationDialog().getByPlaceholder('Search country', { exact: true })).toBeVisible();
  }

  async searchAffiliationCountries(country: string) {
    await this.affiliationDialog().getByPlaceholder('Search country', { exact: true }).fill(country);
  }

  async selectAffiliationCountry(country: string) {
    await this.affiliationDialog().getByRole('menuitem').filter({
      has: this.page.getByText(country, { exact: true })
    }).click();
  }

  async verifyAffiliationCountrySelected(country: string) {
    const selectedCountry = this.affiliationDialog().getByRole('button', {
      name: `Selected country ${country}`, exact: true
    });
    await expect(selectedCountry).toBeVisible();
    await expect(selectedCountry).toContainText(country);
    await expect(selectedCountry).toHaveAttribute('aria-expanded', 'false');
    await expect(this.affiliationDialog().getByRole('menu')).toBeHidden();
  }

  async verifyManualAffiliationAdded() {
    await expect(this.affiliationDialog()).toBeHidden();
    await expect(this.addAuthorDialog().getByText('Morressier, Berlin, Germany, 814133', { exact: true })).toBeVisible();
  }

  async verifyJohnSnowAdded() {
    await expect(this.addAuthorDialog()).toBeHidden({ timeout: 30000 });
    await this.verifyThirdManualAuthor('John Snow', 'John');
  }

  private async verifyThirdManualAuthor(fullName: string, firstName: string) {
    const rows = this.page.getByRole('row').filter({ has: this.page.locator('[data-cy="author-name"]') });
    await expect(rows).toHaveCount(3);
    const row = rows.nth(2);
    await expect(row.locator('[data-cy="author-name"]')).toHaveText(fullName);
    await expect(row.getByRole('cell', { name: '3', exact: true })).toBeVisible();
    await expect(row.getByText('kumar999anshu@gmail.com', { exact: true })).toBeVisible();
    await expect(row.locator('[data-cy="author-affiliation"]')).toHaveText('Morressier, Berlin, Germany, 814133');
    await expect(row.getByText('No ORCID provided', { exact: true })).toBeVisible();
    await expect(row.locator('[data-cy="no-contribution-data"]')).toHaveText('No data available');
    await expect(row.locator('[data-cy="contribution-badge"]')).toHaveCount(0);
    const checkbox = row.getByRole('checkbox', { name: firstName, exact: true });
    await expect(checkbox).toBeEnabled();
    await expect(checkbox).not.toBeChecked();
    await expect(row.locator('[aria-roledescription="sortable"]')).toBeVisible();
    await expect(row.locator('button').filter({ has: this.page.locator('svg[data-icon="pencil"]') })).toBeVisible();
    await expect(row.locator('[data-cy="delete-author-button-2"]')).toBeVisible();
  }

  async clickThirdAuthorEditIcon() {
    const row = this.page.getByRole('row').filter({
      has: this.page.locator('[data-cy="delete-author-button-2"]')
    });
    await expect(row.locator('[data-cy="author-name"]')).toHaveText('John Snow');
    await row.locator('button').filter({ has: this.page.locator('svg[data-icon="pencil"]') }).click();
  }

  private submissionManagement() {
    return this.page.locator('[data-cy="submission-management"]');
  }

  private managementRole(role: string) {
    return this.submissionManagement().getByText(role, { exact: true }).locator('..').locator('..');
  }

  async verifySubmissionManagement() {
    await expect(this.submissionManagement().locator('[data-cy="submission-management-heading"]'))
      .toHaveText('Submission Management');
    await expect(this.submissionManagement()).toBeVisible();
    await expect(this.submissionManagement().locator('[data-cy="submission-management-description"]'))
      .toHaveText('Allocate authors or representatives to specific roles for efficient submission management.');
  }

  async verifyInitialManagementRoles() {
    for (const role of ['Submitting Author', 'Corresponding Author']) {
      const card = this.managementRole(role);
      for (const text of [role, 'Anshu kumar', 'anshu.k@morressier.com',
        'Aaa Trans World Express Inc, United States', '0000-0002-0384-6285']) {
        await expect(card.getByText(text, { exact: true })).toBeVisible();
      }
      await expect(card.locator('a[href="https://orcid.org/0000-0002-0384-6285"]')
        .getByAltText('ORCID Logo')).toBeVisible();
      await expect(card.locator('svg[data-icon="shield-check"]')).toBeVisible();
      const edit = card.getByRole('button', { name: 'Edit', exact: true });
      await expect(edit).toBeVisible();
      if (role === 'Submitting Author') await expect(edit).toBeDisabled();
      else await expect(edit).toBeEnabled();
    }
  }

  async editCorrespondingAuthor() {
    await this.managementRole('Corresponding Author').getByRole('button', { name: 'Edit', exact: true }).click();
  }

  private correspondingAuthorConfirmation() {
    return this.page.getByRole('dialog').filter({
      has: this.page.getByText('Edit Corresponding Author?', { exact: true })
    });
  }

  async verifyCorrespondingAuthorConfirmation() {
    const dialog = this.correspondingAuthorConfirmation();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Edit Corresponding Author?', { exact: true })).toBeVisible();
    await expect(dialog.getByText(
      'This role manages important submission communications and commitments. Ensure consensus among all co-authors before making this change to avoid potential conflicts.',
      { exact: true }
    )).toBeVisible();
    for (const name of ['Cancel', 'Edit', 'Close']) {
      await expect(dialog.getByRole('button', { name, exact: true })).toBeVisible();
    }
    await expect(dialog.locator('svg[data-icon="triangle-exclamation"]')).toBeVisible();
  }

  async clickCorrespondingAuthorConfirmation(action: string) {
    if (!['Close', 'Cancel', 'Edit'].includes(action)) throw new Error(`Unknown confirmation action: ${action}`);
    await this.correspondingAuthorConfirmation().getByRole('button', { name: action, exact: true }).click();
    await this.verifyCorrespondingAuthorConfirmationClosed();
  }

  async verifyCorrespondingAuthorConfirmationClosed() {
    await expect(this.correspondingAuthorConfirmation()).toBeHidden();
  }

  async selectHarryCorrespondingAuthor() {
    const select = this.managementRole('Corresponding Author').getByRole('combobox');
    await expect(select).toBeVisible();
    await expect(select.locator('option[value="kumar999anshu@gmail.com"]')).toHaveText('Harry Potter');
    await select.selectOption({ label: 'Harry Potter' });
    await expect(select).toHaveValue('kumar999anshu@gmail.com');
  }

  async saveCorrespondingAuthor() {
    await this.managementRole('Corresponding Author').getByRole('button', { name: 'Save Changes', exact: true }).click();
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
    const row = this.page.getByRole('row').filter({
      has: this.page.locator('[data-cy="author-name"]').filter({ hasText: /^Harry James Potter$/ })
    }).filter({
      has: this.page.getByText('kumar999anshu@gmail.com', { exact: true })
    });
    await expect(row).toHaveCount(1);
    await expect(row.locator('[data-cy="author-name"]')).toHaveText('Harry James Potter');
    const edit = row.locator('button').filter({ has: this.page.locator('svg[data-icon="pencil"]') });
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
      firstName: 'Harry', middleName: 'James', lastName: 'Potter', email: 'kumar999anshu@gmail.com', orcid: ''
    })) {
      const input = dialog.locator(`input[name="${name}"]`);
      await expect(input).toBeVisible();
      await expect(input).toHaveValue(value);
      await expect(input).toBeDisabled();
      await expect(input).toHaveAttribute('aria-disabled', 'true');
    }
    await expect(dialog.getByText('Morressier, Berlin, Germany, 814133', { exact: true })).toBeVisible();
    await expect(dialog.locator('button').filter({
      has: this.page.locator('svg[data-icon="pencil"]')
    })).toBeDisabled();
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
    await expect(stepHeader.getByText(
      'Select the following preferences to tailor how your manuscript is processed and published.', { exact: true }
    )).toBeVisible();
  }

  async openSavedSubmissionPreferences(stateFile: string, timeout: number) {
    const step = this.page.getByText('Step 3 of 4', { exact: true });
    if (await step.isVisible().catch(() => false)) return;
    const state = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), stateFile), 'utf8')) as SubmissionState;
    if (!state.url) throw new Error(`Submission URL is missing from ${stateFile}.`);
    await this.page.goto(state.url, { waitUntil: 'domcontentloaded' });
    await expect(step).toBeVisible({ timeout });
  }

  async verifyRecommendedReviewersQuestion() {
    await expect(this.recommendedReviewersSection().getByText(
      'Would you like to recommend specific reviewers for this submission?', { exact: false }
    )).toBeVisible();
  }

  async verifyRecommendedReviewersGuidance() {
    await expect(this.recommendedReviewersSection().getByText(
      'If your expertise helps identify the best reviewers for your work, please specify which reviewers you recommend for peer review of your work.',
      { exact: true }
    )).toBeVisible();
  }

  async verifyRecommendedReviewersOptions() {
    for (const [value, text] of [['true', 'Yes'], ['false', 'No']]) {
      const label = this.page.locator(`label[for="preference.recommendedReviewers.exists-${value}"]`);
      await expect(label).toBeVisible();
      await expect(label.getByText(text, { exact: true })).toBeVisible();
      await expect(label.getByRole('radio', {
        name: `preference.recommendedReviewers.exists-${value}`, exact: true
      })).toBeVisible();
    }
  }

  private recommendedReviewerRadio(value: boolean) {
    return this.page.locator(`input[name="preference.recommendedReviewers.exists"][value="${value}"]`);
  }

  private recommendedReviewersSection() {
    // Find the nearest shared container for the question, guidance and choices.
    return this.recommendedReviewerRadio(false).locator(
      'xpath=ancestor::div[.//p[contains(normalize-space(.), "Would you like to recommend specific reviewers for this submission?")] and .//p[contains(normalize-space(.), "If your expertise helps identify the best reviewers")]][1]'
    );
  }

  private recommendedReviewerField(field: string, reviewerIndex = 0) {
    if (!['firstName', 'lastName', 'email', 'affiliation', 'reason'].includes(field)) {
      throw new Error(`Unknown recommended reviewer field: ${field}`);
    }
    return this.page.locator(`[name="preference.recommendedReviewers.value.${reviewerIndex}.${field}"]`);
  }

  async verifyReviewerChoiceUnselected() {
    await expect(this.recommendedReviewerRadio(true)).not.toBeChecked();
    await expect(this.recommendedReviewerRadio(false)).not.toBeChecked();
  }

  async verifyReviewerChoiceError() {
    const error = this.page.getByText(
      'Please indicate whether you would like to recommend specific reviewers', { exact: true }
    );
    await expect(error).toBeVisible();
    await expect(error.locator('..').locator('svg[data-icon="triangle-exclamation"]')).toBeVisible();
  }

  async selectRecommendedReviewerChoice(choice: string) {
    if (!['Yes', 'No'].includes(choice)) throw new Error(`Unknown reviewer choice: ${choice}`);
    await this.page.locator(`label[for="preference.recommendedReviewers.exists-${choice === 'Yes'}"]`).click();
    await expect(this.recommendedReviewerRadio(choice === 'Yes')).toBeChecked();
    await expect(this.recommendedReviewerRadio(choice !== 'Yes')).not.toBeChecked();
  }

  async verifyNoRecommendedReviewerFields() {
    await expect(this.recommendedReviewerRadio(false)).toBeChecked();
    await expect(this.page.locator('[name^="preference.recommendedReviewers.value."]').filter({ visible: true })).toHaveCount(0);
    await expect(this.page.getByText('Recommended Reviewers', { exact: true })).toBeHidden();
    await expect(this.page.getByText(
      'Please indicate whether you would like to recommend specific reviewers', { exact: true }
    )).toBeHidden();
    await expect(this.recommendedReviewersSection()).toBeVisible();
    await expect(this.recommendedReviewersSection().locator('svg[data-icon="triangle-exclamation"]')
      .filter({ visible: true })).toHaveCount(0);
    await expect(this.page.getByRole('button', { name: 'Delete Reviewer', exact: true })).toBeHidden();
    await expect(this.page.getByRole('button', { name: 'Add another Reviewer', exact: true })).toBeHidden();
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
      ['reason', 'Reason for Recommendation', '']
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
      ['affiliation', 'Affiliated Organisation', "Enter the reviewer's current affiliated organisation. Affiliation information is sourced from the Ringgold database."],
      ['reason', 'Reason for Recommendation', "Provide the reason behind this reviewer's recommendation."]
    ]) {
      await expect(this.recommendedReviewerField(field, reviewerIndex)
        .locator(`xpath=ancestor::div[.//*[@id="${label}"]][1]`)
        .getByText(guidance, { exact: true })).toBeVisible();
    }
    await expect(this.recommendedReviewerField('email', reviewerIndex)).toHaveAttribute('type', 'email');
    await expect(this.recommendedReviewerField('reason', reviewerIndex)).toHaveAttribute('rows', '3');
  }

  private reviewerDeleteButton(reviewerNumber: number) {
    return this.recommendedReviewerField('firstName', reviewerNumber - 1)
      .locator('xpath=ancestor::div[.//button[normalize-space(.)="Delete Reviewer"]][1]')
      .getByRole('button', { name: 'Delete Reviewer', exact: true });
  }

  async verifyRecommendedReviewerCount(count: number) {
    await expect(this.page.locator('input[name^="preference.recommendedReviewers.value."][name$=".firstName"]'))
      .toHaveCount(count);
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
    await expect(this.reviewerDeleteButton(reviewerNumber).locator('svg[data-icon="trash"]')).toBeVisible();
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
    for (const [name, icon] of [['Delete Reviewer', 'trash'], ['Add another Reviewer', 'plus']]) {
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
      reason: 'Reason for Recommendation'
    };
    const container = input.locator(`xpath=ancestor::div[.//*[@id="${labels[field]}"]][1]`);
    await this.verifyAuthorControlMessage(input, container.getByText(message, { exact: true }), 'triangle-exclamation');
  }

  private editAuthorDialog() {
    return this.page.getByRole('dialog').filter({
      has: this.page.getByText('Edit Author Information', { exact: true })
    });
  }

  async verifyEditAuthorPopupDetails() {
    const dialog = this.editAuthorDialog();
    await expect(dialog).toBeVisible();
    for (const [field, value] of Object.entries({
      firstName: 'John', middleName: '', lastName: 'Snow',
      email: 'kumar999anshu@gmail.com', orcid: ''
    })) {
      await expect(dialog.locator(`input[name="${field}"]`)).toHaveValue(value);
    }
    await expect(dialog.getByText('Morressier, Berlin, Germany, 814133', { exact: true })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Add Contributions', exact: true })).toBeVisible();
    await expect(dialog.locator('[data-cy="cancel-button"]')).toHaveText('Close');
    await expect(dialog.locator('[data-cy="apply-button"]')).toHaveText('Save Changes');
    await expect(dialog.getByRole('button', { name: 'Close', exact: true }).filter({
      has: this.page.locator('svg')
    })).toBeVisible();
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
    await expect(this.page.locator('[data-cy="author-name"]').getByText('John Snow', { exact: true })).toHaveCount(0);
  }

  async verifyAuthorChangesSavedToast() {
    await expect(this.page.getByText('Changes saved', { exact: true })).toBeVisible({ timeout: 15000 });
  }

  private addAuthorDialog() {
    return this.page.getByRole('dialog').filter({
      has: this.page.getByText('Add Author Information', { exact: true })
    });
  }

  private authorDeletionDialog() {
    return this.page.getByRole('dialog').filter({
      has: this.page.getByText('Delete Authors ?', { exact: true })
    });
  }

  private async waitForFigureUploadCompletion(row: Locator) {
    const completedUpload = row.getByRole('button', { name: 'downloader' });
    const progress = row.locator('[role="progressbar"], [aria-valuenow]').first();
    const completedPercent = row.getByText(/^100\s*%$/).first();
    const progressWasShown = await progress.or(completedPercent)
      .waitFor({ state: 'visible', timeout: 10000 })
      .then(() => true)
      .catch(() => false);

    if (progressWasShown) {
      await expect.poll(async () => {
        if (await completedUpload.isVisible().catch(() => false)) return true;
        if (await completedPercent.isVisible().catch(() => false)) return true;
        if (await progress.isVisible().catch(() => false)) {
          const value = Number(await progress.getAttribute('aria-valuenow'));
          return Number.isFinite(value) && value >= 100;
        }
        return true;
      }, { timeout: 90000 }).toBe(true);
    }

    await expect(completedUpload).toBeVisible({ timeout: 120000 });
    await expect(row.locator('svg[data-icon="triangle-exclamation"]')).toHaveCount(0);
  }

  private reportingGuidelineRadio(value: boolean) {
    return this.reportingGuidelinesSection.locator(`input[name="preference.standardReportingGuidelines"][value="${value}"]`);
  }

  private figureColumn(name: string) {
    switch (name) {
      case 'Figure No.':
        return this.figuresSection.locator('th').filter({ has: this.page.locator('[id="Figure No."]') });
      case 'Caption / Alt-Text':
        return this.figuresSection.locator('th').filter({
          has: this.page.locator('#Caption')
        }).filter({ has: this.page.locator('[id="Alt-Text"]') });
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
      has: this.page.getByText(`Figure ${figureNumber}`, { exact: true })
    });
  }

  private figureTextField(figureNumber: number, field: 'caption' | 'altText') {
    const figureIndex = figureNumber - 1;
    return this.figureRow(figureNumber).locator(`input[name="fileSet.Figures[${figureIndex}].${field}"]`);
  }

  private subFigureRow(figureNumber: number, subPartIndex: number) {
    const suffix = String.fromCharCode(97 + subPartIndex);
    return this.figuresSection.locator('tr').filter({
      has: this.page.getByText(`Figure ${figureNumber}${suffix}`, { exact: true })
    });
  }

  private subFigureTextField(
    figureNumber: number,
    subPartIndex: number,
    field: 'caption' | 'altText'
  ) {
    const figureIndex = figureNumber - 1;
    return this.subFigureRow(figureNumber, subPartIndex)
      .locator(`input[name="fileSet.Figures[${figureIndex}].subParts[${subPartIndex}].${field}"]`);
  }

  private numberOfTablesSection() {
    return this.page.locator('[id="Number of Tables"]').locator('..').locator('..');
  }

  private numberOfTablesInput() {
    return this.numberOfTablesSection().getByRole('spinbutton', { name: 'Number of Tables', exact: true });
  }

  private numberOfWordsSection() {
    return this.page.locator('[id="Number of Words"]').locator('..').locator('..');
  }

  private numberOfWordsInput() {
    return this.numberOfWordsSection().getByRole('spinbutton', { name: 'Number of Words', exact: true });
  }

  private figureDeleteDialog() {
    return this.page.getByRole('dialog').filter({ hasText: 'Delete Figures ?' });
  }

  private figureSelectionCheckbox(figureNumber: number) {
    return this.figureRow(figureNumber).getByRole('checkbox', {
      name: `Select figure ${figureNumber}`,
      exact: true
    });
  }

  private checklistFileInput() {
    return this.checklistUploadSection().locator('input[type="file"][multiple][aria-label="Upload file"]');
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
    return this.supplementaryFilesSection.locator('input[type="file"][aria-label="Upload Supplementary Files"]');
  }

  private supplementaryFileNotForReviewInput() {
    return this.supplementaryFilesNotForReviewSection.locator(
      'input[type="file"][multiple][aria-label="Upload Additonal Supplementary Files"]'
    );
  }

  private coverLetterFileInput() {
    return this.coverLetterSection.locator('input[type="file"][aria-label="Upload Cover Letter"]');
  }

  private async verifySupplementaryFileDisplayed(fileName: string) {
    await expect(this.supplementaryFilesSection.getByText(fileName, { exact: true })).toBeVisible();
    await expect(this.supplementaryFilesSection.getByRole('button', {
      name: `${fileName} delete`,
      exact: true
    })).toBeVisible();
  }

  private async verifySupplementaryFileNotForReviewDisplayed(fileName: string) {
    await expect(this.supplementaryFilesNotForReviewSection.getByText(fileName, { exact: true })).toBeVisible();
    await expect(this.supplementaryFilesNotForReviewSection.getByRole('button', {
      name: `${fileName} delete`,
      exact: true
    })).toBeVisible();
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
    return this.keywordChips().filter({ hasText: /^\s*$/ }).filter({
      has: this.page.locator('svg[data-icon="xmark"]')
    });
  }

  private validationMessage(message: string) {
    return this.page.getByText(message, { exact: true });
  }
}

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

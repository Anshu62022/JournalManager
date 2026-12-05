import { DataTable, Given, Then, When } from '@cucumber/cucumber';
import { envConfig } from '../../config/envConfig';
import { JournalManagerWorld } from '../support/world';
import { testData } from '../../utils/testData';
import { resolveEthicsApprovalTestData } from '../../utils/ethicsApprovalTestData';

for (const scenario of [
  57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80,
  81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103,
  104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117,
]) {
  Given(
    `the author continues with the workflow session from Scenario ${scenario}`,
    async function (this: JournalManagerWorld) {
      await this.submissionInformationPage.openSavedSubmissionPreferences(
        envConfig.submissionStateFile,
        envConfig.defaultTimeout,
      );
    },
  );
}
Then('the author should remain on the same page', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyStillOnEthicsApprovalStep();
});
Then(
  'the Ethical Approval required heading guidance and Yes and No options are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyEthicalApprovalField();
  },
);
Then('neither Ethical Approval option is selected', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyEthicalApprovalUnselected();
});
When(
  'the author selects {string} for Ethical Approval',
  async function (this: JournalManagerWorld, choice: string) {
    await this.submissionInformationPage.selectEthicalApproval(choice);
  },
);
Then(
  'the required Ethical Approval details field for {string} and textbox with its placeholder are displayed',
  async function (this: JournalManagerWorld, choice: string) {
    await this.submissionInformationPage.verifyEthicalApprovalDetailsField(choice);
  },
);
When(
  'the author enters {string} in the alternative approval panel textbox',
  async function (this: JournalManagerWorld, name: string) {
    await this.submissionInformationPage.fillAlternativeApprovalPanel(name);
  },
);
Then(
  'the Ethical Approval required error is no longer displayed below the textbox',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyEthicalApprovalDetailsErrorCleared();
  },
);
When('the author clears the Ethical Approval textbox', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.clearEthicalApprovalDetails();
});
Then(
  'the Ethical Approval required error is displayed below No',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyEthicalApprovalChoiceError();
  },
);
Then(
  'the Ethical Approval required error is displayed below the textbox',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyEthicalApprovalDetailsError();
  },
);
Then(
  'the Shared Dataset required heading guidance and Yes and No options are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifySharedDatasetField();
  },
);
Then('neither Shared Dataset option is selected', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifySharedDatasetUnselected();
});
Then(
  'the related publications field label and textbox are hidden',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyRelatedPublicationsHidden();
  },
);
When(
  'the author clicks Next to validate Shared Dataset',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.clickNextForSharedDataset();
  },
);
Then(
  'the author remains on the current Shared Dataset step',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifySharedDatasetStepUnchanged();
  },
);
Then(
  'the Shared Dataset choice error is displayed below No',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifySharedDatasetChoiceError();
  },
);
When(
  'the author selects {string} for Shared Dataset',
  async function (this: JournalManagerWorld, choice: string) {
    await this.submissionInformationPage.selectSharedDataset(choice);
  },
);
Then(
  'the required related publications field and textbox with its placeholder are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyRelatedPublicationsField();
  },
);
When(
  'the author clears the related publications textbox',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.clearRelatedPublications();
  },
);
When(
  'the author enters {string} in the related publications textbox',
  async function (this: JournalManagerWorld, value: string) {
    await this.submissionInformationPage.fillRelatedPublications(value);
  },
);
When(
  'the author enters related publications containing {string}',
  async function (this: JournalManagerWorld, description: string) {
    const inputs: Record<string, string> = {
      'five spaces': ' '.repeat(5),
      'three line breaks': '\n'.repeat(3),
    };
    if (!(description in inputs))
      throw new Error(`Unknown blank related publications input: ${description}`);
    await this.submissionInformationPage.fillRelatedPublications(inputs[description]);
  },
);
When(
  'the author validates these related publications in order, clearing the textbox between examples and retaining the final example:',
  async function (this: JournalManagerWorld, table: DataTable) {
    const examples = table.hashes();
    if (!examples.length) throw new Error('Provide at least one publication_details example.');
    for (const [index, row] of examples.entries()) {
      await this.submissionInformationPage.fillRelatedPublications(row.publication_details);
      await this.submissionInformationPage.clickNext();
      await this.submissionInformationPage.verifyNoSharedDatasetError();
      if (index < examples.length - 1)
        await this.submissionInformationPage.clearRelatedPublications();
    }
  },
);
Then(
  'the Shared Dataset error {string} is displayed below the related publications textbox',
  async function (this: JournalManagerWorld, message: string) {
    await this.submissionInformationPage.verifyRelatedPublicationsError(message);
  },
);
When(
  'the author selects {string} for Preprint',
  async function (this: JournalManagerWorld, choice: string) {
    await this.submissionInformationPage.selectPreprint(choice);
  },
);
Then(
  'the required Preprint link field and textbox with its placeholder are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyPreprintLinkField();
  },
);
Then('the Preprint link field and textbox are hidden', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyPreprintLinkHidden();
});
When('the author clears the Preprint link textbox', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.fillPreprintLink('');
});
When(
  'the author replaces the Preprint link with:',
  async function (this: JournalManagerWorld, value: string) {
    await this.submissionInformationPage.fillPreprintLink(value);
  },
);
When(
  'the author enters {string} in the Preprint link textbox',
  async function (this: JournalManagerWorld, value: string) {
    await this.submissionInformationPage.fillPreprintLink(value);
  },
);
When(
  'the author validates these Preprint links in order, clearing the textbox between links and retaining the final link:',
  async function (this: JournalManagerWorld, table: DataTable) {
    const links = table.hashes();
    for (const [index, row] of links.entries()) {
      await this.submissionInformationPage.fillPreprintLink(row.preprint_link);
      await this.submissionInformationPage.clickNext();
      await this.submissionInformationPage.verifyNoPreprintLinkError();
      if (index < links.length - 1) {
        await this.submissionInformationPage.fillPreprintLink('');
      }
    }
  },
);
Then(
  'the Preprint link error {string} is displayed below the textbox',
  async function (this: JournalManagerWorld, message: string) {
    await this.submissionInformationPage.verifyPreprintLinkError(message);
  },
);
Then(
  'the Preprint required heading guidance and Yes and No options are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyPreprintField();
  },
);
Then('neither Preprint option is selected', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyPreprintUnselected();
});
Then(
  'the Preprint required error is displayed below No',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyPreprintRequiredError();
  },
);
Then(
  'the AI Tools required heading guidance and Yes and No options are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyAiToolsField();
  },
);
When('the author selects No for AI Tools', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.selectAiToolsNo();
});
Then('AI Tools No is selected and Yes is deselected', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyAiToolsNo();
});
Then(
  'all AI Tools usage checkboxes guidance and specification textbox are hidden',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyAiToolsDetailsHidden();
  },
);
When(
  'the author selects these AI Tools usage checkboxes:',
  async function (this: JournalManagerWorld, table: DataTable) {
    await this.submissionInformationPage.setAiToolsCheckboxes(
      table.raw().map((row) => row[0]),
      true,
    );
  },
);
Then(
  'only these AI Tools usage checkboxes are selected:',
  async function (this: JournalManagerWorld, table: DataTable) {
    await this.submissionInformationPage.verifyAiToolsSelection(table.raw().map((row) => row[0]));
  },
);
When(
  'the author deselects all AI Tools usage checkboxes',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.clearAiToolsCheckboxes();
  },
);
Then('all AI Tools usage checkboxes are unselected', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyAiToolsSelection([]);
});
When(
  'the author enters the following AI Tools specification:',
  async function (this: JournalManagerWorld, text: string) {
    await this.submissionInformationPage.enterAiToolsSpecification(text);
  },
);
Then(
  'the AI Tools specification retains the entered text',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyEnteredAiToolsSpecification();
  },
);
Then('neither AI Tools option is selected', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyAiToolsUnselected();
});
When('the author selects Yes for AI Tools', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.selectAiToolsYes();
});
Then('AI Tools Yes is selected and No is deselected', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyAiToolsYes();
});
Then(
  'the AI Tools usage checkboxes are displayed:',
  async function (this: JournalManagerWorld, table: DataTable) {
    await this.submissionInformationPage.verifyAiToolsCheckboxes(table.raw().map((row) => row[0]));
  },
);
Then(
  'the required AI Tools specification guidance and textbox with its placeholder are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyAiToolsSpecification();
  },
);
Given(
  'no AI Tools usage checkbox is selected and the specification textbox is empty',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyAiToolsDetailsEmpty();
  },
);
Then('the AI Tools choice error is displayed below No', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyAiToolsError('choice');
});
Then(
  'the AI Tools usage error is displayed below Manuscript generation',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyAiToolsError('usage');
  },
);
Then(
  'the AI Tools specification error is displayed below its textbox',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyAiToolsError('specification');
  },
);
Given('the Conflict of Interest field is displayed', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyConflictOfInterestField();
});
Then('neither Conflict of Interest option is selected', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyConflictOfInterestUnselected();
});
When(
  'the author selects the Conflict of Interest {string} option',
  async function (this: JournalManagerWorld, choice: string) {
    await this.submissionInformationPage.selectConflictOfInterest(choice);
  },
);
Then(
  'the Conflict of Interest {string} option is selected and the other option is deselected',
  async function (this: JournalManagerWorld, choice: string) {
    await this.submissionInformationPage.verifyConflictOfInterestChoice(choice);
  },
);
Then(
  'the Conflict of Interest choice error is displayed below No',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyConflictOfInterestChoiceError();
  },
);
Then(
  'the If so please state field and textbox are hidden',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyConflictOfInterestDetailsHidden();
  },
);
Then(
  'the mandatory If so please state field has an enabled textbox with the expected placeholder',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyConflictOfInterestDetails();
  },
);
Given('the Conflict of Interest textbox is empty', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyConflictOfInterestEmpty();
});
Then(
  'Conflict of Interest is required is displayed below the details textbox',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyConflictOfInterestDetailsError();
  },
);
When(
  'the author enters the following Conflict of Interest statement:',
  async function (this: JournalManagerWorld, statement: string) {
    await this.submissionInformationPage.enterConflictOfInterest(statement);
  },
);
Then(
  'the long Conflict of Interest statement preserves the layout and page usability',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyConflictOfInterestUsability();
  },
);
When(
  'the author searches for {string} in funder {int}',
  async function (this: JournalManagerWorld, query: string, number: number) {
    await this.submissionInformationPage.searchFunder(number, query);
  },
);
When(
  'the author selects {string} from funder {int} results',
  async function (this: JournalManagerWorld, name: string, number: number) {
    await this.submissionInformationPage.selectFunderResult(number, name);
  },
);
Then(
  'funder {int} displays the selected name {string}',
  async function (this: JournalManagerWorld, number: number, name: string) {
    await this.submissionInformationPage.verifySelectedFunder(number, name);
  },
);
Then(
  'funder {int} displays the Grant or Award Numbers field and guidance',
  async function (this: JournalManagerWorld, number: number) {
    await this.submissionInformationPage.verifyGrantNumberField(number);
  },
);
When(
  'the author adds these grant numbers to funder {int} using Enter:',
  async function (this: JournalManagerWorld, number: number, table: DataTable) {
    await this.submissionInformationPage.addGrantNumbers(
      number,
      table.raw().map((row) => row[0]),
    );
  },
);
Then(
  'funder {int} displays these grant number chips:',
  async function (this: JournalManagerWorld, number: number, table: DataTable) {
    await this.submissionInformationPage.verifyGrantNumberChips(
      number,
      table.raw().map((row) => row[0]),
    );
  },
);
Then(
  '{int} funder sections are displayed',
  async function (this: JournalManagerWorld, count: number) {
    await this.submissionInformationPage.verifyFunderCount(count);
  },
);
Then(
  'funder {int} offers Add as unverified Funder after search completes',
  async function (this: JournalManagerWorld, number: number) {
    await this.submissionInformationPage.verifyUnverifiedFunderOption(number);
  },
);
When(
  'the author adds funder {int} as an unverified Funder',
  async function (this: JournalManagerWorld, number: number) {
    await this.submissionInformationPage.addUnverifiedFunder(number);
  },
);
When('the author deletes funder {int}', async function (this: JournalManagerWorld, number: number) {
  await this.submissionInformationPage.deleteFunder(number);
});
Then('no funding validation message is displayed', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyNoFundingValidation();
});
Then(
  'the Funding Information required heading guidance and options are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyFundingInformation();
  },
);
When(
  'the author selects the funding {string} option',
  async function (this: JournalManagerWorld, choice: string) {
    await this.submissionInformationPage.selectFundingOption(choice);
  },
);
Then(
  'No funding is selected without additional funding fields or errors',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyNoFundingFieldsOrErrors();
  },
);
Then(
  'the Funder List required Funder field guidance search and controls are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyFunderForm();
  },
);
Given('the first funder search textbox is empty', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyEmptyFunder();
});
When('the author clicks Add another funder', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.addAnotherFunder();
});
Then(
  'Funding Body is required is displayed below the first funder search textbox',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyFundingBodyRequiredError();
  },
);

for (const scenario of [54, 55, 56]) {
  Given(
    `the author continues with the workflow session from Scenario ${scenario}`,
    async function (this: JournalManagerWorld) {
      await this.submissionInformationPage.openSavedSubmissionPreferences(
        envConfig.submissionStateFile,
        envConfig.defaultTimeout,
      );
      if (scenario === 56) {
        await this.submissionInformationPage.verifyNoOpposedReviewerFields();
      } else {
        await this.submissionInformationPage.verifyOpposedReviewerHeading();
        await this.submissionInformationPage.verifyOpposedReviewerCount(1);
      }
    },
  );
}

When(
  'the author enters {string} in the opposed reviewer {string} textbox',
  async function (this: JournalManagerWorld, value: string, field: string) {
    await this.submissionInformationPage.enterOpposedReviewerField(field, value);
  },
);
Then(
  'the opposed reviewer author-match error is displayed below Professional Email',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyOpposedReviewerAuthorMatchError();
  },
);
Then(
  'all remaining opposed reviewer fields are cleared',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyOpposedReviewerFieldsCleared();
  },
);
When(
  'the author selects the opposed reviewers {string} option',
  async function (this: JournalManagerWorld, choice: string) {
    await this.submissionInformationPage.selectOpposedReviewerChoice(choice);
  },
);
Then(
  'No is selected without additional opposed reviewer fields or section errors',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyNoOpposedReviewerFields();
  },
);
Then(
  'Yes is selected and the Opposed Reviewers form is displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyOpposedReviewerForm();
  },
);
When(
  'the author clears the opposed reviewer Professional Email textbox',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.enterOpposedReviewerField('email', '');
  },
);
When(
  'the author searches for and selects {string} in the opposed reviewer Affiliated Organisation field',
  async function (this: JournalManagerWorld, name: string) {
    await this.submissionInformationPage.selectOpposedReviewerOrganisation(name);
  },
);
Then(
  'no opposed reviewer validation message is displayed below the Reason For Opposition textbox',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyOpposedReviewerReasonAccepted();
  },
);

for (const [scenario, count] of [
  [50, 4],
  [51, 5],
  [52, 5],
  [53, 5],
]) {
  Given(
    `the author continues with the workflow session from Scenario ${scenario}`,
    async function (this: JournalManagerWorld) {
      await this.submissionInformationPage.openSavedSubmissionPreferences(
        envConfig.submissionStateFile,
        envConfig.defaultTimeout,
      );
      await this.submissionInformationPage.verifyOpposedReviewerHeading();
      await this.submissionInformationPage.verifyOpposedReviewerCount(count);
    },
  );
}

Then(
  'Add another Reviewer for opposed reviewers is disabled',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyAddOpposedReviewerAvailability(false);
  },
);
Then(
  'Add another Reviewer for opposed reviewers is enabled',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyAddOpposedReviewerAvailability(true);
  },
);
When(
  'the author deletes opposed reviewer {int}',
  async function (this: JournalManagerWorld, number: number) {
    await this.submissionInformationPage.deleteOpposedReviewer(number);
  },
);
Then(
  'opposed reviewer {int} is removed and the preceding sections remain',
  async function (this: JournalManagerWorld, number: number) {
    await this.submissionInformationPage.verifyLastOpposedReviewerRemoved(number);
  },
);

Given(
  'the author continues with the workflow session from Scenario 45',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmissionPreferences(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
    await this.submissionInformationPage.verifyOpposedReviewerHeading();
    await this.submissionInformationPage.verifyOpposedReviewerCount(2);
  },
);
Given(
  'opposed reviewer {int} required textboxes are empty',
  async function (this: JournalManagerWorld, number: number) {
    await this.submissionInformationPage.verifyOpposedReviewerRequiredFieldsEmpty(number - 1);
  },
);
Then(
  'opposed reviewer {int} {string} error {string} is displayed below its textbox',
  async function (this: JournalManagerWorld, number: number, field: string, message: string) {
    await this.continueOnFailure(`Opposed reviewer ${number} ${field}: ${message}`, () =>
      this.submissionInformationPage.verifyOpposedReviewerError(field, message, number - 1),
    );
  },
);

Given(
  'the author continues with the workflow session from Scenario 44',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmissionPreferences(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
    await this.submissionInformationPage.verifyOpposedReviewerHeading();
    await this.submissionInformationPage.verifyOpposedReviewerCount(1);
  },
);
When(
  'the author clicks Add another Reviewer for opposed reviewers',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.addAnotherOpposedReviewer();
  },
);
When('the author clicks Add another Opposed Reviewer', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.addAnotherOpposedReviewer();
});
Then(
  'opposed reviewer {int} displays all fields and its Delete Reviewer control',
  async function (this: JournalManagerWorld, number: number) {
    await this.submissionInformationPage.verifyOpposedReviewerFieldsAndDeleteControl(number - 1);
  },
);
When(
  'the author enters {string} in opposed reviewer {int} {string} textbox',
  async function (this: JournalManagerWorld, value: string, number: number, field: string) {
    await this.submissionInformationPage.enterOpposedReviewerField(field, value, number - 1);
  },
);
When(
  'the author searches for {string} and adds a manual affiliation for opposed reviewer {int}',
  async function (this: JournalManagerWorld, affiliation: string, number: number) {
    await this.submissionInformationPage.searchAndAddManualOpposedReviewerAffiliation(
      affiliation,
      number - 1,
    );
  },
);
Then(
  'opposed reviewer {int} Affiliated Country dropdown is displayed and enabled',
  async function (this: JournalManagerWorld, number: number) {
    await this.submissionInformationPage.verifyOpposedReviewerCountryField(number - 1);
  },
);
When(
  'the author selects {string} from opposed reviewer {int} country list',
  async function (this: JournalManagerWorld, country: string, number: number) {
    await this.submissionInformationPage.selectOpposedReviewerCountryFromList(country, number - 1);
  },
);
Then(
  '{int} opposed reviewer sections are displayed',
  async function (this: JournalManagerWorld, count: number) {
    await this.submissionInformationPage.verifyOpposedReviewerCount(count);
  },
);
Then(
  'opposed reviewer {int} required fields and placeholders are displayed',
  async function (this: JournalManagerWorld, number: number) {
    await this.submissionInformationPage.verifyOpposedReviewerFields(number - 1);
  },
);
Then(
  'opposed reviewer {int} email and affiliation guidance are displayed',
  async function (this: JournalManagerWorld, number: number) {
    await this.submissionInformationPage.verifyOpposedReviewerFieldGuidance(number - 1);
  },
);
Then(
  'opposed reviewer {int} reason label guidance and textbox are displayed',
  async function (this: JournalManagerWorld, number: number) {
    await this.submissionInformationPage.verifyOpposedReviewerReason(number - 1);
  },
);
Then(
  'opposed reviewer {int} textboxes are empty and its Delete Reviewer control is displayed',
  async function (this: JournalManagerWorld, number: number) {
    await this.submissionInformationPage.verifyNewOpposedReviewer(number - 1);
  },
);

Given(
  'the author continues with the workflow session from Scenario 43',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmissionPreferences(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
    await this.submissionInformationPage.verifyOpposedReviewerHeading();
  },
);
Given(
  'the required opposed reviewer textboxes are empty',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyOpposedReviewerRequiredFieldsEmpty();
  },
);
Then(
  'the opposed reviewer {string} error {string} is displayed below its textbox',
  async function (this: JournalManagerWorld, field: string, message: string) {
    await this.continueOnFailure(`Opposed reviewer ${field}: ${message}`, () =>
      this.submissionInformationPage.verifyOpposedReviewerError(field, message),
    );
  },
);

Given(
  'the author continues with the workflow session from Scenario 42',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmissionPreferences(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
    await this.submissionInformationPage.verifySubmissionPreferences();
  },
);
When('the author selects Yes for opposed reviewers', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.selectYesOpposedReviewers();
});
Then('the Opposed Reviewers heading is displayed', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyOpposedReviewerHeading();
});
Then(
  'the opposed reviewer required fields and placeholders are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyOpposedReviewerFields();
  },
);
Then(
  'the opposed reviewer email and affiliation guidance are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyOpposedReviewerFieldGuidance();
  },
);
Then(
  'the opposed reviewer reason label guidance and textbox are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyOpposedReviewerReason();
  },
);
Then(
  'the opposed reviewer Delete Reviewer and Add another Reviewer controls are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyOpposedReviewerActions();
  },
);

Given(
  'the author continues with the workflow session from Scenario 41',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmissionPreferences(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
    await this.submissionInformationPage.verifySubmissionPreferences();
  },
);
Then(
  'the opposed reviewers question and required asterisk are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyOpposedReviewersQuestion();
  },
);
Then('the opposed reviewers guidance is displayed', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyOpposedReviewersGuidance();
});
Then(
  'the opposed reviewers Yes and No options are displayed and unselected',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyOpposedReviewersOptions();
  },
);
Then(
  'the opposed reviewer choice required error is displayed below the No option',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyOpposedReviewerChoiceError();
  },
);

Given(
  'the author continues with the workflow session from Scenario 34',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmissionPreferences(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
    await this.submissionInformationPage.verifySubmissionPreferences();
  },
);
Then(
  'the recommended reviewer choice required error is displayed below its question',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyReviewerChoiceError();
  },
);

Given(
  'the author continues with the workflow session from Scenario 40',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmissionPreferences(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
    await this.submissionInformationPage.verifyRecommendedReviewerForm();
    await this.submissionInformationPage.verifyRecommendedReviewerCount(1);
  },
);
When(
  'the author enters {string} in recommended reviewer {int} {string} textbox',
  async function (this: JournalManagerWorld, value: string, number: number, field: string) {
    await this.submissionInformationPage.enterRecommendedReviewerField(field, value, number - 1);
  },
);
When(
  'the author searches for {string} and adds a manual affiliation for recommended reviewer {int}',
  async function (this: JournalManagerWorld, affiliation: string, number: number) {
    await this.submissionInformationPage.searchAndAddManualReviewerAffiliation(
      affiliation,
      number - 1,
    );
  },
);
Then(
  'recommended reviewer {int} Affiliated Country dropdown is displayed and enabled',
  async function (this: JournalManagerWorld, number: number) {
    await this.submissionInformationPage.verifyReviewerCountryField(number - 1);
  },
);
When(
  'the author selects {string} from recommended reviewer {int} country list',
  async function (this: JournalManagerWorld, country: string, number: number) {
    await this.submissionInformationPage.selectReviewerCountryFromList(country, number - 1);
  },
);

Given(
  'the author continues with the workflow session from Scenario 39',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmissionPreferences(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
Then(
  'the recommended reviewer author-match error is displayed below Professional Email',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyRecommendedReviewerAuthorMatchError();
  },
);
When(
  'the author clears the recommended reviewer Professional Email textbox',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.enterRecommendedReviewerField('email', '');
  },
);
When(
  'the author searches for and selects Google Beijing Institute for the recommended reviewer',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.selectRecommendedReviewerOrganisation();
  },
);
Then(
  'no recommended reviewer validation message is displayed below the Reason textbox',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyRecommendedReviewerReasonAccepted();
  },
);

Given(
  'the author continues with the workflow session from Scenario 38',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmissionPreferences(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
Given(
  'the author continues with the workflow session from Scenario 37',
  async function (this: JournalManagerWorld) {
    const standalone = this.page.url() === 'about:blank';
    await this.submissionInformationPage.openSavedSubmissionPreferences(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
    if (standalone) {
      await this.submissionInformationPage.selectRecommendedReviewerChoice('Yes');
    }
    await this.submissionInformationPage.verifyRecommendedReviewerForm();
    await this.submissionInformationPage.verifyRecommendedReviewerCount(1);
  },
);
When(
  'the author enters {string} in the recommended reviewer {string} textbox',
  async function (this: JournalManagerWorld, value: string, field: string) {
    await this.submissionInformationPage.enterRecommendedReviewerField(field, value);
  },
);
When(
  'the author searches for and selects the conflicting reviewer organisation {string}',
  async function (this: JournalManagerWorld, name: string) {
    await this.submissionInformationPage.selectReviewerConflictAffiliation(name);
  },
);
When(
  'the author reopens the reviewer affiliation results and clicks Add Affiliation Manually',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.useManualReviewerAffiliation();
  },
);
Then(
  'the reviewer Affiliated Country dropdown is displayed and enabled',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyReviewerCountryField();
  },
);
When(
  'the author searches reviewer countries for {string} and selects {string}',
  async function (this: JournalManagerWorld, search: string, country: string) {
    await this.submissionInformationPage.selectReviewerCountry(search, country);
  },
);
Then(
  'the reviewer similar-affiliation warning is displayed within two seconds of country selection',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyReviewerAffiliationWarning();
  },
);
Then(
  'all remaining recommended reviewer fields are cleared',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyReviewerFieldsCleared();
  },
);

Given(
  'the author continues with the workflow session from Scenario 36',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyRecommendedReviewerForm();
  },
);
When('the author clicks Add another Reviewer', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.addAnotherRecommendedReviewer();
});
Then(
  '{int} recommended reviewer sections are displayed',
  async function (this: JournalManagerWorld, count: number) {
    await this.submissionInformationPage.verifyRecommendedReviewerCount(count);
  },
);
Then(
  'recommended reviewer {int} displays all fields and its Delete Reviewer control',
  async function (this: JournalManagerWorld, number: number) {
    await this.submissionInformationPage.verifyRecommendedReviewerSection(number);
  },
);
Then('Add another Reviewer is disabled', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyAddReviewerAvailability(false);
});
Then('Add another Reviewer is enabled', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyAddReviewerAvailability(true);
});
When(
  'the author deletes recommended reviewer {int}',
  async function (this: JournalManagerWorld, number: number) {
    await this.submissionInformationPage.deleteRecommendedReviewer(number);
  },
);
Then(
  'recommended reviewer {int} is removed and the preceding sections remain',
  async function (this: JournalManagerWorld, number: number) {
    await this.submissionInformationPage.verifyLastRecommendedReviewerRemoved(number);
  },
);

Given(
  'the author continues with the workflow session from Scenario 35',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifySubmissionPreferences();
  },
);
Given(
  'neither recommended reviewer option is selected',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyReviewerChoiceUnselected();
  },
);
Then(
  'the recommended reviewer choice required error is displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyReviewerChoiceError();
  },
);
Then(
  'No is selected without additional reviewer fields or section errors',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyNoRecommendedReviewerFields();
  },
);
Then(
  'Yes is selected and the Recommended Reviewers form is displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyRecommendedReviewerForm();
  },
);
Then(
  'the recommended reviewer fields labels placeholders and guidance are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyRecommendedReviewerFields();
  },
);
Then(
  'the Delete Reviewer and Add another Reviewer controls are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyRecommendedReviewerActions();
  },
);
When(
  'the author selects the recommended reviewers {string} option',
  async function (this: JournalManagerWorld, choice: string) {
    await this.submissionInformationPage.selectRecommendedReviewerChoice(choice);
  },
);
Then(
  'the recommended reviewer {string} error {string} is displayed below its textbox',
  async function (this: JournalManagerWorld, field: string, message: string) {
    await this.continueOnFailure(message, () =>
      this.submissionInformationPage.verifyRecommendedReviewerError(field, message),
    );
  },
);

Given(
  'the author continues with the workflow session from Scenario 33',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmissionPreferences(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
    await this.submissionInformationPage.verifySubmissionPreferences();
  },
);
Then('the recommended reviewers question is displayed', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyRecommendedReviewersQuestion();
});
Then('the recommended reviewers guidance is displayed', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyRecommendedReviewersGuidance();
});
Then(
  'the recommended reviewers Yes and No options are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyRecommendedReviewersOptions();
  },
);

Given(
  'the author continues with the workflow session from Scenario 32',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyAuthorInformationHeading();
  },
);
Then(
  'the Submission Management heading and description are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifySubmissionManagement();
  },
);
Then(
  'both management roles display Anshu kumar with the expected details and Edit states',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyInitialManagementRoles();
  },
);
When(
  'the author clicks Edit for the Corresponding Author',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.editCorrespondingAuthor();
  },
);
Then(
  'the Edit Corresponding Author confirmation contents are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyCorrespondingAuthorConfirmation();
  },
);
Then('the Corresponding Author confirmation is closed', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyCorrespondingAuthorConfirmationClosed();
});
When(
  'the author selects Harry Potter as the Corresponding Author',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.selectHarryCorrespondingAuthor();
  },
);
When(
  'the author saves the Corresponding Author selection',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.saveCorrespondingAuthor();
  },
);
Then(
  'Harry James Potter is displayed as the Corresponding Author',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyHarryCorrespondingAuthor();
  },
);
When(
  'the author clicks the third Author edit icon for Harry James Potter',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.editHarryThirdAuthor();
  },
);
Then(
  'the Corresponding Author popup displays locked author details',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyLockedCorrespondingAuthor();
  },
);
When(
  'the author closes the Edit Author popup using its Close button',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.closeEditAuthorPopup();
  },
);
Then('the Edit Author popup is closed', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyEditAuthorPopupClosed();
});
When(
  'the author closes the Edit Author Information page',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.closeEditAuthorsPage();
  },
);
Then(
  'Step 3 Submission Preferences and its guidance are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifySubmissionPreferences();
  },
);
When(
  'the author clicks {string} in the Corresponding Author confirmation',
  async function (this: JournalManagerWorld, action: string) {
    await this.submissionInformationPage.clickCorrespondingAuthorConfirmation(action);
  },
);

Given(
  'the author continues with the workflow session from Scenario 31',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyJohnSnowAdded();
  },
);
When('the author clicks the third Author edit icon', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.clickThirdAuthorEditIcon();
});
Then(
  "the Edit Author Information popup displays John Snow's saved details",
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyEditAuthorPopupDetails();
  },
);
When(
  'the author clicks Save Changes in the Edit Author popup',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.saveEditedAuthorPopup();
  },
);
Then(
  'Harry James Potter is displayed as Author 3 with the existing details',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyHarryJamesPotterUpdated();
  },
);
Then('the Changes saved toast is displayed', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyAuthorChangesSavedToast();
});
When(
  'the author replaces the edited Author {string} with {string}',
  async function (this: JournalManagerWorld, field: string, value: string) {
    await this.submissionInformationPage.replaceEditedAuthorName(field, value);
  },
);

Then(
  'the manual affiliation Organization Name and City textboxes are empty',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyManualRequiredFieldsEmpty();
  },
);
When(
  'the author clicks Add Affiliation with the required manual fields empty',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.submitEmptyManualAffiliation();
  },
);
Then(
  'the manual affiliation {string} error {string} is displayed below the textbox',
  async function (this: JournalManagerWorld, field: string, message: string) {
    await this.submissionInformationPage.verifyManualAffiliationError(field, message);
  },
);

Given(
  'the author continues with the workflow session from Scenario 30',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyReadyAfterThirdAuthorDeletion();
  },
);
When(
  'the author clicks Add Affiliation Manually after the search results load',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openManualAffiliation();
  },
);
Then(
  'the manual affiliation fields placeholders and controls are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyManualAffiliationControls();
  },
);
When(
  'the author opens the affiliation country dropdown',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openAffiliationCountryDropdown();
  },
);
Then('the affiliation country list is displayed', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyAffiliationCountryList();
});
Then(
  'the Morressier manual affiliation is displayed in the Add Author popup',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyManualAffiliationAdded();
  },
);
Then(
  'John Snow is added as Author 3 with the manual affiliation',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyJohnSnowAdded();
  },
);
When(
  'the author enters {string} in the manual affiliation {string} textbox',
  async function (this: JournalManagerWorld, value: string, field: string) {
    await this.submissionInformationPage.enterManualAffiliationField(field, value);
  },
);
When(
  'the author searches the affiliation countries for {string}',
  async function (this: JournalManagerWorld, country: string) {
    await this.submissionInformationPage.searchAffiliationCountries(country);
  },
);
When(
  'the author selects the affiliation country {string}',
  async function (this: JournalManagerWorld, country: string) {
    await this.submissionInformationPage.selectAffiliationCountry(country);
  },
);
Then(
  'the affiliation country {string} is selected',
  async function (this: JournalManagerWorld, country: string) {
    await this.submissionInformationPage.verifyAffiliationCountrySelected(country);
  },
);

Given(
  'the author continues with the workflow session from Scenario 28',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyHermioneCoAuthor();
  },
);
Then(
  'the third Author row contains Hermione Granger with the case-variant email',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyThirdAuthorWithCaseVariantEmail();
  },
);
Then('the Duplicate emails found banner is displayed', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyDuplicateEmailsBanner();
});
When(
  'the author clicks Save Changes on the Edit Author Information page',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.saveEditAuthorInformation();
  },
);
Then(
  'the Missing Author Information banner reports 2 duplicated-email authors',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyMissingAuthorInformationBanner();
  },
);
Then(
  'the author remains on Author Information with duplicate emails blocking progression',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyDuplicateEmailsBlockProgression();
  },
);
Given(
  'the author continues with the workflow session from Scenario 29',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyDuplicateEmailsBlockProgression();
  },
);
When('the author clicks the third Author trash icon', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.clickThirdAuthorTrashIcon();
});

Given(
  /^the author continues with the workflow session from Scenario (24|25|26|27)$/,
  async function (this: JournalManagerWorld, _scenario: string) {
    await this.submissionInformationPage.verifyAddAuthorInformationPopup();
  },
);
When(
  'the author enters {string} in the Author {string} textbox',
  async function (this: JournalManagerWorld, value: string, field: string) {
    await this.submissionInformationPage.enterAuthorField(field, value);
  },
);
Then(
  'the Author email error {string} is displayed below the textbox',
  async function (this: JournalManagerWorld, message: string) {
    await this.submissionInformationPage.verifyRequiredAuthorError('email', message);
  },
);
Then('no Author email validation error is displayed', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyAuthorEmailAccepted();
});
Then(
  'the invalid Author ORCID error is displayed below the textbox',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyAuthorOrcidResult(false);
  },
);
Then(
  'the Author ORCID verification success is displayed below the textbox',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyAuthorOrcidResult(true);
  },
);
When(
  'the author clicks Add Affiliation in the Add Author popup',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.clickAddAuthorAffiliation();
  },
);
Then(
  'the Add Affiliation popup and guidance are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyAffiliationDialog();
  },
);
Then(
  'the affiliation search textbox and minimum-length error are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyAffiliationSearch();
  },
);
Then(
  'the affiliation Cancel and X controls are displayed and Add Affiliation is disabled',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyAffiliationActions();
  },
);
Then(
  'the Add Affiliation confirmation button is enabled',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyAffiliationConfirmationEnabled();
  },
);
When(
  'the author confirms the selected Author affiliation',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.confirmAuthorAffiliation();
  },
);
Then(
  'the selected affiliation is displayed in the Add Author popup',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifySelectedAuthorAffiliation();
  },
);
When(
  'the author clicks Add Contributions in the Add Author popup',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.clickAddAuthorContributions();
  },
);
When('the author applies the Author contributions', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.applyAuthorContributions();
});
Then(
  'Hermione Granger is added with the expected email affiliation and contributions',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyHermioneCoAuthor();
  },
);

When(
  'the author searches affiliations for {string}',
  async function (this: JournalManagerWorld, query: string) {
    await this.submissionInformationPage.searchAuthorAffiliation(query);
  },
);
When(
  'the author selects the Ringgold organization {string}',
  async function (this: JournalManagerWorld, name: string) {
    await this.submissionInformationPage.selectAuthorAffiliation(name);
  },
);
When(
  'the author selects the Author contribution {string}',
  async function (this: JournalManagerWorld, name: string) {
    await this.submissionInformationPage.setAuthorContribution(name, true);
  },
);
When(
  'the author unselects the Author contribution {string}',
  async function (this: JournalManagerWorld, name: string) {
    await this.submissionInformationPage.setAuthorContribution(name, false);
  },
);

Given(
  'the author opens the Journal Manager application',
  async function (this: JournalManagerWorld) {
    await this.loginPage.openApplication();
  },
);
Then('the Journal Manager header logo is displayed', async function (this: JournalManagerWorld) {
  await this.loginPage.verifyHeaderLogo();
});
Then(
  'the Journal Manager title and tagline are displayed',
  async function (this: JournalManagerWorld) {
    await this.loginPage.verifyTitleAndTagline();
  },
);
Then('the Sign In and Sign Up controls are displayed', async function (this: JournalManagerWorld) {
  await this.loginPage.verifyAuthenticationControls();
});
Then('the Journal Manager footer logo is displayed', async function (this: JournalManagerWorld) {
  await this.loginPage.verifyFooterLogo();
});
Then('the footer navigation links are displayed', async function (this: JournalManagerWorld) {
  await this.loginPage.verifyFooterLinks();
});
Given(
  'the author opens the Journal Manager application for login',
  async function (this: JournalManagerWorld) {
    await this.loginPage.openApplication();
  },
);
When(
  'the author clicks the Sign In control on the landing page',
  async function (this: JournalManagerWorld) {
    await this.loginPage.clickLandingPageSignIn();
  },
);
When(
  'the author enters the configured username and password',
  async function (this: JournalManagerWorld) {
    await this.loginPage.enterCredentials(envConfig.userEmail, envConfig.userPassword);
  },
);
When('the author submits the sign-in form', async function (this: JournalManagerWorld) {
  await this.loginPage.submitLogin();
});
Then('the author is logged in to Journal Manager', async function (this: JournalManagerWorld) {
  await this.loginPage.verifyLoginSuccessful();
});
Then('the Home tab is selected by default', async function (this: JournalManagerWorld) {
  await this.loginPage.verifyHomeTabSelected();
});

Given(
  'the author continues with the authenticated session from Scenario 2',
  async function (this: JournalManagerWorld) {
    await this.submissionPage.openHome();
  },
);
When('the author clicks the Journal Index tab', async function (this: JournalManagerWorld) {
  await this.submissionPage.openJournalIndex();
});
When('the author selects the configured journal', async function (this: JournalManagerWorld) {
  await this.submissionPage.selectJournal(envConfig.journalName);
});
Then('the Start Your Submission page is displayed', async function (this: JournalManagerWorld) {
  await this.submissionPage.verifyStartSubmissionPage();
});
When(
  'the author selects the configured manuscript type',
  async function (this: JournalManagerWorld) {
    await this.submissionPage.selectArticleType(envConfig.articleType);
  },
);
Then('the configured article type is selected', async function (this: JournalManagerWorld) {
  await this.submissionPage.verifyArticleType(envConfig.articleType);
});
When(
  'the author selects the configured article language',
  async function (this: JournalManagerWorld) {
    await this.submissionPage.selectArticleLanguage(envConfig.articleLanguage);
  },
);
Then('the configured article language is selected', async function (this: JournalManagerWorld) {
  await this.submissionPage.verifyArticleLanguage(envConfig.articleLanguage);
});
When('the author uploads the configured manuscript', async function (this: JournalManagerWorld) {
  await this.submissionPage.uploadManuscript(envConfig.manuscriptFileName);
});
When('the author uploads the configured title page', async function (this: JournalManagerWorld) {
  await this.submissionPage.uploadTitlePage(envConfig.titlePageFileName);
});
When(
  'the author clicks Continue on the submission page',
  async function (this: JournalManagerWorld) {
    await this.submissionPage.clickContinue();
  },
);
Then('extraction starts and its progress is displayed', async function (this: JournalManagerWorld) {
  await this.submissionPage.verifyExtractionProgress();
});
Then('extraction reaches completion', async function (this: JournalManagerWorld) {
  await this.submissionPage.waitForExtractionCompletion(envConfig.extractionTimeout);
});
Then('the Next button is enabled', async function (this: JournalManagerWorld) {
  await this.submissionPage.verifyNextEnabled();
});
When('the author clicks the Next button', async function (this: JournalManagerWorld) {
  await this.submissionPage.clickNext();
});
Then(
  'the Submission Information page displays Step 1 of 4',
  async function (this: JournalManagerWorld) {
    await this.submissionPage.verifySubmissionInformationPage();
  },
);

Given(
  'the author continues with the Submission Information session from Scenario 3',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmission(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
Then(
  'the extracted title matches the configured manuscript title',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Extracted title mismatch', () =>
      this.submissionInformationPage.verifyTitle(
        envConfig.extractedTitle,
        envConfig.defaultTimeout,
      ),
    );
  },
);
When(
  'the author replaces the title with the configured valid boundary title',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.replaceTitle(envConfig.validBoundaryTitle);
  },
);
Then('no title validation error is displayed', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyNoTitleError(
    envConfig.titleLengthError,
    envConfig.titleRequiredError,
  );
});
When(
  'the author replaces the title with the configured invalid boundary title',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.replaceTitle(envConfig.invalidBoundaryTitle);
  },
);
Then('the configured title length error is displayed', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyTitleError(envConfig.titleLengthError);
});
When('the author clears the title completely', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.clearTitle();
});
Then(
  'the configured required title error is displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyTitleError(envConfig.titleRequiredError);
  },
);
When(
  'the author enters the configured extracted title again',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.replaceTitle(envConfig.extractedTitle);
  },
);
Then(
  'the title matches the configured manuscript title',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Restored title mismatch', () =>
      this.submissionInformationPage.verifyTitle(
        envConfig.extractedTitle,
        envConfig.defaultTimeout,
      ),
    );
  },
);

Given(
  'the author continues with the workflow session from Scenario 4',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmission(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
When('the author enters the configured subtitle', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.replaceSubtitle(envConfig.subtitle);
});
Then('no subtitle validation error is displayed', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyNoSubtitleError(envConfig.subtitleLengthError);
});
When(
  'the author replaces the subtitle with the configured valid boundary subtitle',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.replaceSubtitle(envConfig.validBoundarySubtitle);
  },
);
When(
  'the author replaces the subtitle with the configured invalid boundary subtitle',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.replaceSubtitle(envConfig.invalidBoundarySubtitle);
  },
);
Then(
  'the configured subtitle length error is displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifySubtitleError(envConfig.subtitleLengthError);
  },
);
When('the author clears the subtitle completely', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.clearSubtitle();
});
When('the author enters the configured final subtitle', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.replaceSubtitle(envConfig.finalSubtitle);
});
Then('the subtitle matches the configured final value', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifySubtitle(envConfig.finalSubtitle);
});

Given(
  'the author continues with the workflow session from Scenario 5',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmission(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
Then(
  'the extracted Abstract matches the configured manuscript Abstract',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Extracted Abstract mismatch', () =>
      this.submissionInformationPage.verifyAbstract(testData.abstract.extracted),
    );
  },
);
When(
  'the author replaces the Abstract with the configured short valid value',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Enter short valid Abstract', () =>
      this.submissionInformationPage.replaceAbstract(testData.abstract.shortValid),
    );
  },
);
Then('no Abstract validation error is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Unexpected Abstract validation error', () =>
    this.submissionInformationPage.verifyNoAbstractError(
      testData.abstract.lengthError,
      testData.abstract.requiredError,
    ),
  );
});
When(
  'the author replaces the Abstract with the configured maximum-length value',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Enter maximum-length Abstract', () =>
      this.submissionInformationPage.replaceAbstract(testData.abstract.validBoundary),
    );
  },
);
When(
  'the author replaces the Abstract with the configured over-limit value',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Enter over-limit Abstract', () =>
      this.submissionInformationPage.replaceAbstract(testData.abstract.invalidBoundary),
    );
  },
);
Then(
  'the configured Abstract length error is displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Abstract length error missing', () =>
      this.submissionInformationPage.verifyAbstractError(testData.abstract.lengthError),
    );
  },
);
When('the author clears the Abstract completely', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Clear Abstract', () =>
    this.submissionInformationPage.clearAbstract(),
  );
});
When(
  'the author restores the configured extracted Abstract',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Restore extracted Abstract', () =>
      this.submissionInformationPage.replaceAbstract(testData.abstract.extracted),
    );
  },
);
Then(
  'the Abstract matches the configured manuscript Abstract',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Restored Abstract mismatch', () =>
      this.submissionInformationPage.verifyAbstract(testData.abstract.extracted),
    );
  },
);

Given(
  'the author continues with the workflow session from Scenario 6',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmission(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
Then(
  'all configured extracted keyword chips are displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Extracted keywords mismatch', () =>
      this.submissionInformationPage.verifyKeywordChips(testData.keywords.extracted),
    );
  },
);
When('the author clears all keyword chips', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.clearAllKeywords();
});
Then('no keyword chips are displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Keyword chips were not cleared', () =>
    this.submissionInformationPage.verifyNoKeywordChips(),
  );
});
When('the author clicks Next with no keywords', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.clickNext();
});
Then(
  'the configured minimum-keywords error is displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Minimum-keywords error missing', () =>
      this.submissionInformationPage.verifyKeywordError(testData.keywords.minimumError),
    );
  },
);
When(
  'the author adds each configured minimum-valid keyword',
  async function (this: JournalManagerWorld) {
    for (const [index, keyword] of testData.keywords.minimumValid.entries()) {
      await this.submissionInformationPage.addKeyword(keyword);
      if (index + 1 < testData.keywords.minimumRequired) {
        await this.continueOnFailure(
          `Minimum-keywords error missing after ${index + 1} keyword(s)`,
          () => this.submissionInformationPage.verifyKeywordError(testData.keywords.minimumError),
        );
      }
    }
  },
);
Then(
  'each configured minimum-valid keyword chip is displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Added keyword chips mismatch', () =>
      this.submissionInformationPage.verifyKeywordChips(testData.keywords.minimumValid),
    );
  },
);
Then('the minimum-keywords error is not displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Minimum-keywords error remained visible', () =>
    this.submissionInformationPage.verifyKeywordErrorHidden(testData.keywords.minimumError),
  );
});
When('the author submits the configured blank keyword', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.addKeyword(testData.keywords.blankInput);
});
Then('an empty keyword chip is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Empty keyword chip missing', () =>
    this.submissionInformationPage.verifyEmptyKeywordChip(),
  );
});
Then('the configured blank-keyword error is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Blank-keyword error missing', () =>
    this.submissionInformationPage.verifyKeywordError(testData.keywords.blankKeywordError),
  );
});
When('the author removes the empty keyword chip', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.removeEmptyKeywordChip();
});
Then('the empty keyword chip is removed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Empty keyword chip remained visible', () =>
    this.submissionInformationPage.verifyNoEmptyKeywordChip(),
  );
});
Then('no keyword validation error is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Keyword validation error remained visible', async () => {
    await this.submissionInformationPage.verifyKeywordErrorHidden(testData.keywords.minimumError);
    await this.submissionInformationPage.verifyKeywordErrorHidden(
      testData.keywords.blankKeywordError,
    );
  });
});

Given(
  'the author continues with the workflow session from Scenario 7',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmission(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
Then(
  'both configured reporting-guideline choices are displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Reporting-guideline choices missing', () =>
      this.submissionInformationPage.verifyReportingGuidelineChoices(
        testData.reportingGuidelines.yesLabel,
        testData.reportingGuidelines.noLabel,
      ),
    );
  },
);
When(
  'the author selects that reporting guidelines are not applicable',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.selectReportingGuidelines(false);
  },
);
Then('the reporting-guidelines No choice is selected', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Reporting-guidelines No choice not selected', () =>
    this.submissionInformationPage.verifyReportingGuidelinesSelected(false),
  );
});
When(
  'the author confirms that the correct reporting guidelines were used',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.selectReportingGuidelines(true);
  },
);
Then('the reporting-guidelines Yes choice is selected', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Reporting-guidelines Yes choice not selected', () =>
    this.submissionInformationPage.verifyReportingGuidelinesSelected(true),
  );
});
Then('the Upload Checklist field is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Upload Checklist field missing', () =>
    this.submissionInformationPage.verifyUploadChecklist(
      testData.reportingGuidelines.uploadHeading,
    ),
  );
});
When(
  'the author uploads and remove every configured supported checklist file',
  async function (this: JournalManagerWorld) {
    for (const fileName of testData.reportingGuidelines.uploadAndRemove) {
      await this.continueOnFailure(`Upload and remove ${fileName}`, () =>
        this.submissionInformationPage.uploadAndRemoveChecklistFile(fileName),
      );
    }
  },
);
Then(
  'every supported checklist upload and removal is successful',
  async function (this: JournalManagerWorld) {
    for (const fileName of testData.reportingGuidelines.uploadAndRemove) {
      await this.continueOnFailure(`${fileName} remained after removal`, () =>
        this.submissionInformationPage.verifyChecklistFileRemoved(fileName),
      );
    }
  },
);
When(
  'the author uploads the configured oversized checklist file',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Upload oversized checklist file', () =>
      this.submissionInformationPage.uploadChecklistFile(
        testData.reportingGuidelines.oversizedFile,
      ),
    );
  },
);
Then('the configured file-size error is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Checklist file-size error missing', () =>
    this.submissionInformationPage.verifyChecklistError(
      testData.reportingGuidelines.oversizedError,
    ),
  );
});
When(
  'the author uploads the configured unsupported checklist file',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Upload unsupported checklist file', () =>
      this.submissionInformationPage.uploadChecklistFile(
        testData.reportingGuidelines.unsupportedFile,
      ),
    );
  },
);
Then(
  'the configured unsupported-file error is displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Unsupported checklist-file error missing', () =>
      this.submissionInformationPage.verifyChecklistError(
        testData.reportingGuidelines.unsupportedError,
      ),
    );
  },
);
When(
  'the author uploads all configured final checklist files together',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Upload final checklist files together', () =>
      this.submissionInformationPage.uploadChecklistFiles(
        testData.reportingGuidelines.finalUploads,
      ),
    );
  },
);
Then(
  'all configured final checklist files are displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Final checklist files mismatch', () =>
      this.submissionInformationPage.verifyChecklistFiles(
        testData.reportingGuidelines.expectedFinalFiles,
      ),
    );
  },
);

Given(
  'the author continues with the workflow session from Scenario 8',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmission(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
Then(
  'the Supplementary Files for review field is displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Supplementary Files field missing', () =>
      this.submissionInformationPage.verifySupplementaryFilesField(
        testData.supplementaryFiles.heading,
      ),
    );
  },
);
When(
  'the author uploads and remove every configured supported supplementary file',
  async function (this: JournalManagerWorld) {
    for (const fileName of testData.supplementaryFiles.uploadAndRemove) {
      await this.continueOnFailure(`Upload and remove supplementary file ${fileName}`, async () => {
        await this.submissionInformationPage.uploadAndRemoveSupplementaryFile(fileName);
        await this.submissionInformationPage.verifyNoSupplementaryFileError();
      });
    }
  },
);
Then(
  'every supported supplementary upload and removal is successful',
  async function (this: JournalManagerWorld) {
    for (const fileName of testData.supplementaryFiles.uploadAndRemove) {
      await this.continueOnFailure(`${fileName} remained after supplementary-file removal`, () =>
        this.submissionInformationPage.verifySupplementaryFileRemoved(fileName),
      );
    }
  },
);
When(
  'the author uploads the configured oversized supplementary file',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Upload oversized supplementary file', () =>
      this.submissionInformationPage.uploadSupplementaryFile(
        testData.supplementaryFiles.oversizedFile,
      ),
    );
  },
);
Then(
  'the configured supplementary file-size error is displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Supplementary file-size error missing', () =>
      this.submissionInformationPage.verifySupplementaryError(
        testData.supplementaryFiles.oversizedError,
      ),
    );
  },
);
When(
  'the author uploads all configured final supplementary files together',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Upload final supplementary files together', () =>
      this.submissionInformationPage.uploadSupplementaryFiles(
        testData.supplementaryFiles.finalUploads,
      ),
    );
  },
);
Then(
  'all configured final supplementary files are displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Final supplementary files mismatch', () =>
      this.submissionInformationPage.verifySupplementaryFiles(
        testData.supplementaryFiles.finalUploads,
      ),
    );
  },
);

Given(
  'the author continues with the workflow session from Scenario 9',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmission(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
Then(
  'the Supplementary Files not for review field is displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Supplementary Files not for review field missing', () =>
      this.submissionInformationPage.verifySupplementaryFilesNotForReviewField(
        testData.supplementaryFilesNotForReview.heading,
      ),
    );
  },
);
When(
  'the author uploads and remove every configured supported supplementary file not for review',
  async function (this: JournalManagerWorld) {
    for (const fileName of testData.supplementaryFilesNotForReview.uploadAndRemove) {
      await this.continueOnFailure(
        `Upload and remove supplementary file not for review ${fileName}`,
        async () => {
          await this.submissionInformationPage.uploadAndRemoveSupplementaryFileNotForReview(
            fileName,
          );
          await this.submissionInformationPage.verifyNoSupplementaryFileNotForReviewError();
        },
      );
    }
  },
);
Then(
  'every supported supplementary upload and removal not for review is successful',
  async function (this: JournalManagerWorld) {
    for (const fileName of testData.supplementaryFilesNotForReview.uploadAndRemove) {
      await this.continueOnFailure(
        `${fileName} remained after supplementary-file not-for-review removal`,
        () => this.submissionInformationPage.verifySupplementaryFileNotForReviewRemoved(fileName),
      );
    }
  },
);
When(
  'the author uploads the configured oversized supplementary file not for review',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Upload oversized supplementary file not for review', () =>
      this.submissionInformationPage.uploadSupplementaryFileNotForReview(
        testData.supplementaryFilesNotForReview.oversizedFile,
      ),
    );
  },
);
Then(
  'the configured supplementary file-size error not for review is displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Supplementary file-size error not for review missing', () =>
      this.submissionInformationPage.verifySupplementaryFileNotForReviewError(
        testData.supplementaryFilesNotForReview.oversizedError,
      ),
    );
  },
);
When(
  'the author uploads all configured final supplementary files not for review together',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Upload final supplementary files not for review together', () =>
      this.submissionInformationPage.uploadSupplementaryFilesNotForReview(
        testData.supplementaryFilesNotForReview.finalUploads,
      ),
    );
  },
);
Then(
  'all configured final supplementary files not for review are displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Final supplementary files not for review mismatch', () =>
      this.submissionInformationPage.verifySupplementaryFilesNotForReview(
        testData.supplementaryFilesNotForReview.finalUploads,
      ),
    );
  },
);

Given(
  'the author continues with the workflow session from Scenario 10',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmission(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
Then('the Cover Letter field is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Cover Letter field missing', () =>
    this.submissionInformationPage.verifyCoverLetterField(testData.coverLetter.heading),
  );
});
When(
  'the author uploads and remove every configured supported Cover Letter file',
  async function (this: JournalManagerWorld) {
    for (const fileName of testData.coverLetter.uploadAndRemove) {
      await this.continueOnFailure(`Upload and remove Cover Letter ${fileName}`, () =>
        this.submissionInformationPage.uploadAndRemoveCoverLetter(fileName),
      );
    }
  },
);
Then(
  'every supported Cover Letter upload and removal is successful',
  async function (this: JournalManagerWorld) {
    for (const fileName of testData.coverLetter.uploadAndRemove) {
      await this.continueOnFailure(`${fileName} remained after Cover Letter removal`, () =>
        this.submissionInformationPage.verifyCoverLetterRemoved(fileName),
      );
    }
  },
);
When(
  'the author uploads the configured oversized Cover Letter file',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Upload oversized Cover Letter file', () =>
      this.submissionInformationPage.uploadCoverLetter(testData.coverLetter.oversizedFile),
    );
  },
);
Then(
  'the configured Cover Letter file-size error is displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Cover Letter file-size error missing', () =>
      this.submissionInformationPage.verifyCoverLetterError(testData.coverLetter.oversizedError),
    );
  },
);
When(
  'the author uploads the configured final Cover Letter file',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Upload final Cover Letter file', () =>
      this.submissionInformationPage.uploadCoverLetter(testData.coverLetter.finalUpload),
    );
  },
);
Then(
  'the configured final Cover Letter file is displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Final Cover Letter file missing', async () => {
      await this.submissionInformationPage.verifyCoverLetterDisplayed(
        testData.coverLetter.finalUpload,
      );
      await this.submissionInformationPage.verifyNoCoverLetterError();
    });
  },
);

Given(
  'the author continues with the workflow session from Scenario 11',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmission(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
Then('the Figures field is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Figures field missing', () =>
    this.submissionInformationPage.verifyFiguresField(),
  );
});
When('the author clicks Add Figures', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.clickAddFigures();
});
Then('the Figure No. column is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Figure No. column missing', () =>
    this.submissionInformationPage.verifyFigureColumn('Figure No.'),
  );
});
Then('the Caption \\/ Alt-Text column is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Caption / Alt-Text column missing', () =>
    this.submissionInformationPage.verifyFigureColumn('Caption / Alt-Text'),
  );
});
Then('the Composite column is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Composite column missing', () =>
    this.submissionInformationPage.verifyFigureColumn('Composite'),
  );
});
Then('the File column is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('File column missing', () =>
    this.submissionInformationPage.verifyFigureColumn('File'),
  );
});
Then('the Figures trash icon is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Figures trash icon missing', () =>
    this.submissionInformationPage.verifyFiguresTrashIcon(),
  );
});
Then('the Figures fields are properly aligned', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Figures fields are not properly aligned', () =>
    this.submissionInformationPage.verifyFiguresFieldsAligned(),
  );
});

Given(
  'the author continues with the workflow session from Scenario 12',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmission(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
Then(
  'the Please add valid caption error is displayed below the Caption textbox',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Caption required error missing or incorrectly positioned', () =>
      this.submissionInformationPage.verifyFigureErrorBelowField(
        'Caption',
        'Please add valid caption',
      ),
    );
  },
);
Then(
  'the Please add valid Alt-Text error is displayed below the Alt-Text textbox',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Alt-Text required error missing or incorrectly positioned', () =>
      this.submissionInformationPage.verifyFigureErrorBelowField(
        'Alt-Text',
        'Please add valid Alt-Text',
      ),
    );
  },
);
Then(
  'the Upload a valid figure file error is displayed below the Select file textbox',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure(
      'Figure file required error missing or incorrectly positioned',
      () =>
        this.submissionInformationPage.verifyFigureErrorBelowField(
          'Select file',
          'Upload a valid figure file',
        ),
    );
  },
);

Given(
  'the author continues with the workflow session from Scenario 13',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmission(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
When(
  'the author clicks Add until 10 figures are displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.addFiguresUntilCount(10);
  },
);
Then(
  'all 10 figure rows and their controls are displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('One or more Figure rows or controls are missing', () =>
      this.submissionInformationPage.verifyFigureRowsAndControls(10),
    );
  },
);
Then('the Add button for Figures is disabled', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Figures Add button is not disabled at the maximum limit', () =>
    this.submissionInformationPage.verifyFiguresAddDisabled(),
  );
});

Given(
  'the author continues with the workflow session from Scenario 14',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmission(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
When('the author clicks the Figure 10 trash icon', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.clickFigureDelete(10);
});
Then(
  'the Delete Figures confirmation popup is displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Delete Figures confirmation popup missing', () =>
      this.submissionInformationPage.verifyFigureDeletePopup(),
    );
  },
);
Then('the single-Figure deletion warning is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Single-Figure deletion warning missing', () =>
    this.submissionInformationPage.verifyFigureDeleteWarning(),
  );
});
Then(
  'the Cancel and Delete buttons are displayed in the popup',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Cancel or Delete button missing from Figure deletion popup', () =>
      this.submissionInformationPage.verifyFigureDeleteActions(),
    );
  },
);
When(
  'the author clicks Cancel in the Figure deletion popup',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.cancelFigureDelete();
  },
);
Then('the Delete Figures confirmation popup is closed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Delete Figures confirmation popup remained open', () =>
    this.submissionInformationPage.verifyFigureDeletePopupClosed(),
  );
});
Then('Figure 10 is not deleted', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Figure 10 was deleted after cancellation', () =>
    this.submissionInformationPage.verifyFigureDisplayed(10),
  );
});
When(
  'the author clicks Delete in the Figure deletion popup',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.confirmFigureDelete();
  },
);
Then('Figure 10 is successfully deleted', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Figure 10 remained after deletion', () =>
    this.submissionInformationPage.verifyFigureDeleted(10),
  );
});

Given(
  'the author continues with the workflow session from Scenario 15',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmission(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
When('the author selects all Figures', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.selectAllFigures();
});
Then('all 9 Figure checkboxes are selected', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Not all nine Figure checkboxes are selected', () =>
    this.submissionInformationPage.verifyFiguresSelected(1, 9),
  );
});
When('the author deselects Figures 1 and 2', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.deselectFigures([1, 2]);
});
Then('Figures 1 and 2 are unselected', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Figures 1 or 2 remained selected', () =>
    this.submissionInformationPage.verifyFiguresUnselected([1, 2]),
  );
});
Then('Figures 3 through 9 remain selected', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('One or more Figures from 3 through 9 are not selected', () =>
    this.submissionInformationPage.verifyFiguresSelected(3, 9),
  );
});
When('the author clicks the Figures bulk-delete icon', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.clickFiguresBulkDelete();
});
Then('the seven-Figure deletion warning is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Seven-Figure deletion warning missing', () =>
    this.submissionInformationPage.verifyFigureDeleteWarning(7),
  );
});
Then(
  'Figures 3 through 9 remain selected and displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure(
      'Selection or display state changed after cancelling bulk deletion',
      () => this.submissionInformationPage.verifyFiguresSelectedAndDisplayed(3, 9),
    );
  },
);
Then('Figures 3 through 9 are successfully deleted', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('One or more selected Figures remained after bulk deletion', () =>
    this.submissionInformationPage.verifyBulkFiguresDeleted(3, 9),
  );
});
Then(
  'the 7 figures deleted successfully toast is displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Bulk Figure deletion success toast missing', () =>
      this.submissionInformationPage.verifyFiguresDeletedToast(7),
    );
  },
);

Given(
  'the author continues with the workflow session from Scenario 16',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmission(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
Then('no Figure checkbox is selected', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('One or more Figure checkboxes are selected', () =>
    this.submissionInformationPage.verifyNoFiguresSelected(),
  );
});
Then('the No figure selected toast is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('No figure selected toast missing', () =>
    this.submissionInformationPage.verifyNoFigureSelectedToast(),
  );
});

Given(
  'the author continues with the workflow session from Scenario 17',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmission(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
When(
  'the author enters figure 1 in the Figure 1 Caption textbox',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.fillFigureTextField(1, 'caption', 'figure 1');
  },
);
Then(
  'the numeric Figure caption error is displayed below the Figure 1 Caption textbox',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure(
      'Numeric Figure caption error missing or incorrectly positioned',
      () =>
        this.submissionInformationPage.verifyFigureCaptionError(
          1,
          testData.figures.invalidCaptionError,
        ),
    );
  },
);
When(
  'the author clears the Figure 1 Caption and enter fig 1',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.fillFigureTextField(1, 'caption', 'fig 1');
  },
);
When(
  'the author enters the configured valid Figure 1 Caption',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.fillFigureTextField(
      1,
      'caption',
      testData.figures.figure1Caption,
    );
  },
);
Then(
  'the Figure 1 Caption is accepted without an error',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Valid Figure 1 Caption was not accepted', () =>
      this.submissionInformationPage.verifyFigureTextFieldAccepted(
        1,
        'caption',
        testData.figures.figure1Caption,
      ),
    );
  },
);
When(
  'the author enters the configured Figure 1 Alt-Text',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.fillFigureTextField(
      1,
      'altText',
      testData.figures.figure1AltText,
    );
  },
);
Then(
  'the Figure 1 Alt-Text is accepted without an error',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Valid Figure 1 Alt-Text was not accepted', () =>
      this.submissionInformationPage.verifyFigureTextFieldAccepted(
        1,
        'altText',
        testData.figures.figure1AltText,
      ),
    );
  },
);
When('the author uploads the configured Figure 1 file', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.uploadFigureFile(1, testData.figures.figure1File);
});
Then('the Figure 1 file is uploaded without an error', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Figure 1 file upload failed', () =>
    this.submissionInformationPage.verifyFigureFileUploaded(1, testData.figures.figure1File),
  );
});
When(
  'the author enters the configured Figure 2 Caption and Alt-Text',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.fillFigureTextField(
      2,
      'caption',
      testData.figures.figure2Caption,
    );
    await this.submissionInformationPage.fillFigureTextField(
      2,
      'altText',
      testData.figures.figure2AltText,
    );
  },
);
Then(
  'the Figure 2 Caption and Alt-Text are accepted without errors',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Valid Figure 2 text was not accepted', async () => {
      await this.submissionInformationPage.verifyFigureTextFieldAccepted(
        2,
        'caption',
        testData.figures.figure2Caption,
      );
      await this.submissionInformationPage.verifyFigureTextFieldAccepted(
        2,
        'altText',
        testData.figures.figure2AltText,
      );
    });
  },
);
When(
  'the author enables the Figure 2 Composite checkbox',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.enableCompositeFigure(2);
  },
);
Then(
  'the Figure 2a row and all its controls are displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Figure 2a row or controls missing', () =>
      this.submissionInformationPage.verifySubFigureControls(2, 0),
    );
  },
);
When(
  'the author enters the configured Figure 2a Caption and Alt-Text',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.fillSubFigureTextField(
      2,
      0,
      'caption',
      testData.figures.figure2aCaption,
    );
    await this.submissionInformationPage.fillSubFigureTextField(
      2,
      0,
      'altText',
      testData.figures.figure2aAltText,
    );
  },
);
Then(
  'the Figure 2a Caption and Alt-Text are accepted without errors',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Valid Figure 2a text was not accepted', () =>
      this.submissionInformationPage.verifySubFigureTextAccepted(
        2,
        0,
        testData.figures.figure2aCaption,
        testData.figures.figure2aAltText,
      ),
    );
  },
);
When(
  'the author uploads the configured Figure 2a file',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.uploadSubFigureFile(2, 0, testData.figures.figure2aFile);
  },
);
Then('the Figure 2a file is uploaded without an error', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Figure 2a file upload failed', () =>
    this.submissionInformationPage.verifySubFigureFileUploaded(2, 0, testData.figures.figure2aFile),
  );
});

Given(
  'the author continues with the workflow session from Scenario 18',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmission(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
Then(
  'the Number of tables required error is displayed below the textbox',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure(
      'Number of Tables required error missing or incorrectly positioned',
      () =>
        this.submissionInformationPage.verifyNumberOfTablesError('Number of tables is required'),
    );
  },
);
When(
  'the author enters 111 in the Number of Tables textbox',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.fillNumberOfTables('111');
  },
);
Then(
  'the maximum 100 tables error is displayed below the textbox',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure(
      'Maximum Number of Tables error missing or incorrectly positioned',
      () =>
        this.submissionInformationPage.verifyNumberOfTablesError(
          /^A maximum of\s+100\s+tables is allowed$/,
        ),
    );
  },
);
When(
  'the author replaces the Number of Tables value with 11',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.fillNumberOfTables('11');
  },
);
Then(
  '11 is accepted in Number of Tables without an error',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Valid Number of Tables value was not accepted', () =>
      this.submissionInformationPage.verifyNumberOfTablesAccepted('11'),
    );
  },
);

Given(
  'the author continues with the workflow session from Scenario 19',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmission(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
Then(
  'the Word count required error is displayed below the textbox',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure(
      'Number of Words required error missing or incorrectly positioned',
      () => this.submissionInformationPage.verifyNumberOfWordsError('Word count is required'),
    );
  },
);
When(
  'the author enters 4545645657 in the Number of Words textbox',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.fillNumberOfWords('4545645657');
  },
);
Then(
  'the maximum 10000000 words error is displayed below the textbox',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure(
      'Maximum Number of Words error missing or incorrectly positioned',
      () =>
        this.submissionInformationPage.verifyNumberOfWordsError(
          /^A maximum of\s+10000000\s+words is allowed$/,
        ),
    );
  },
);
When(
  'the author replaces the Number of Words value with 21',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.fillNumberOfWords('21');
  },
);
Then(
  '21 is accepted in Number of Words without an error',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Valid Number of Words value was not accepted', () =>
      this.submissionInformationPage.verifyNumberOfWordsAccepted('21'),
    );
  },
);
Then(
  'the Submission Information page displays Step 2 of 4',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Step 2 of 4 was not displayed', () =>
      this.submissionInformationPage.verifyWorkflowStep(2),
    );
  },
);
Then('the Author Information heading is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Author Information heading missing', () =>
    this.submissionInformationPage.verifyAuthorInformationHeading(),
  );
});
Then(
  'the Author Information guidance text is displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Author Information guidance text missing', () =>
      this.submissionInformationPage.verifyAuthorInformationGuidance(),
    );
  },
);

Given(
  'the author continues with the workflow session from Scenario 20',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedAuthorInformation(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
When('the author clicks the Edit Authors button', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.clickEditAuthors();
});
Then('the Edit Author Information page is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Edit Author Information page heading missing', () =>
    this.submissionInformationPage.verifyEditAuthorInformationPage(),
  );
});
Then('the Add New Author button is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Add New Author button missing', () =>
    this.submissionInformationPage.verifyAddNewAuthorButton(),
  );
});
Then(
  'the Delete Author button is displayed and disabled',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Delete Author button missing or enabled', () =>
      this.submissionInformationPage.verifyDeleteAuthorButtonDisabled(),
    );
  },
);
Then(
  'the author Filter by text and Incomplete Entries control are displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Author filtering controls missing', () =>
      this.submissionInformationPage.verifyAuthorFilterControls(),
    );
  },
);
Then(
  'the author table Select All checkbox is displayed without selecting it',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Author Select All checkbox missing or selected', () =>
      this.submissionInformationPage.verifyAuthorSelectAllCheckboxUnselected(),
    );
  },
);
Then(
  'the author table displays the expected column headings',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Author table column headings missing', () =>
      this.submissionInformationPage.verifyAuthorTableHeadings(),
    );
  },
);
Then(
  'the submitting Author checkbox in the first row is disabled',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Submitting Author checkbox missing or enabled', () =>
      this.submissionInformationPage.verifySubmittingAuthorCheckboxDisabled(),
    );
  },
);

Given(
  'the author continues with the workflow session from Scenario 21',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedEditAuthorInformation(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
When(
  'the author selects all Authors using the header checkbox',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.selectAllAuthors();
  },
);
Then('all 3 co-author checkboxes are selected', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Not all co-author checkboxes were selected', () =>
    this.submissionInformationPage.verifyAllCoAuthorsSelected(),
  );
});
Then(
  'the Delete Authors button is enabled for 3 Authors',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Delete Authors button was not enabled for 3 Authors', () =>
      this.submissionInformationPage.verifyDeleteAuthorsButtonEnabled(3),
    );
  },
);
When('the author clicks the Delete Authors button', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.clickDeleteAuthorsButton();
});
Then(
  'the Delete Authors confirmation popup is displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Delete Authors confirmation popup missing', () =>
      this.submissionInformationPage.verifyDeleteAuthorsPopup(),
    );
  },
);
Then('the three-Author deletion warning is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Three-Author deletion warning missing', () =>
    this.submissionInformationPage.verifyAuthorDeletionWarning(3),
  );
});
Then(
  'the Cancel and Delete buttons are displayed in the Author popup',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Author deletion popup buttons missing', () =>
      this.submissionInformationPage.verifyAuthorDeletionPopupButtons(),
    );
  },
);
When(
  'the author clicks Cancel in the Author deletion popup',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.clickAuthorDeletionPopupButton('Cancel');
  },
);
Then('the Delete Authors confirmation popup is closed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Delete Authors confirmation popup remained open', () =>
    this.submissionInformationPage.verifyDeleteAuthorsPopupClosed(),
  );
});
When(
  'the author clicks Delete in the Author deletion popup',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.clickAuthorDeletionPopupButton('Delete');
  },
);
Then(
  'the 3 authors deleted successfully toast is displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Three Authors deleted success toast missing', () =>
      this.submissionInformationPage.verifyAuthorsDeletedToast(3),
    );
  },
);

Given(
  'the author continues with the workflow session from Scenario 22',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedEditAuthorInformation(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
  },
);
When('the author clicks the Add New Author button', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.clickAddNewAuthorButton();
});
Then('the Add Author Information popup is displayed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Add Author Information popup missing', () =>
    this.submissionInformationPage.verifyAddAuthorInformationPopup(),
  );
});
When(
  'the author closes the Add Author Information popup using X',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.closeAddAuthorInformationPopupUsingX();
  },
);
Then('the Add Author Information popup is closed', async function (this: JournalManagerWorld) {
  await this.continueOnFailure('Add Author Information popup remained open', () =>
    this.submissionInformationPage.verifyAddAuthorInformationPopupClosed(),
  );
});
Then(
  'the Author name fields and placeholders are displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Author name fields or placeholders missing', () =>
      this.submissionInformationPage.verifyAuthorNameFields(),
    );
  },
);
Then(
  'the Author Email and ORCID fields and placeholders are displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Author Email or ORCID fields missing', () =>
      this.submissionInformationPage.verifyAuthorEmailAndOrcidFields(),
    );
  },
);
Then(
  'the Author Affiliation field and Add Affiliation link are displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Author Affiliation controls missing', () =>
      this.submissionInformationPage.verifyAuthorAffiliationControls(),
    );
  },
);
Then(
  'the Author CRediT Contributions field and Add Contributions link are displayed',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Author CRediT Contribution controls missing', () =>
      this.submissionInformationPage.verifyAuthorContributionControls(),
    );
  },
);
Then(
  'the Close and Save Changes buttons are displayed in the Add Author popup',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Add Author popup action buttons missing', () =>
      this.submissionInformationPage.verifyAddAuthorPopupActionButtons(),
    );
  },
);

Given(
  'the author continues with the workflow session from Scenario 23',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyAddAuthorInformationPopup();
  },
);
Given('the required Author textboxes are empty', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyRequiredAuthorTextboxesEmpty();
});
When(
  'the author clicks Save Changes in the Add Author popup',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.clickSaveAuthorChanges();
  },
);
Then(
  'the First name is required error is displayed below the First Name textbox',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('First name required error missing or misplaced', () =>
      this.submissionInformationPage.verifyRequiredAuthorError(
        'firstName',
        'First name is required',
      ),
    );
  },
);
Then(
  'the Last name is required error is displayed below the Last Name textbox',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Last name required error missing or misplaced', () =>
      this.submissionInformationPage.verifyRequiredAuthorError('lastName', 'Last name is required'),
    );
  },
);
Then(
  'the Email is required error is displayed below the Email textbox',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Email required error missing or misplaced', () =>
      this.submissionInformationPage.verifyRequiredAuthorError('email', 'Email is required'),
    );
  },
);
Then(
  'the Affiliation is required error is displayed below the Add Affiliation link',
  async function (this: JournalManagerWorld) {
    await this.continueOnFailure('Affiliation required error missing or misplaced', () =>
      this.submissionInformationPage.verifyRequiredAuthorError(
        'affiliation',
        'Affiliation is required',
      ),
    );
  },
);

Given(
  'the author continues with the workflow session from Scenario 46',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmissionPreferences(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
    await this.submissionInformationPage.verifyOpposedReviewerHeading();
    await this.submissionInformationPage.verifyOpposedReviewerCount(2);
  },
);

Given(
  'the author continues with the workflow session from Scenario 47',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmissionPreferences(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
    await this.submissionInformationPage.verifyOpposedReviewerHeading();
    await this.submissionInformationPage.verifyOpposedReviewerCount(3);
  },
);

Given(
  'the author continues with the workflow session from Scenario 48',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmissionPreferences(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
    await this.submissionInformationPage.verifyOpposedReviewerHeading();
    await this.submissionInformationPage.verifyOpposedReviewerCount(3);
  },
);

Given(
  'the author continues with the workflow session from Scenario 49',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.openSavedSubmissionPreferences(
      envConfig.submissionStateFile,
      envConfig.defaultTimeout,
    );
    await this.submissionInformationPage.verifyOpposedReviewerHeading();
    await this.submissionInformationPage.verifyOpposedReviewerCount(4);
  },
);

// ---- Ethics Approval ----
Then(
  'the Ethics Approval field label {string} should be displayed',
  async function (this: JournalManagerWorld, label: string) {
    await this.submissionInformationPage.verifyEthicsApprovalFieldLabel(label);
  },
);
Then(
  'the Ethics Approval subtext {string} should be displayed',
  async function (this: JournalManagerWorld, subtext: string) {
    await this.submissionInformationPage.verifyEthicsApprovalSubtext(subtext);
  },
);
Then(
  'the Ethics Approval radio options {string} and {string} should be displayed',
  async function (this: JournalManagerWorld, first: string, second: string) {
    await this.submissionInformationPage.verifyEthicsApprovalOptionsDisplayed(first, second);
  },
);
Then('both Ethics Approval options should be enabled', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyEthicsApprovalOptionsEnabled();
});
Given('neither Ethics Approval option is selected', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyEthicsApprovalUnselected();
});
When(
  'the author selects {string} for Ethics Approval',
  async function (this: JournalManagerWorld, choice: string) {
    await this.submissionInformationPage.selectEthicsApproval(choice);
  },
);
Then(
  'the {string} Ethics Approval option should be selected',
  async function (this: JournalManagerWorld, choice: string) {
    await this.submissionInformationPage.verifyEthicsApprovalSelected(choice, true);
  },
);
Then(
  'the {string} Ethics Approval option should not be selected',
  async function (this: JournalManagerWorld, choice: string) {
    await this.submissionInformationPage.verifyEthicsApprovalSelected(choice, false);
  },
);
Then(
  'the Ethics Approval explanation field should not be displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyEthicsApprovalExplanationHidden();
  },
);
Then(
  'the Ethics Approval explanation label {string} should be displayed',
  async function (this: JournalManagerWorld, label: string) {
    await this.submissionInformationPage.verifyEthicsApprovalExplanationLabel(label);
  },
);
Then(
  'an empty, enabled Ethics Approval explanation textbox should be displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyEthicsApprovalExplanationEmptyAndEnabled();
  },
);
When(
  'the author enters test data {string} in the Ethics Approval explanation textbox',
  async function (this: JournalManagerWorld, testDataId: string) {
    await this.submissionInformationPage.fillEthicsApprovalExplanation(
      resolveEthicsApprovalTestData(testDataId),
    );
  },
);
When(
  'the author clears the Ethics Approval explanation textbox',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.clearEthicsApprovalExplanation();
  },
);
Then(
  'the Ethics Approval error {string} should be displayed below the {string} option',
  async function (this: JournalManagerWorld, message: string, choice: string) {
    await this.submissionInformationPage.verifyEthicsApprovalChoiceError(message, choice);
  },
);
Then(
  'the Ethics Approval error {string} should be displayed below the explanation textbox',
  async function (this: JournalManagerWorld, message: string) {
    await this.submissionInformationPage.verifyEthicsApprovalExplanationError(message);
  },
);
Then(
  'the author should remain on the Ethics Approval step',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyStillOnEthicsApprovalStep();
  },
);
Then(
  'no Ethics Approval error message should be displayed',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyNoEthicsApprovalError();
  },
);

// ---- Confirmations ----
Then('the Confirmations required heading is displayed', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyConfirmationsHeading();
});
Then(
  'the confirmation text {string} is displayed with its checkbox',
  async function (this: JournalManagerWorld, text: string) {
    await this.submissionInformationPage.verifyConfirmationCheckbox(text);
  },
);
When(
  'the author clicks the {string} link in the Confirmations section',
  async function (this: JournalManagerWorld, linkText: string) {
    await this.submissionInformationPage.openConfirmationLink(
      linkText,
      'https://www.scup.com/page/nsf/ethics',
    );
  },
);
Then(
  'the {string} page opens in a new tab at {string}',
  async function (this: JournalManagerWorld, _pageName: string, url: string) {
    // The navigation itself is asserted in openConfirmationLink; this step documents the expected URL.
    if (url !== 'https://www.scup.com/page/nsf/ethics')
      throw new Error(`Unexpected ethical guidelines URL: ${url}`);
  },
);
Then('no Confirmations checkbox is selected', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyNoConfirmationSelected();
});
Then(
  'the confirmation error {string} is displayed below {string}',
  async function (this: JournalManagerWorld, message: string, text: string) {
    await this.submissionInformationPage.verifyConfirmationError(text, true, message);
  },
);
When(
  'the author checks the confirmation checkbox {string}',
  async function (this: JournalManagerWorld, text: string) {
    await this.submissionInformationPage.setConfirmationCheckbox(text, true);
    await this.submissionInformationPage.verifyConfirmationError(text, false);
  },
);
When(
  'the author unchecks the confirmation checkbox {string}',
  async function (this: JournalManagerWorld, text: string) {
    await this.submissionInformationPage.setConfirmationCheckbox(text, false);
  },
);
Then(
  'the confirmation checkbox {string} is checked',
  async function (this: JournalManagerWorld, text: string) {
    await this.submissionInformationPage.verifyConfirmationCheckboxState(text, true);
  },
);
Then(
  'the confirmation checkbox {string} is unchecked',
  async function (this: JournalManagerWorld, text: string) {
    await this.submissionInformationPage.verifyConfirmationCheckboxState(text, false);
  },
);
Then('all Confirmations checkboxes are checked', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyAllConfirmationsChecked();
});
Then('the author should reach Step 4 of 4', async function (this: JournalManagerWorld) {
  await this.submissionInformationPage.verifyWorkflowStep(4);
});

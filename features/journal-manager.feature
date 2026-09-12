@journal-manager
Feature: Journal Manager pre-production
  As a Journal Manager user
  I want to access and submit manuscripts
  So that journal workflows can be validated before production

  @smoke
  Scenario: 1 - Validate the Journal Manager landing page contents
    Given I open the Journal Manager application
    Then the Journal Manager header logo is displayed
    And the Journal Manager title and tagline are displayed
    And the Sign In and Sign Up controls are displayed
    And the Journal Manager footer logo is displayed
    And the footer navigation links are displayed

  @login @session
  Scenario: 2 - Log in and land on the Home tab
    Given I open the Journal Manager application for login
    When I click the Sign In control on the landing page
    And I enter the configured username and password
    And I submit the sign-in form
    Then I am logged in to Journal Manager
    And the Home tab is selected by default

  @submission @session @workflow-session
  Scenario: 3 - Complete extraction and open Submission Information using the login session
    Given I continue with the authenticated session from Scenario 2
    When I click the Journal Index tab
    And I select the configured journal
    Then the Start Your Submission page is displayed
    When I select the configured manuscript type
    Then the configured article type is selected
    When I select the configured article language
    Then the configured article language is selected
    When I upload the configured manuscript
    And I upload the configured title page
    And I click Continue on the submission page
    Then extraction starts and its progress is displayed
    And extraction reaches completion
    And the Next button is enabled
    When I click the Next button
    Then the Submission Information page displays Step 1 of 4

  @title-validation @session @workflow-session
  Scenario: 4 - Validate the extracted title and title field boundaries
    Given I continue with the Submission Information session from Scenario 3
    Then the extracted title matches the configured manuscript title
    When I replace the title with the configured valid boundary title
    Then no title validation error is displayed
    When I replace the title with the configured invalid boundary title
    Then the configured title length error is displayed
    When I clear the title completely
    Then the configured required title error is displayed
    When I enter the configured extracted title again
    Then the title matches the configured manuscript title

  @subtitle-validation @session @workflow-session
  Scenario: 5 - Validate subtitle field boundaries
    Given I continue with the workflow session from Scenario 4
    When I enter the configured subtitle
    Then no subtitle validation error is displayed
    When I replace the subtitle with the configured valid boundary subtitle
    Then no subtitle validation error is displayed
    When I replace the subtitle with the configured invalid boundary subtitle
    Then the configured subtitle length error is displayed
    When I clear the subtitle completely
    And I enter the configured final subtitle
    Then no subtitle validation error is displayed
    And the subtitle matches the configured final value

  @abstract-validation @session @workflow-session
  Scenario: 6 - Validate extracted Abstract and Abstract field boundaries
    Given I continue with the workflow session from Scenario 5
    Then the extracted Abstract matches the configured manuscript Abstract
    When I replace the Abstract with the configured short valid value
    Then no Abstract validation error is displayed
    When I replace the Abstract with the configured maximum-length value
    Then no Abstract validation error is displayed
    When I replace the Abstract with the configured over-limit value
    Then the configured Abstract length error is displayed
    When I clear the Abstract completely
    And I restore the configured extracted Abstract
    Then no Abstract validation error is displayed
    And the Abstract matches the configured manuscript Abstract

  @keywords-validation @session @workflow-session
  Scenario: 7 - Validate extracted keywords and keyword rules
    Given I continue with the workflow session from Scenario 6
    Then all configured extracted keyword chips are displayed
    When I clear all keyword chips
    Then no keyword chips are displayed
    When I click Next with no keywords
    Then the configured minimum-keywords error is displayed
    When I add each configured minimum-valid keyword
    Then each configured minimum-valid keyword chip is displayed
    And the minimum-keywords error is not displayed
    When I submit the configured blank keyword
    Then an empty keyword chip is displayed
    And the configured blank-keyword error is displayed
    When I remove the empty keyword chip
    Then the empty keyword chip is removed
    And no keyword validation error is displayed

  @reporting-guidelines @session @workflow-session
  Scenario: 8 - Validate Standard Reporting Guidelines and checklist uploads
    Given I continue with the workflow session from Scenario 7
    Then both configured reporting-guideline choices are displayed
    When I select that reporting guidelines are not applicable
    Then the reporting-guidelines No choice is selected
    When I confirm that the correct reporting guidelines were used
    Then the reporting-guidelines Yes choice is selected
    And the Upload Checklist field is displayed
    When I upload and remove every configured supported checklist file
    Then every supported checklist upload and removal is successful
    When I upload the configured oversized checklist file
    Then the configured file-size error is displayed
    When I upload the configured unsupported checklist file
    Then the configured unsupported-file error is displayed
    When I upload all configured final checklist files together
    Then all configured final checklist files are displayed

  @supplementary-files @session @workflow-session
  Scenario: 9 - Validate supplementary files for review
    Given I continue with the workflow session from Scenario 8
    Then the Supplementary Files for review field is displayed
    When I upload and remove every configured supported supplementary file
    Then every supported supplementary upload and removal is successful
    When I upload the configured oversized supplementary file
    Then the configured supplementary file-size error is displayed
    When I upload all configured final supplementary files together
    Then all configured final supplementary files are displayed

  @supplementary-files-not-for-review @session @workflow-session
  Scenario: 10 - Validate supplementary files not for review
    Given I continue with the workflow session from Scenario 9
    Then the Supplementary Files not for review field is displayed
    When I upload and remove every configured supported supplementary file not for review
    Then every supported supplementary upload and removal not for review is successful
    When I upload the configured oversized supplementary file not for review
    Then the configured supplementary file-size error not for review is displayed
    When I upload all configured final supplementary files not for review together
    Then all configured final supplementary files not for review are displayed

  @cover-letter @session @workflow-session
  Scenario: 11 - Validate Cover Letter uploads
    Given I continue with the workflow session from Scenario 10
    Then the Cover Letter field is displayed
    When I upload and remove every configured supported Cover Letter file
    Then every supported Cover Letter upload and removal is successful
    When I upload the configured oversized Cover Letter file
    Then the configured Cover Letter file-size error is displayed
    When I upload the configured final Cover Letter file
    Then the configured final Cover Letter file is displayed

  @figures @session @workflow-session
  Scenario: 12 - Validate the Figures field layout
    Given I continue with the workflow session from Scenario 11
    Then the Figures field is displayed
    When I click Add Figures
    Then the Figure No. column is displayed
    And the Caption / Alt-Text column is displayed
    And the Composite column is displayed
    And the File column is displayed
    And the Figures trash icon is displayed
    And the Figures fields are properly aligned

  @figures-validation @session @workflow-session
  Scenario: 13 - Validate required Figure fields
    Given I continue with the workflow session from Scenario 12
    When I click the Next button
    Then the Please add valid caption error is displayed below the Caption textbox
    And the Please add valid Alt-Text error is displayed below the Alt-Text textbox
    And the Upload a valid figure file error is displayed below the Select file textbox

  @figures-limit @session @workflow-session
  Scenario: 14 - Validate Maximum Figures Limit
    Given I continue with the workflow session from Scenario 13
    When I click Add until 10 figures are displayed
    Then all 10 figure rows and their controls are displayed
    And the Add button for Figures is disabled

  @figures-delete @session @workflow-session
  Scenario: 15 - Validate deleting a Figure
    Given I continue with the workflow session from Scenario 14
    When I click the Figure 10 trash icon
    Then the Delete Figures confirmation popup is displayed
    And the single-Figure deletion warning is displayed
    And the Cancel and Delete buttons are displayed in the popup
    When I click Cancel in the Figure deletion popup
    Then the Delete Figures confirmation popup is closed
    And Figure 10 is not deleted
    When I click the Figure 10 trash icon
    Then the Delete Figures confirmation popup is displayed
    When I click Delete in the Figure deletion popup
    Then Figure 10 is successfully deleted

  @figures-bulk-delete @session @workflow-session
  Scenario: 16 - Validate bulk deleting selected Figures
    Given I continue with the workflow session from Scenario 15
    When I select all Figures
    Then all 9 Figure checkboxes are selected
    When I deselect Figures 1 and 2
    Then Figures 1 and 2 are unselected
    And Figures 3 through 9 remain selected
    When I click the Figures bulk-delete icon
    Then the Delete Figures confirmation popup is displayed
    And the seven-Figure deletion warning is displayed
    And the Cancel and Delete buttons are displayed in the popup
    When I click Cancel in the Figure deletion popup
    Then the Delete Figures confirmation popup is closed
    And Figures 3 through 9 remain selected and displayed
    When I click the Figures bulk-delete icon
    Then the Delete Figures confirmation popup is displayed
    And the seven-Figure deletion warning is displayed
    When I click Delete in the Figure deletion popup
    Then Figures 3 through 9 are successfully deleted
    And the 7 figures deleted successfully toast is displayed

  @figures-no-selection @session @workflow-session
  Scenario: 17 - Validate bulk deletion with no Figure selected
    Given I continue with the workflow session from Scenario 16
    Then no Figure checkbox is selected
    When I click the Figures bulk-delete icon
    Then the No figure selected toast is displayed

  @figures-content @session @workflow-session
  Scenario: 18 - Validate Figure content and composite sub-Figure
    Given I continue with the workflow session from Scenario 17
    When I enter figure 1 in the Figure 1 Caption textbox
    Then the numeric Figure caption error is displayed below the Figure 1 Caption textbox
    When I clear the Figure 1 Caption and enter fig 1
    Then the numeric Figure caption error is displayed below the Figure 1 Caption textbox
    When I enter the configured valid Figure 1 Caption
    Then the Figure 1 Caption is accepted without an error
    When I enter the configured Figure 1 Alt-Text
    Then the Figure 1 Alt-Text is accepted without an error
    When I upload the configured Figure 1 file
    Then the Figure 1 file is uploaded without an error
    When I enter the configured Figure 2 Caption and Alt-Text
    Then the Figure 2 Caption and Alt-Text are accepted without errors
    When I enable the Figure 2 Composite checkbox
    Then the Figure 2a row and all its controls are displayed
    When I enter the configured Figure 2a Caption and Alt-Text
    Then the Figure 2a Caption and Alt-Text are accepted without errors
    When I upload the configured Figure 2a file
    Then the Figure 2a file is uploaded without an error

  @tables-count @session @workflow-session
  Scenario: 19 - Validate Number of Tables
    Given I continue with the workflow session from Scenario 18
    When I click the Next button
    Then the Number of tables required error is displayed below the textbox
    When I enter 111 in the Number of Tables textbox
    Then the maximum 100 tables error is displayed below the textbox
    When I replace the Number of Tables value with 11
    Then 11 is accepted in Number of Tables without an error

  @words-count @session @workflow-session
  Scenario: 20 - Validate Number of Words and open Author Information
    Given I continue with the workflow session from Scenario 19
    When I click the Next button
    Then the Word count required error is displayed below the textbox
    When I enter 4545645657 in the Number of Words textbox
    Then the maximum 10000000 words error is displayed below the textbox
    When I replace the Number of Words value with 21
    Then 21 is accepted in Number of Words without an error
    When I click the Next button
    Then the Submission Information page displays Step 2 of 4
    And the Author Information heading is displayed
    And the Author Information guidance text is displayed

  @author-information @session @workflow-session
  Scenario: 21 - Validate Edit Author Information page controls
    Given I continue with the workflow session from Scenario 20
    When I click the Edit Authors button
    Then the Edit Author Information page is displayed
    And the Add New Author button is displayed
    And the Delete Author button is displayed and disabled
    And the author Filter by text and Incomplete Entries control are displayed
    And the author table Select All checkbox is displayed without selecting it
    And the author table displays the expected column headings
    And the submitting Author checkbox in the first row is disabled

  @author-bulk-delete @session @workflow-session
  Scenario: 22 - Validate bulk deleting co-authors
    Given I continue with the workflow session from Scenario 21
    When I select all Authors using the header checkbox
    Then all 3 co-author checkboxes are selected
    And the Delete Authors button is enabled for 3 Authors
    When I click the Delete Authors button
    Then the Delete Authors confirmation popup is displayed
    And the three-Author deletion warning is displayed
    And the Cancel and Delete buttons are displayed in the Author popup
    When I click Cancel in the Author deletion popup
    Then the Delete Authors confirmation popup is closed
    When I click the Delete Authors button
    Then the Delete Authors confirmation popup is displayed
    And the three-Author deletion warning is displayed
    When I click Delete in the Author deletion popup
    Then the 3 authors deleted successfully toast is displayed

  @author-add-dialog @session @workflow-session
  Scenario: 23 - Validate Add Author Information dialog controls
    Given I continue with the workflow session from Scenario 22
    When I click the Add New Author button
    Then the Add Author Information popup is displayed
    When I close the Add Author Information popup using X
    Then the Add Author Information popup is closed
    When I click the Add New Author button
    Then the Add Author Information popup is displayed
    And the Author name fields and placeholders are displayed
    And the Author Email and ORCID fields and placeholders are displayed
    And the Author Affiliation field and Add Affiliation link are displayed
    And the Author CRediT Contributions field and Add Contributions link are displayed
    And the Close and Save Changes buttons are displayed in the Add Author popup

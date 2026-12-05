@journal-manager
Feature: Journal Manager pre-production
  The author uses Journal Manager
  to access and submit manuscripts
  So that journal workflows can be validated before production

  @smoke
  Scenario: 1 - Validate the Journal Manager landing page contents
    Given the author opens the Journal Manager application
    Then the Journal Manager header logo is displayed
    And the Journal Manager title and tagline are displayed
    And the Sign In and Sign Up controls are displayed
    And the Journal Manager footer logo is displayed
    And the footer navigation links are displayed

  @login @session
  Scenario: 2 - Log in and land on the Home tab
    Given the author opens the Journal Manager application for login
    When the author clicks the Sign In control on the landing page
    And the author enters the configured username and password
    And the author submits the sign-in form
    Then the author is logged in to Journal Manager
    And the Home tab is selected by default

  @submission @session @workflow-session
  Scenario: 3 - Complete extraction and open Submission Information using the login session
    Given the author continues with the authenticated session from Scenario 2
    When the author clicks the Journal Index tab
    And the author selects the configured journal
    Then the Start Your Submission page is displayed
    When the author selects the configured manuscript type
    Then the configured article type is selected
    When the author selects the configured article language
    Then the configured article language is selected
    When the author uploads the configured manuscript
    And the author uploads the configured title page
    And the author clicks Continue on the submission page
    Then extraction starts and its progress is displayed
    And extraction reaches completion
    And the Next button is enabled
    When the author clicks the Next button
    Then the Submission Information page displays Step 1 of 4

  @title-validation @session @workflow-session
  Scenario: 4 - Validate the extracted title and title field boundaries
    Given the author continues with the Submission Information session from Scenario 3
    Then the extracted title matches the configured manuscript title
    When the author replaces the title with the configured valid boundary title
    Then no title validation error is displayed
    When the author replaces the title with the configured invalid boundary title
    Then the configured title length error is displayed
    When the author clears the title completely
    Then the configured required title error is displayed
    When the author enters the configured extracted title again
    Then the title matches the configured manuscript title

  @subtitle-validation @session @workflow-session
  Scenario: 5 - Validate subtitle field boundaries
    Given the author continues with the workflow session from Scenario 4
    When the author enters the configured subtitle
    Then no subtitle validation error is displayed
    When the author replaces the subtitle with the configured valid boundary subtitle
    Then no subtitle validation error is displayed
    When the author replaces the subtitle with the configured invalid boundary subtitle
    Then the configured subtitle length error is displayed
    When the author clears the subtitle completely
    And the author enters the configured final subtitle
    Then no subtitle validation error is displayed
    And the subtitle matches the configured final value

  @abstract-validation @session @workflow-session
  Scenario: 6 - Validate extracted Abstract and Abstract field boundaries
    Given the author continues with the workflow session from Scenario 5
    Then the extracted Abstract matches the configured manuscript Abstract
    When the author replaces the Abstract with the configured short valid value
    Then no Abstract validation error is displayed
    When the author replaces the Abstract with the configured maximum-length value
    Then no Abstract validation error is displayed
    When the author replaces the Abstract with the configured over-limit value
    Then the configured Abstract length error is displayed
    When the author clears the Abstract completely
    And the author restores the configured extracted Abstract
    Then no Abstract validation error is displayed
    And the Abstract matches the configured manuscript Abstract

  @keywords-validation @session @workflow-session
  Scenario: 7 - Validate extracted keywords and keyword rules
    Given the author continues with the workflow session from Scenario 6
    Then all configured extracted keyword chips are displayed
    When the author clears all keyword chips
    Then no keyword chips are displayed
    When the author clicks Next with no keywords
    Then the configured minimum-keywords error is displayed
    When the author adds each configured minimum-valid keyword
    Then each configured minimum-valid keyword chip is displayed
    And the minimum-keywords error is not displayed
    When the author submits the configured blank keyword
    Then an empty keyword chip is displayed
    And the configured blank-keyword error is displayed
    When the author removes the empty keyword chip
    Then the empty keyword chip is removed
    And no keyword validation error is displayed

  @reporting-guidelines @session @workflow-session
  Scenario: 8 - Validate Standard Reporting Guidelines and checklist uploads
    Given the author continues with the workflow session from Scenario 7
    Then both configured reporting-guideline choices are displayed
    When the author selects that reporting guidelines are not applicable
    Then the reporting-guidelines No choice is selected
    When the author confirms that the correct reporting guidelines were used
    Then the reporting-guidelines Yes choice is selected
    And the Upload Checklist field is displayed
    When the author uploads and remove every configured supported checklist file
    Then every supported checklist upload and removal is successful
    When the author uploads the configured oversized checklist file
    Then the configured file-size error is displayed
    When the author uploads the configured unsupported checklist file
    Then the configured unsupported-file error is displayed
    When the author uploads all configured final checklist files together
    Then all configured final checklist files are displayed

  @supplementary-files @session @workflow-session
  Scenario: 9 - Validate supplementary files for review
    Given the author continues with the workflow session from Scenario 8
    Then the Supplementary Files for review field is displayed
    When the author uploads and remove every configured supported supplementary file
    Then every supported supplementary upload and removal is successful
    When the author uploads the configured oversized supplementary file
    Then the configured supplementary file-size error is displayed
    When the author uploads all configured final supplementary files together
    Then all configured final supplementary files are displayed

  @supplementary-files-not-for-review @session @workflow-session
  Scenario: 10 - Validate supplementary files not for review
    Given the author continues with the workflow session from Scenario 9
    Then the Supplementary Files not for review field is displayed
    When the author uploads and remove every configured supported supplementary file not for review
    Then every supported supplementary upload and removal not for review is successful
    When the author uploads the configured oversized supplementary file not for review
    Then the configured supplementary file-size error not for review is displayed
    When the author uploads all configured final supplementary files not for review together
    Then all configured final supplementary files not for review are displayed

  @cover-letter @session @workflow-session
  Scenario: 11 - Validate Cover Letter uploads
    Given the author continues with the workflow session from Scenario 10
    Then the Cover Letter field is displayed
    When the author uploads and remove every configured supported Cover Letter file
    Then every supported Cover Letter upload and removal is successful
    When the author uploads the configured oversized Cover Letter file
    Then the configured Cover Letter file-size error is displayed
    When the author uploads the configured final Cover Letter file
    Then the configured final Cover Letter file is displayed

  @figures @session @workflow-session
  Scenario: 12 - Validate the Figures field layout
    Given the author continues with the workflow session from Scenario 11
    Then the Figures field is displayed
    When the author clicks Add Figures
    Then the Figure No. column is displayed
    And the Caption / Alt-Text column is displayed
    And the Composite column is displayed
    And the File column is displayed
    And the Figures trash icon is displayed
    And the Figures fields are properly aligned

  @figures-validation @session @workflow-session
  Scenario: 13 - Validate required Figure fields
    Given the author continues with the workflow session from Scenario 12
    When the author clicks the Next button
    Then the Please add valid caption error is displayed below the Caption textbox
    And the Please add valid Alt-Text error is displayed below the Alt-Text textbox
    And the Upload a valid figure file error is displayed below the Select file textbox

  @figures-limit @session @workflow-session
  Scenario: 14 - Validate Maximum Figures Limit
    Given the author continues with the workflow session from Scenario 13
    When the author clicks Add until 10 figures are displayed
    Then all 10 figure rows and their controls are displayed
    And the Add button for Figures is disabled

  @figures-delete @session @workflow-session
  Scenario: 15 - Validate deleting a Figure
    Given the author continues with the workflow session from Scenario 14
    When the author clicks the Figure 10 trash icon
    Then the Delete Figures confirmation popup is displayed
    And the single-Figure deletion warning is displayed
    And the Cancel and Delete buttons are displayed in the popup
    When the author clicks Cancel in the Figure deletion popup
    Then the Delete Figures confirmation popup is closed
    And Figure 10 is not deleted
    When the author clicks the Figure 10 trash icon
    Then the Delete Figures confirmation popup is displayed
    When the author clicks Delete in the Figure deletion popup
    Then Figure 10 is successfully deleted

  @figures-bulk-delete @session @workflow-session
  Scenario: 16 - Validate bulk deleting selected Figures
    Given the author continues with the workflow session from Scenario 15
    When the author selects all Figures
    Then all 9 Figure checkboxes are selected
    When the author deselects Figures 1 and 2
    Then Figures 1 and 2 are unselected
    And Figures 3 through 9 remain selected
    When the author clicks the Figures bulk-delete icon
    Then the Delete Figures confirmation popup is displayed
    And the seven-Figure deletion warning is displayed
    And the Cancel and Delete buttons are displayed in the popup
    When the author clicks Cancel in the Figure deletion popup
    Then the Delete Figures confirmation popup is closed
    And Figures 3 through 9 remain selected and displayed
    When the author clicks the Figures bulk-delete icon
    Then the Delete Figures confirmation popup is displayed
    And the seven-Figure deletion warning is displayed
    When the author clicks Delete in the Figure deletion popup
    Then Figures 3 through 9 are successfully deleted
    And the 7 figures deleted successfully toast is displayed

  @figures-no-selection @session @workflow-session
  Scenario: 17 - Validate bulk deletion with no Figure selected
    Given the author continues with the workflow session from Scenario 16
    Then no Figure checkbox is selected
    When the author clicks the Figures bulk-delete icon
    Then the No figure selected toast is displayed

  @figures-content @session @workflow-session
  Scenario: 18 - Validate Figure content and composite sub-Figure
    Given the author continues with the workflow session from Scenario 17
    When the author enters figure 1 in the Figure 1 Caption textbox
    Then the numeric Figure caption error is displayed below the Figure 1 Caption textbox
    When the author clears the Figure 1 Caption and enter fig 1
    Then the numeric Figure caption error is displayed below the Figure 1 Caption textbox
    When the author enters the configured valid Figure 1 Caption
    Then the Figure 1 Caption is accepted without an error
    When the author enters the configured Figure 1 Alt-Text
    Then the Figure 1 Alt-Text is accepted without an error
    When the author uploads the configured Figure 1 file
    Then the Figure 1 file is uploaded without an error
    When the author enters the configured Figure 2 Caption and Alt-Text
    Then the Figure 2 Caption and Alt-Text are accepted without errors
    When the author enables the Figure 2 Composite checkbox
    Then the Figure 2a row and all its controls are displayed
    When the author enters the configured Figure 2a Caption and Alt-Text
    Then the Figure 2a Caption and Alt-Text are accepted without errors
    When the author uploads the configured Figure 2a file
    Then the Figure 2a file is uploaded without an error

  @tables-count @session @workflow-session
  Scenario: 19 - Validate Number of Tables
    Given the author continues with the workflow session from Scenario 18
    When the author clicks the Next button
    Then the Number of tables required error is displayed below the textbox
    When the author enters 111 in the Number of Tables textbox
    Then the maximum 100 tables error is displayed below the textbox
    When the author replaces the Number of Tables value with 11
    Then 11 is accepted in Number of Tables without an error

  @words-count @session @workflow-session
  Scenario: 20 - Validate Number of Words and open Author Information
    Given the author continues with the workflow session from Scenario 19
    When the author clicks the Next button
    Then the Word count required error is displayed below the textbox
    When the author enters 4545645657 in the Number of Words textbox
    Then the maximum 10000000 words error is displayed below the textbox
    When the author replaces the Number of Words value with 21
    Then 21 is accepted in Number of Words without an error
    When the author clicks the Next button
    Then the Submission Information page displays Step 2 of 4
    And the Author Information heading is displayed
    And the Author Information guidance text is displayed

  @author-information @session @workflow-session
  Scenario: 21 - Validate Edit Author Information page controls
    Given the author continues with the workflow session from Scenario 20
    When the author clicks the Edit Authors button
    Then the Edit Author Information page is displayed
    And the Add New Author button is displayed
    And the Delete Author button is displayed and disabled
    And the author Filter by text and Incomplete Entries control are displayed
    And the author table Select All checkbox is displayed without selecting it
    And the author table displays the expected column headings
    And the submitting Author checkbox in the first row is disabled

  @author-bulk-delete @session @workflow-session
  Scenario: 22 - Validate bulk deleting co-authors
    Given the author continues with the workflow session from Scenario 21
    When the author selects all Authors using the header checkbox
    Then all 3 co-author checkboxes are selected
    And the Delete Authors button is enabled for 3 Authors
    When the author clicks the Delete Authors button
    Then the Delete Authors confirmation popup is displayed
    And the three-Author deletion warning is displayed
    And the Cancel and Delete buttons are displayed in the Author popup
    When the author clicks Cancel in the Author deletion popup
    Then the Delete Authors confirmation popup is closed
    When the author clicks the Delete Authors button
    Then the Delete Authors confirmation popup is displayed
    And the three-Author deletion warning is displayed
    When the author clicks Delete in the Author deletion popup
    Then the 3 authors deleted successfully toast is displayed

  @author-add-dialog @session @workflow-session
  Scenario: 23 - Validate Add Author Information dialog controls
    Given the author continues with the workflow session from Scenario 22
    When the author clicks the Add New Author button
    Then the Add Author Information popup is displayed
    When the author closes the Add Author Information popup using X
    Then the Add Author Information popup is closed
    When the author clicks the Add New Author button
    Then the Add Author Information popup is displayed
    And the Author name fields and placeholders are displayed
    And the Author Email and ORCID fields and placeholders are displayed
    And the Author Affiliation field and Add Affiliation link are displayed
    And the Author CRediT Contributions field and Add Contributions link are displayed
    And the Close and Save Changes buttons are displayed in the Add Author popup

  @author-required-validation @session @workflow-session
  Scenario: 24 - Validate required fields in Add Author Information
    Given the author continues with the workflow session from Scenario 23
    And the required Author textboxes are empty
    When the author clicks Save Changes in the Add Author popup
    Then the First name is required error is displayed below the First Name textbox
    And the Last name is required error is displayed below the Last Name textbox
    And the Email is required error is displayed below the Email textbox
    And the Affiliation is required error is displayed below the Add Affiliation link

  @author-email-validation @session @workflow-session
  Scenario: 25 - Validate duplicate and formatted Author email addresses
    Given the author continues with the workflow session from Scenario 24
    When the author enters "Hermione" in the Author "firstName" textbox
    And the author enters "Granger" in the Author "lastName" textbox
    And the author enters "anshu.k@morressier.com" in the Author "email" textbox
    And the author clicks Save Changes in the Add Author popup
    Then the Author email error "This email is already used by another author" is displayed below the textbox
    When the author enters "anshu@gmail.com" in the Author "email" textbox
    Then no Author email validation error is displayed
    When the author enters "anshu.kumar@gmail.com" in the Author "email" textbox
    Then no Author email validation error is displayed
    When the author enters "anshu123@gmail.com" in the Author "email" textbox
    Then no Author email validation error is displayed
    When the author enters "123456@gmail.com" in the Author "email" textbox
    Then no Author email validation error is displayed
    When the author enters "anshu_kumar@gmail.com" in the Author "email" textbox
    Then no Author email validation error is displayed
    When the author enters "anshu-kumar@gmail.com" in the Author "email" textbox
    Then no Author email validation error is displayed
    When the author enters "anshu+test@gmail.com" in the Author "email" textbox
    Then no Author email validation error is displayed
    When the author enters "anshu.kumar+qa@gmail.com" in the Author "email" textbox
    Then no Author email validation error is displayed
    When the author enters "user@test-domain.com" in the Author "email" textbox
    Then no Author email validation error is displayed
    When the author enters "user@mail.example.com" in the Author "email" textbox
    Then no Author email validation error is displayed
    When the author enters "user@test.mail.example.com" in the Author "email" textbox
    Then no Author email validation error is displayed
    When the author enters "user@example.in" in the Author "email" textbox
    Then no Author email validation error is displayed
    When the author enters "user@example.technology" in the Author "email" textbox
    Then no Author email validation error is displayed
    When the author enters "ANSHU@GMAIL.COM" in the Author "email" textbox
    Then no Author email validation error is displayed
    When the author enters "anshugmail.com" in the Author "email" textbox
    Then the Author email error "Please enter a valid email address" is displayed below the textbox
    When the author enters "@gmail.com" in the Author "email" textbox
    Then the Author email error "Please enter a valid email address" is displayed below the textbox
    When the author enters "anshu@" in the Author "email" textbox
    Then the Author email error "Please enter a valid email address" is displayed below the textbox
    When the author enters "anshu@@gmail.com" in the Author "email" textbox
    Then the Author email error "Please enter a valid email address" is displayed below the textbox
    When the author enters "anshu kumar@gmail.com" in the Author "email" textbox
    Then the Author email error "Please enter a valid email address" is displayed below the textbox
    When the author enters "anshu@ gmail.com" in the Author "email" textbox
    Then the Author email error "Please enter a valid email address" is displayed below the textbox
    When the author enters "<anshu@gmail.com>" in the Author "email" textbox
    Then the Author email error "Please enter a valid email address" is displayed below the textbox
    When the author enters "user@test.mail.example.com" in the Author "email" textbox
    Then no Author email validation error is displayed

  @author-orcid-validation @session @workflow-session
  Scenario: 26 - Validate Author ORCID and clear it before saving
    Given the author continues with the workflow session from Scenario 25
    When the author enters "0000-0002-1825-009" in the Author "orcid" textbox
    Then the invalid Author ORCID error is displayed below the textbox
    When the author enters "0000-0002-1825-00971" in the Author "orcid" textbox
    Then the invalid Author ORCID error is displayed below the textbox
    When the author enters "0000-000X-1694-2332" in the Author "orcid" textbox
    Then the invalid Author ORCID error is displayed below the textbox
    When the author enters "0000-0001-5109-3700" in the Author "orcid" textbox
    Then the Author ORCID verification success is displayed below the textbox
    When the author enters "" in the Author "orcid" textbox

  @author-affiliation @session @workflow-session
  Scenario: 27 - Validate Add Affiliation controls and select a Ringgold organization
    Given the author continues with the workflow session from Scenario 26
    When the author clicks Add Affiliation in the Add Author popup
    Then the Add Affiliation popup and guidance are displayed
    And the affiliation search textbox and minimum-length error are displayed
    And the affiliation Cancel and X controls are displayed and Add Affiliation is disabled
    When the author searches affiliations for "set"
    And the author selects the Ringgold organization "102nd Intelligence Wing Massachusetts Air National Guard"
    Then the Add Affiliation confirmation button is enabled
    When the author confirms the selected Author affiliation
    Then the selected affiliation is displayed in the Add Author popup

  @author-save @session @workflow-session
  Scenario: 28 - Select contributions and save Hermione Granger as a co-author
    Given the author continues with the workflow session from Scenario 27
    When the author clicks Add Contributions in the Add Author popup
    And the author selects the Author contribution "Data curation"
    And the author selects the Author contribution "Investigation"
    And the author unselects the Author contribution "Investigation"
    And the author applies the Author contributions
    And the author clicks Save Changes in the Add Author popup
    Then Hermione Granger is added with the expected email affiliation and contributions

  @author-duplicate-email @session @workflow-session
  Scenario: 29 - Detect case-insensitive duplicate Author emails and block progression
    Given the author continues with the workflow session from Scenario 28
    When the author clicks the Add New Author button
    And the author enters "Hermione" in the Author "firstName" textbox
    And the author enters "Granger" in the Author "lastName" textbox
    And the author enters "user@test.mail.example.coM" in the Author "email" textbox
    And the author clicks Add Affiliation in the Add Author popup
    And the author searches affiliations for "set"
    And the author selects the Ringgold organization "102nd Intelligence Wing Massachusetts Air National Guard"
    And the author confirms the selected Author affiliation
    And the author clicks Save Changes in the Add Author popup
    Then the third Author row contains Hermione Granger with the case-variant email
    And the Duplicate emails found banner is displayed
    When the author clicks Save Changes on the Edit Author Information page
    Then the Missing Author Information banner reports 2 duplicated-email authors
    When the author clicks the Next button
    Then the author remains on Author Information with duplicate emails blocking progression

  @author-duplicate-delete @session @workflow-session
  Scenario: 30 - Click the third Author trash icon
    Given the author continues with the workflow session from Scenario 29
    When the author clicks the Edit Authors button
    Then the Edit Author Information page is displayed
    When the author clicks the third Author trash icon

  @author-manual-affiliation @session @workflow-session
  Scenario: 31 - Add John Snow with a manual affiliation as Author 3
    Given the author continues with the workflow session from Scenario 30
    When the author clicks the Add New Author button
    And the author enters "John" in the Author "firstName" textbox
    And the author enters "Snow" in the Author "lastName" textbox
    And the author enters "kumar999anshu@gmail.com" in the Author "email" textbox
    And the author clicks Add Affiliation in the Add Author popup
    Then the Add Affiliation popup and guidance are displayed
    When the author searches affiliations for "Testing"
    And the author clicks Add Affiliation Manually after the search results load
    Then the manual affiliation fields placeholders and controls are displayed
    And the manual affiliation Organization Name and City textboxes are empty
    When the author clicks Add Affiliation with the required manual fields empty
    Then the manual affiliation "Organization Name" error "Please enter an organization name." is displayed below the textbox
    And the manual affiliation "City" error "Please enter a city." is displayed below the textbox
    When the author enters "Morressier" in the manual affiliation "Organization Name" textbox
    And the author enters "Berlin" in the manual affiliation "City" textbox
    And the author opens the affiliation country dropdown
    Then the affiliation country list is displayed
    When the author searches the affiliation countries for "Germany"
    And the author selects the affiliation country "Germany"
    Then the affiliation country "Germany" is selected
    When the author enters "814133" in the manual affiliation "Postal Code" textbox
    And the author confirms the selected Author affiliation
    Then the Morressier manual affiliation is displayed in the Add Author popup
    When the author clicks Save Changes in the Add Author popup
    Then John Snow is added as Author 3 with the manual affiliation

  @author-edit-name @session @workflow-session
  Scenario: 32 - Edit Author 3 to Harry James Potter and save changes
    Given the author continues with the workflow session from Scenario 31
    When the author clicks the third Author edit icon
    Then the Edit Author Information popup displays John Snow's saved details
    When the author replaces the edited Author "firstName" with "Harry"
    And the author replaces the edited Author "middleName" with "James"
    And the author replaces the edited Author "lastName" with "Potter"
    And the author clicks Save Changes in the Edit Author popup
    Then Harry James Potter is displayed as Author 3 with the existing details
    When the author clicks Save Changes on the Edit Author Information page
    Then the Changes saved toast is displayed

  @corresponding-author @session @workflow-session
  Scenario: 33 - Change the Corresponding Author and open Submission Preferences
    Given the author continues with the workflow session from Scenario 32
    Then the Submission Management heading and description are displayed
    And both management roles display Anshu kumar with the expected details and Edit states
    When the author clicks Edit for the Corresponding Author
    Then the Edit Corresponding Author confirmation contents are displayed
    When the author clicks "Close" in the Corresponding Author confirmation
    Then the Corresponding Author confirmation is closed
    When the author clicks Edit for the Corresponding Author
    Then the Edit Corresponding Author confirmation contents are displayed
    When the author clicks "Cancel" in the Corresponding Author confirmation
    Then the Corresponding Author confirmation is closed
    When the author clicks Edit for the Corresponding Author
    Then the Edit Corresponding Author confirmation contents are displayed
    When the author clicks "Edit" in the Corresponding Author confirmation
    And the author selects Harry Potter as the Corresponding Author
    And the author saves the Corresponding Author selection
    Then Harry James Potter is displayed as the Corresponding Author
    When the author clicks the Edit Authors button
    And the author clicks the third Author edit icon for Harry James Potter
    Then the Corresponding Author popup displays locked author details
    When the author closes the Edit Author popup using its Close button
    Then the Edit Author popup is closed
    When the author closes the Edit Author Information page
    And the author clicks the Next button
    Then Step 3 Submission Preferences and its guidance are displayed

  @recommended-reviewer-choice-required @session @workflow-session
  Scenario: 34 - Require a recommended reviewer choice before continuing from Step 3
    Given the author continues with the workflow session from Scenario 33
    And neither recommended reviewer option is selected
    When the author clicks the Next button
    Then the recommended reviewer choice required error is displayed below its question

  @recommended-reviewers @session @workflow-session
  Scenario: 35 - Validate recommended reviewer question and options
    Given the author continues with the workflow session from Scenario 34
    Then the recommended reviewers question is displayed
    And the recommended reviewers guidance is displayed
    And the recommended reviewers Yes and No options are displayed

  @recommended-reviewers-validation @session @workflow-session
  Scenario: 36 - Validate reviewer choice and required recommended reviewer fields
    Given the author continues with the workflow session from Scenario 35
    And neither recommended reviewer option is selected
    When the author clicks the Next button
    Then the recommended reviewer choice required error is displayed
    When the author selects the recommended reviewers "No" option
    Then No is selected without additional reviewer fields or section errors
    When the author selects the recommended reviewers "Yes" option
    Then Yes is selected and the Recommended Reviewers form is displayed
    And the recommended reviewer fields labels placeholders and guidance are displayed
    And the Delete Reviewer and Add another Reviewer controls are displayed
    When the author clicks the Next button
    Then the recommended reviewer "firstName" error "First name is required" is displayed below its textbox
    And the recommended reviewer "lastName" error "Last name is required" is displayed below its textbox
    And the recommended reviewer "email" error "Professional Email is required" is displayed below its textbox
    And the recommended reviewer "affiliation" error "Affiliation is required" is displayed below its textbox
    And the recommended reviewer "reason" error "Please enter your reason" is displayed below its textbox

  @recommended-reviewers-limit @session @workflow-session
  Scenario: 37 - Validate the five-reviewer limit and delete added reviewers
    Given the author continues with the workflow session from Scenario 36
    Then 1 recommended reviewer sections are displayed
    When the author clicks Add another Reviewer
    Then 2 recommended reviewer sections are displayed
    And recommended reviewer 2 displays all fields and its Delete Reviewer control
    When the author clicks Add another Reviewer
    Then 3 recommended reviewer sections are displayed
    And recommended reviewer 3 displays all fields and its Delete Reviewer control
    When the author clicks Add another Reviewer
    Then 4 recommended reviewer sections are displayed
    And recommended reviewer 4 displays all fields and its Delete Reviewer control
    When the author clicks Add another Reviewer
    Then 5 recommended reviewer sections are displayed
    And recommended reviewer 5 displays all fields and its Delete Reviewer control
    And Add another Reviewer is disabled
    When the author deletes recommended reviewer 5
    Then recommended reviewer 5 is removed and the preceding sections remain
    And Add another Reviewer is enabled
    When the author deletes recommended reviewer 4
    Then recommended reviewer 4 is removed and the preceding sections remain
    And Add another Reviewer is enabled
    When the author deletes recommended reviewer 3
    Then recommended reviewer 3 is removed and the preceding sections remain
    And Add another Reviewer is enabled
    When the author deletes recommended reviewer 2
    Then recommended reviewer 2 is removed and the preceding sections remain
    And Add another Reviewer is enabled

  @recommended-reviewer-conflicts @session @workflow-session
  Scenario: 38 - Validate reviewer author conflicts and manual affiliation warnings then clear the reviewer
    Given the author continues with the workflow session from Scenario 37
    When the author enters "Anshu" in the recommended reviewer "firstName" textbox
    And the author enters "Kumar" in the recommended reviewer "lastName" textbox
    And the author enters "anshu.k@morressier.com" in the recommended reviewer "email" textbox
    Then the recommended reviewer author-match error is displayed below Professional Email
    When the author searches for and selects the conflicting reviewer organisation "Aaa Trans World Express Inc"
    Then the recommended reviewer "affiliation" error "Reviewer affiliation matches an author's" is displayed below its textbox
    When the author reopens the reviewer affiliation results and clicks Add Affiliation Manually
    Then the reviewer Affiliated Country dropdown is displayed and enabled
    When the author searches reviewer countries for "United kingdom" and selects "United Kingdom"
    Then the reviewer similar-affiliation warning is displayed within two seconds of country selection
    When the author deletes recommended reviewer 1
    Then all remaining recommended reviewer fields are cleared

  @recommended-reviewers-no @session @workflow-session
  Scenario: 39 - Hide Recommended Reviewers when No is selected
    Given the author continues with the workflow session from Scenario 38
    When the author selects the recommended reviewers "No" option
    Then No is selected without additional reviewer fields or section errors

  @recommended-reviewer-details @session @workflow-session
  Scenario: 40 - Validate recommended reviewer author conflict and complete reviewer details
    Given the author continues with the workflow session from Scenario 39
    When the author selects the recommended reviewers "Yes" option
    Then Yes is selected and the Recommended Reviewers form is displayed
    When the author enters "Asha  " in the recommended reviewer "firstName" textbox
    And the author enters "V" in the recommended reviewer "lastName" textbox
    And the author enters "user@test.mail.example.com" in the recommended reviewer "email" textbox
    Then the recommended reviewer author-match error is displayed below Professional Email
    When the author clears the recommended reviewer Professional Email textbox
    And the author enters "asha.v@morressier.com" in the recommended reviewer "email" textbox
    And the author searches for and selects Google Beijing Institute for the recommended reviewer
    And the author enters "This is an experienced reviewer." in the recommended reviewer "reason" textbox
    Then no recommended reviewer validation message is displayed below the Reason textbox

  @recommended-reviewer-manual-affiliation @session @workflow-session
  Scenario: 41 - Add a second recommended reviewer with a manual affiliation
    Given the author continues with the workflow session from Scenario 40
    When the author clicks Add another Reviewer
    Then 2 recommended reviewer sections are displayed
    And recommended reviewer 2 displays all fields and its Delete Reviewer control
    When the author enters "Vidya" in recommended reviewer 2 "firstName" textbox
    And the author enters "P" in recommended reviewer 2 "lastName" textbox
    And the author enters "vidya.p@molecularconnections.com" in recommended reviewer 2 "email" textbox
    And the author searches for "Herzliya, Tel Aviv District, IL" and adds a manual affiliation for recommended reviewer 2
    Then recommended reviewer 2 Affiliated Country dropdown is displayed and enabled
    When the author selects "Afghanistan" from recommended reviewer 2 country list
    And the author enters "The manuscript contributes to the field but requires clarification of key aspects and a more comprehensive discussion of the results. Addressing these concerns will improve its scientific merit." in recommended reviewer 2 "reason" textbox

  @opposed-reviewers-validation @session @workflow-session
  Scenario: 42 - Validate opposed reviewer question and required choice
    Given the author continues with the workflow session from Scenario 41
    Then the opposed reviewers question and required asterisk are displayed
    And the opposed reviewers guidance is displayed
    And the opposed reviewers Yes and No options are displayed and unselected
    When the author clicks the Next button
    Then the opposed reviewer choice required error is displayed below the No option

  @opposed-reviewer-form @session @workflow-session
  Scenario: 43 - Validate the Opposed Reviewers form after selecting Yes
    Given the author continues with the workflow session from Scenario 42
    When the author selects Yes for opposed reviewers
    Then the Opposed Reviewers heading is displayed
    And the opposed reviewer required fields and placeholders are displayed
    And the opposed reviewer email and affiliation guidance are displayed
    And the opposed reviewer reason label guidance and textbox are displayed
    And the opposed reviewer Delete Reviewer and Add another Reviewer controls are displayed

  @opposed-reviewer-required-fields @session @workflow-session
  Scenario: 44 - Validate required opposed reviewer fields
    Given the author continues with the workflow session from Scenario 43
    And the required opposed reviewer textboxes are empty
    When the author clicks the Next button
    Then the opposed reviewer "firstName" error "First name is required" is displayed below its textbox
    And the opposed reviewer "lastName" error "Last name is required" is displayed below its textbox
    And the opposed reviewer "email" error "Professional Email is required" is displayed below its textbox
    And the opposed reviewer "affiliation" error "Affiliation is required" is displayed below its textbox

  @opposed-reviewer-add @session @workflow-session
  Scenario: 45 - Add a second opposed reviewer and validate its fields
    Given the author continues with the workflow session from Scenario 44
    When the author clicks Add another Reviewer for opposed reviewers
    Then 2 opposed reviewer sections are displayed
    And opposed reviewer 2 required fields and placeholders are displayed
    And opposed reviewer 2 email and affiliation guidance are displayed
    And opposed reviewer 2 reason label guidance and textbox are displayed
    And opposed reviewer 2 textboxes are empty and its Delete Reviewer control is displayed

  @opposed-reviewer-second-required-fields @session @workflow-session
  Scenario: 46 - Validate required fields for the second opposed reviewer
    Given the author continues with the workflow session from Scenario 45
    And opposed reviewer 2 required textboxes are empty
    When the author clicks the Next button
    Then opposed reviewer 2 "firstName" error "First name is required" is displayed below its textbox
    And opposed reviewer 2 "lastName" error "Last name is required" is displayed below its textbox
    And opposed reviewer 2 "email" error "Professional Email is required" is displayed below its textbox
    And opposed reviewer 2 "affiliation" error "Affiliation is required" is displayed below its textbox

  @opposed-reviewer-add-third @session @workflow-session
  Scenario: 47 - Add a third opposed reviewer and validate its fields
    Given the author continues with the workflow session from Scenario 46
    When the author clicks Add another Reviewer for opposed reviewers
    Then 3 opposed reviewer sections are displayed
    And opposed reviewer 3 required fields and placeholders are displayed
    And opposed reviewer 3 email and affiliation guidance are displayed
    And opposed reviewer 3 reason label guidance and textbox are displayed
    And opposed reviewer 3 textboxes are empty and its Delete Reviewer control is displayed

  @opposed-reviewer-third-required-fields @session @workflow-session
  Scenario: 48 - Validate required fields for the third opposed reviewer
    Given the author continues with the workflow session from Scenario 47
    And opposed reviewer 3 required textboxes are empty
    When the author clicks the Next button
    Then opposed reviewer 3 "firstName" error "First name is required" is displayed below its textbox
    And opposed reviewer 3 "lastName" error "Last name is required" is displayed below its textbox
    And opposed reviewer 3 "email" error "Professional Email is required" is displayed below its textbox
    And opposed reviewer 3 "affiliation" error "Affiliation is required" is displayed below its textbox

  @opposed-reviewer-add-fourth @session @workflow-session
  Scenario: 49 - Add a fourth opposed reviewer and validate its fields
    Given the author continues with the workflow session from Scenario 48
    When the author clicks Add another Reviewer for opposed reviewers
    Then 4 opposed reviewer sections are displayed
    And opposed reviewer 4 required fields and placeholders are displayed
    And opposed reviewer 4 email and affiliation guidance are displayed
    And opposed reviewer 4 reason label guidance and textbox are displayed
    And opposed reviewer 4 textboxes are empty and its Delete Reviewer control is displayed

  @opposed-reviewer-fourth-required-fields @session @workflow-session
  Scenario: 50 - Validate required fields for the fourth opposed reviewer
    Given the author continues with the workflow session from Scenario 49
    And opposed reviewer 4 required textboxes are empty
    When the author clicks the Next button
    Then opposed reviewer 4 "firstName" error "First name is required" is displayed below its textbox
    And opposed reviewer 4 "lastName" error "Last name is required" is displayed below its textbox
    And opposed reviewer 4 "email" error "Professional Email is required" is displayed below its textbox
    And opposed reviewer 4 "affiliation" error "Affiliation is required" is displayed below its textbox

  @opposed-reviewer-add-fifth @session @workflow-session
  Scenario: 51 - Add a fifth opposed reviewer and validate its fields
    Given the author continues with the workflow session from Scenario 50
    When the author clicks Add another Reviewer for opposed reviewers
    Then 5 opposed reviewer sections are displayed
    And opposed reviewer 5 required fields and placeholders are displayed
    And opposed reviewer 5 email and affiliation guidance are displayed
    And opposed reviewer 5 reason label guidance and textbox are displayed
    And opposed reviewer 5 textboxes are empty and its Delete Reviewer control is displayed

  @opposed-reviewer-fifth-required-fields @session @workflow-session
  Scenario: 52 - Validate required fields for the fifth opposed reviewer
    Given the author continues with the workflow session from Scenario 51
    And opposed reviewer 5 required textboxes are empty
    When the author clicks the Next button
    Then opposed reviewer 5 "firstName" error "First name is required" is displayed below its textbox
    And opposed reviewer 5 "lastName" error "Last name is required" is displayed below its textbox
    And opposed reviewer 5 "email" error "Professional Email is required" is displayed below its textbox
    And opposed reviewer 5 "affiliation" error "Affiliation is required" is displayed below its textbox

  @opposed-reviewer-limit @session @workflow-session
  Scenario: 53 - Disable adding opposed reviewers at the five reviewer limit
    Given the author continues with the workflow session from Scenario 52
    Then 5 opposed reviewer sections are displayed
    And Add another Reviewer for opposed reviewers is disabled

  @opposed-reviewer-delete @session @workflow-session
  Scenario: 54 - Delete opposed reviewers five through two and restore the Add control
    Given the author continues with the workflow session from Scenario 53
    When the author deletes opposed reviewer 5
    Then opposed reviewer 5 is removed and the preceding sections remain
    And Add another Reviewer for opposed reviewers is enabled
    When the author deletes opposed reviewer 4
    Then opposed reviewer 4 is removed and the preceding sections remain
    And Add another Reviewer for opposed reviewers is enabled
    When the author deletes opposed reviewer 3
    Then opposed reviewer 3 is removed and the preceding sections remain
    And Add another Reviewer for opposed reviewers is enabled
    When the author deletes opposed reviewer 2
    Then opposed reviewer 2 is removed and the preceding sections remain
    And Add another Reviewer for opposed reviewers is enabled

  @opposed-reviewer-conflicts @session @workflow-session
  Scenario: 55 - Validate opposed reviewer author conflict and clear the reviewer
    Given the author continues with the workflow session from Scenario 54
    When the author enters "Anshu" in the opposed reviewer "firstName" textbox
    And the author enters "Kumar" in the opposed reviewer "lastName" textbox
    And the author enters "anshu.k@morressier.com" in the opposed reviewer "email" textbox
    Then the opposed reviewer author-match error is displayed below Professional Email
    When the author deletes opposed reviewer 1
    Then all remaining opposed reviewer fields are cleared

  @opposed-reviewers-no @session @workflow-session
  Scenario: 56 - Hide Opposed Reviewers when No is selected
    Given the author continues with the workflow session from Scenario 55
    When the author selects the opposed reviewers "No" option
    Then No is selected without additional opposed reviewer fields or section errors

  @opposed-reviewer-details @session @workflow-session
  Scenario: 57 - Validate opposed reviewer author conflict and complete reviewer details
    Given the author continues with the workflow session from Scenario 56
    When the author selects the opposed reviewers "Yes" option
    Then Yes is selected and the Opposed Reviewers form is displayed
    When the author enters "Preethi" in the opposed reviewer "firstName" textbox
    And the author enters "S" in the opposed reviewer "lastName" textbox
    And the author enters "user@test.mail.example.com" in the opposed reviewer "email" textbox
    Then the opposed reviewer author-match error is displayed below Professional Email
    When the author clears the opposed reviewer Professional Email textbox
    And the author enters "preethi.s@morressier.com" in the opposed reviewer "email" textbox
    And the author searches for and selects "Google Beijing Institute" in the opposed reviewer Affiliated Organisation field
    And the author enters "This reviewer has a potential conflict of interest." in the opposed reviewer "reason" textbox
    Then no opposed reviewer validation message is displayed below the Reason For Opposition textbox
    When the author clicks Add another Opposed Reviewer
    Then 2 opposed reviewer sections are displayed
    And opposed reviewer 2 displays all fields and its Delete Reviewer control
    When the author enters "Bharath" in opposed reviewer 2 "firstName" textbox
    And the author enters "M" in opposed reviewer 2 "lastName" textbox
    And the author enters "bharath.m@molecularconnections.com" in opposed reviewer 2 "email" textbox
    And the author searches for "Herzliya, Tel Aviv District, IL" and adds a manual affiliation for opposed reviewer 2
    Then opposed reviewer 2 Affiliated Country dropdown is displayed and enabled
    When the author selects "Afghanistan" from opposed reviewer 2 country list
    And the author enters "The reviewer has previously collaborated with the authors and may have a potential conflict of interest." in opposed reviewer 2 "Reason for opposing reviewer" textbox

  @funding-information @session @workflow-session
  Scenario: 58 - Validate Funding Information heading guidance and options
    Given the author continues with the workflow session from Scenario 57
    Then the Funding Information required heading guidance and options are displayed

  @funding-no-funding @session @workflow-session
  Scenario: 59 - Select No funding without additional fields or errors
    Given the author continues with the workflow session from Scenario 58
    When the author selects the funding "No funding" option
    Then No funding is selected without additional funding fields or errors

  @funding-externally-funded @session @workflow-session
  Scenario: 60 - Display the externally funded Funder List and controls
    Given the author continues with the workflow session from Scenario 59
    When the author selects the funding "Externally funded" option
    Then the Funder List required Funder field guidance search and controls are displayed

  @funding-add-required @session @workflow-session
  Scenario: 61 - Require a funding body before adding another funder
    Given the author continues with the workflow session from Scenario 60
    And the first funder search textbox is empty
    When the author clicks Add another funder
    Then Funding Body is required is displayed below the first funder search textbox

  @funding-next-required @session @workflow-session
  Scenario: 62 - Require a funding body on Next after resetting the funding choice
    Given the author continues with the workflow session from Scenario 61
    When the author selects the funding "No funding" option
    Then No funding is selected without additional funding fields or errors
    When the author selects the funding "Externally funded" option
    Then the first funder search textbox is empty
    When the author clicks the Next button
    Then Funding Body is required is displayed below the first funder search textbox

  @funding-details @session @workflow-session
  Scenario: 63 - Add verified and unverified funders with grant numbers and delete an extra funder
    Given the author continues with the workflow session from Scenario 62
    When the author searches for "Gov " in funder 1
    And the author selects "Arizona Governor's Office of Highway Safety" from funder 1 results
    Then funder 1 displays the selected name "Arizona Governor's Office of Highway Safety"
    And funder 1 displays the Grant or Award Numbers field and guidance
    When the author adds these grant numbers to funder 1 using Enter:
      | R01GM123456 |
      | R21CA654321 |
      | U01AI987654 |
      | P30DK112233 |
      | K99HL445566 |
    Then funder 1 displays these grant number chips:
      | R01GM123456 |
      | R21CA654321 |
      | U01AI987654 |
      | P30DK112233 |
      | K99HL445566 |
    When the author clicks Add another funder
    Then 2 funder sections are displayed
    When the author searches for "This is not valid funder" in funder 2
    Then funder 2 offers Add as unverified Funder after search completes
    When the author adds funder 2 as an unverified Funder
    Then funder 2 displays the selected name "This is not valid funder"
    When the author clicks Add another funder
    Then 3 funder sections are displayed
    When the author deletes funder 3
    Then 2 funder sections are displayed
    And no funding validation message is displayed

  @conflict-of-interest @conflict-of-interest-layout @session @workflow-session
  Scenario: 64 - Validate Conflict of Interest heading guidance and options
    Given the author continues with the workflow session from Scenario 63
    Then the Conflict of Interest field is displayed
    And neither Conflict of Interest option is selected

  @conflict-of-interest @conflict-of-interest-choice-required @session @workflow-session
  Scenario: 65 - Require a Conflict of Interest choice on Next
    Given the author continues with the workflow session from Scenario 64
    And the Conflict of Interest field is displayed
    And neither Conflict of Interest option is selected
    When the author clicks the Next button
    Then the Conflict of Interest choice error is displayed below No

  @conflict-of-interest @conflict-of-interest-no @session @workflow-session
  Scenario: 66 - Hide Conflict of Interest details when No is selected
    Given the author continues with the workflow session from Scenario 65
    And the Conflict of Interest field is displayed
    When the author selects the Conflict of Interest "No" option
    Then the Conflict of Interest "No" option is selected and the other option is deselected
    And the If so please state field and textbox are hidden

  @conflict-of-interest @conflict-of-interest-yes @session @workflow-session
  Scenario: 67 - Display mandatory Conflict of Interest details when Yes is selected
    Given the author continues with the workflow session from Scenario 66
    And the Conflict of Interest field is displayed
    When the author selects the Conflict of Interest "Yes" option
    Then the Conflict of Interest "Yes" option is selected and the other option is deselected
    And the mandatory If so please state field has an enabled textbox with the expected placeholder

  @conflict-of-interest @conflict-of-interest-details-required @session @workflow-session
  Scenario: 68 - Require Conflict of Interest details on Next
    Given the author continues with the workflow session from Scenario 67
    And the Conflict of Interest "Yes" option is selected and the other option is deselected
    And the Conflict of Interest textbox is empty
    When the author clicks the Next button
    Then Conflict of Interest is required is displayed below the details textbox

  @conflict-of-interest @conflict-of-interest-change-to-no @session @workflow-session
  Scenario: 69 - Hide entered Conflict of Interest details when changing to No
    Given the author continues with the workflow session from Scenario 68
    And the Conflict of Interest "Yes" option is selected and the other option is deselected
    When the author enters the following Conflict of Interest statement:
      """
      The author has previously collaborated with one of the suggested reviewers and declares this relationship as a potential conflict of interest.
      """
    And the author selects the Conflict of Interest "No" option
    Then the Conflict of Interest "No" option is selected and the other option is deselected
    And the If so please state field and textbox are hidden

  @conflict-of-interest @conflict-of-interest-change-to-yes @session @workflow-session
  Scenario: 70 - Restore Conflict of Interest details when changing back to Yes
    Given the author continues with the workflow session from Scenario 69
    And the Conflict of Interest "No" option is selected and the other option is deselected
    When the author selects the Conflict of Interest "Yes" option
    Then the Conflict of Interest "Yes" option is selected and the other option is deselected
    And the mandatory If so please state field has an enabled textbox with the expected placeholder

  @conflict-of-interest @conflict-of-interest-long-text @session @workflow-session
  Scenario: 71 - Keep the page usable with a long Conflict of Interest statement
    Given the author continues with the workflow session from Scenario 70
    And the Conflict of Interest "Yes" option is selected and the other option is deselected
    When the author enters the following Conflict of Interest statement:
      """
      The authors declare that there are several potential conflicts of interest that may be relevant to the present manuscript. One of the authors has previously collaborated with researchers working in organizations that conduct studies in a similar research area. The authors have also participated in research projects funded by academic institutions, government research bodies, and private organizations that may have an interest in the general subject area discussed in this manuscript. In addition, one of the authors has previously served as a consultant and participated in professional advisory activities related to digital transformation, organizational innovation, data analytics, technology adoption, and sustainable development. Some of these professional relationships involved organizations operating in areas that are closely related to the topic of this research. The authors confirm that none of these relationships influenced the study design, data collection, analysis, interpretation of results, preparation of the manuscript, or decision to submit the manuscript for publication. All research findings and conclusions presented in this manuscript were developed independently and objectively based on the available evidence. Nevertheless, in the interest of complete transparency, the authors are declaring these previous professional collaborations, research funding relationships, consultancy activities, advisory roles, and other relevant associations as potential conflicts of interest. The authors further confirm that they have disclosed all relationships that could reasonably be perceived as influencing the research presented in this manuscript and that they will provide any additional information requested by the journal or editorial team during the review process.
      """
    Then the long Conflict of Interest statement preserves the layout and page usability

  @ai-tools @ai-tools-layout @session @workflow-session
  Scenario: 72 - Validate AI Tools heading guidance and options
    Given the author continues with the workflow session from Scenario 71
    Then the AI Tools required heading guidance and Yes and No options are displayed
    And neither AI Tools option is selected

  @ai-tools @ai-tools-choice-required @session @workflow-session
  Scenario: 73 - Require an AI Tools choice on Next
    Given the author continues with the workflow session from Scenario 72
    And neither AI Tools option is selected
    When the author clicks the Next button
    Then the AI Tools choice error is displayed below No

  @ai-tools @ai-tools-yes @session @workflow-session
  Scenario: 74 - Display AI Tools usage checkboxes and specification when Yes is selected
    Given the author continues with the workflow session from Scenario 73
    When the author selects Yes for AI Tools
    Then AI Tools Yes is selected and No is deselected
    And the AI Tools usage checkboxes are displayed:
      | Language editing      |
      | Figure generation     |
      | Statistical code      |
      | Manuscript generation |
    And the required AI Tools specification guidance and textbox with its placeholder are displayed

  @ai-tools @ai-tools-details-required @session @workflow-session
  Scenario: 75 - Require AI Tools usage and specification on Next
    Given the author continues with the workflow session from Scenario 74
    And AI Tools Yes is selected and No is deselected
    And no AI Tools usage checkbox is selected and the specification textbox is empty
    When the author clicks the Next button
    Then the AI Tools usage error is displayed below Manuscript generation
    And the AI Tools specification error is displayed below its textbox

  @ai-tools @ai-tools-no @session @workflow-session
  Scenario: 76 - Hide AI Tools usage and specification when No is selected
    Given the author continues with the workflow session from Scenario 75
    When the author selects No for AI Tools
    Then AI Tools No is selected and Yes is deselected
    And all AI Tools usage checkboxes guidance and specification textbox are hidden

  @ai-tools @ai-tools-select-all @session @workflow-session
  Scenario: 77 - Select all AI Tools usage checkboxes
    Given the author continues with the workflow session from Scenario 76
    When the author selects Yes for AI Tools
    Then AI Tools Yes is selected and No is deselected
    And the AI Tools usage checkboxes are displayed:
      | Language editing      |
      | Figure generation     |
      | Statistical code      |
      | Manuscript generation |
    When the author selects these AI Tools usage checkboxes:
      | Language editing      |
      | Figure generation     |
      | Statistical code      |
      | Manuscript generation |
    Then only these AI Tools usage checkboxes are selected:
      | Language editing      |
      | Figure generation     |
      | Statistical code      |
      | Manuscript generation |

  @ai-tools @ai-tools-selective-usage @session @workflow-session
  Scenario: 78 - Clear AI Tools usage and select two uses with a disclosure
    Given the author continues with the workflow session from Scenario 77
    When the author deselects all AI Tools usage checkboxes
    Then all AI Tools usage checkboxes are unselected
    When the author selects these AI Tools usage checkboxes:
      | Language editing      |
      | Manuscript generation |
    Then only these AI Tools usage checkboxes are selected:
      | Language editing      |
      | Manuscript generation |
    When the author enters the following AI Tools specification:
      """
      The author(s) acknowledge the use of an AI-assisted writing tool to help draft and refine the language of this manuscript. The tool was used for editing, rephrasing, and improving clarity only. All scientific content, interpretations, and conclusions were developed and verified by the author(s), who take full responsibility for the final manuscript.

      If you want, I can also format this as a journal-style disclosure, a more formal acknowledgement, or a one-line statement for the cover letter.
      """
    Then the AI Tools specification retains the entered text

  @preprint @session @workflow-session
  Scenario: 79 - Validate the Preprint field and options
    Given the author continues with the workflow session from Scenario 78
    Then the Preprint required heading guidance and Yes and No options are displayed
    And neither Preprint option is selected

  @preprint @preprint-required @session @workflow-session
  Scenario: 80 - Require a Preprint choice on Next
    Given the author continues with the workflow session from Scenario 79
    And neither Preprint option is selected
    When the author clicks the Next button
    Then the Preprint required error is displayed below No

  @preprint @preprint-link @session @workflow-session
  Scenario: 81 - Show the required Preprint link field when Yes is selected
    Given the author continues with the workflow session from Scenario 80
    When the author selects "Yes" for Preprint
    Then the required Preprint link field and textbox with its placeholder are displayed

  @preprint @preprint-link-required @session @workflow-session
  Scenario: 82 - Toggle the Preprint link field and require a link on Next
    Given the author continues with the workflow session from Scenario 81
    When the author selects "No" for Preprint
    Then the Preprint link field and textbox are hidden
    When the author selects "Yes" for Preprint
    Then the required Preprint link field and textbox with its placeholder are displayed
    When the author clears the Preprint link textbox
    And the author clicks the Next button
    Then the Preprint link error "Preprint Link is required" is displayed below the textbox

  @preprint @preprint-link-invalid @session @workflow-session
  Scenario Outline: 83 - Reject an invalid Preprint link - <case>
    Given the author continues with the workflow session from Scenario 82
    When the author selects "Yes" for Preprint
    Then the required Preprint link field and textbox with its placeholder are displayed
    When the author replaces the Preprint link with:
      """
      <preprint_link>
      """
    And the author clicks the Next button
    Then the Preprint link error "Please enter a valid preprint link" is displayed below the textbox
    When the author clears the Preprint link textbox

    Examples:
      | case                       | preprint_link                                                       |
      | Plain text                 | This is my preprint                                                 |
      | Numbers only               | 1234567890                                                          |
      | Special characters only    | @#$%^&*                                                             |
      | Email address              | author@example.org                                                  |
      | Missing hostname           | https://                                                            |
      | Missing hostname with a path | https:///abs/2401.12345                                            |
      | Missing protocol name      | ://arxiv.org/abs/2401.12345                                          |
      | Misspelled protocol        | htps://arxiv.org/abs/2401.12345                                       |
      | Space in hostname          | https://ar xiv.org/abs/2401.12345                                    |
      | Invalid hostname character | https://arxiv!.org/abs/2401.12345                                     |
      | FTP protocol               | ftp://arxiv.org/abs/2401.12345                                        |
      | Email protocol             | mailto:author@example.org                                           |
      | Local file protocol        | file:///C:/preprint.pdf                                              |
      | JavaScript protocol        | javascript:alert(1)                                                  |
      | Data protocol              | data:text/html,test                                                  |
      | HTML instead of a URL      | <a href="https://arxiv.org/abs/2401.12345">Preprint</a>                |
      | Markdown instead of a URL  | [Preprint](https://arxiv.org/abs/2401.12345)                           |
      | Two space-separated links  | https://arxiv.org/abs/2401.12345 https://arxiv.org/abs/2402.12345       |
      | Two comma-separated links  | https://arxiv.org/abs/2401.12345, https://arxiv.org/abs/2402.12345      |
      | Text followed by a link    | Preprint: https://arxiv.org/abs/2401.12345                            |
      | Script instead of a URL    | <script>alert(1)</script>                                            |

  @preprint @preprint-link-whitespace @session @workflow-session
  Scenario: 84 - Reject a Preprint link containing only three spaces
    Given the author continues with the workflow session from Scenario 83
    When the author enters "   " in the Preprint link textbox
    And the author clicks the Next button
    Then the Preprint link error "Please enter a valid preprint link" is displayed below the textbox
    When the author clears the Preprint link textbox

  @preprint @preprint-link-valid @session @workflow-session
  Scenario: 85 - Accept valid Preprint links and retain the final link
    Given the author continues with the workflow session from Scenario 84
    When the author validates these Preprint links in order, clearing the textbox between links and retaining the final link:
      | test_case                     | preprint_link                                           |
      | HTTPS link                    | https://arxiv.org/abs/2401.12345                          |
      | HTTP link                     | http://arxiv.org/abs/2401.12345                           |
      | Link with a version           | https://arxiv.org/abs/2401.12345v2                        |
      | Link with a trailing slash    | https://arxiv.org/abs/2401.12345/                         |
      | Link with a query parameter   | https://arxiv.org/abs/2401.12345?source=submission         |
      | Link with multiple parameters | https://arxiv.org/abs/2401.12345?source=submission&version=2 |
      | Link with a fragment          | https://arxiv.org/abs/2401.12345#abstract                  |
      | Link with an uppercase host   | https://ARXIV.ORG/abs/2401.12345                          |

  @shared-dataset @session @workflow-session
  Scenario: 86 - Display the Shared Dataset question and available options
    Given the author continues with the workflow session from Scenario 85
    Then the Shared Dataset required heading guidance and Yes and No options are displayed
    And neither Shared Dataset option is selected
    And the related publications field label and textbox are hidden

  @shared-dataset @shared-dataset-required @session @workflow-session
  Scenario: 87 - Require a Shared Dataset choice on Next
    Given the author continues with the workflow session from Scenario 86
    And neither Shared Dataset option is selected
    When the author clicks Next to validate Shared Dataset
    Then the author remains on the current Shared Dataset step
    And the Shared Dataset choice error is displayed below No

  @shared-dataset @shared-dataset-publications @session @workflow-session
  Scenario: 88 - Display the mandatory related publications textbox when Yes is selected
    Given the author continues with the workflow session from Scenario 87
    When the author selects "Yes" for Shared Dataset
    Then the required related publications field and textbox with its placeholder are displayed

  @shared-dataset @shared-dataset-hidden @session @workflow-session
  Scenario: 89 - Hide the related publications field when No is selected
    Given the author continues with the workflow session from Scenario 88
    When the author selects "No" for Shared Dataset
    Then the related publications field label and textbox are hidden

  @shared-dataset @shared-dataset-publications-required @session @workflow-session
  Scenario: 90 - Require related publications when Shared Dataset Yes is selected
    Given the author continues with the workflow session from Scenario 89
    When the author selects "Yes" for Shared Dataset
    And the author clears the related publications textbox
    And the author clicks Next to validate Shared Dataset
    Then the author remains on the current Shared Dataset step
    And the Shared Dataset error "Shared Dataset is required" is displayed below the related publications textbox

  @shared-dataset @shared-dataset-publications-whitespace @session @workflow-session
  Scenario Outline: 91 - Reject blank related publications - <test_input>
    Given the author continues with the workflow session from Scenario 90
    When the author selects "Yes" for Shared Dataset
    And the author enters related publications containing "<test_input>"
    And the author clicks Next to validate Shared Dataset
    Then the author remains on the current Shared Dataset step
    And the Shared Dataset error "Shared Dataset is required" is displayed below the related publications textbox
    When the author clears the related publications textbox

    Examples:
      | test_input        |
      | five spaces       |
      | three line breaks |

  @shared-dataset @shared-dataset-publications-deleted @session @workflow-session
  Scenario: 92 - Require related publications after deleting all entered text
    Given the author continues with the workflow session from Scenario 91
    When the author selects "Yes" for Shared Dataset
    And the author enters "Sharma A. (2024), Baseline Analysis. This submission examines long-term outcomes." in the related publications textbox
    And the author clears the related publications textbox
    And the author clicks Next to validate Shared Dataset
    Then the author remains on the current Shared Dataset step
    And the Shared Dataset error "Shared Dataset is required" is displayed below the related publications textbox

  @shared-dataset @shared-dataset-publications-valid @session @workflow-session
  Scenario: 93 - Accept valid related publications and retain the final example
    Given the author continues with the workflow session from Scenario 92
    When the author selects "Yes" for Shared Dataset
    And the author validates these related publications in order, clearing the textbox between examples and retaining the final example:
      | publication_details |
      | Sharma A. et al. (2024), Baseline Outcomes in Dataset A. This submission uses the same dataset to examine long-term outcomes that were not assessed in the earlier publication. |
      | Related publications: Sharma A. (2023), Baseline Analysis; Patel R. (2024), Subgroup Outcomes. This submission examines longitudinal trends and applies a different statistical method to the same dataset. |
      | Related publication: Baseline Analysis, https://example.org/publications/study-a. The current submission investigates a different research question and reports additional follow-up findings from the shared dataset. |

  @ethical-approval @session @workflow-session
  Scenario: 94 - Display the Ethical Approval question and available options
    Given the author continues with the workflow session from Scenario 93
    Then the Ethical Approval required heading guidance and Yes and No options are displayed
    And neither Ethical Approval option is selected

  @ethical-approval @ethical-approval-choice-required @session @workflow-session
  Scenario: 95 - Require an Ethical Approval choice on Next
    Given the author continues with the workflow session from Scenario 94
    And neither Ethical Approval option is selected
    When the author clicks the Next button
    Then the Ethical Approval required error is displayed below No

  @ethical-approval @ethical-approval-yes @session @workflow-session
  Scenario: 96 - Display the mandatory IRB details textbox when Yes is selected
    Given the author continues with the workflow session from Scenario 95
    When the author selects "Yes" for Ethical Approval
    Then the required Ethical Approval details field for "Yes" and textbox with its placeholder are displayed

  @ethical-approval @ethical-approval-yes-required @session @workflow-session
  Scenario: 97 - Require Ethical Approval details when Yes is selected
    Given the author continues with the workflow session from Scenario 96
    When the author clears the Ethical Approval textbox
    And the author clicks the Next button
    Then the Ethical Approval required error is displayed below the textbox

  @ethical-approval @ethical-approval-no @session @workflow-session
  Scenario: 98 - Display the mandatory alternative approval panel textbox when No is selected
    Given the author continues with the workflow session from Scenario 97
    When the author selects "No" for Ethical Approval
    Then the required Ethical Approval details field for "No" and textbox with its placeholder are displayed

  @ethical-approval @ethical-approval-no-required @session @workflow-session
  Scenario: 99 - Require Ethical Approval details when No is selected
    Given the author continues with the workflow session from Scenario 98
    When the author clears the Ethical Approval textbox
    And the author clicks the Next button
    Then the Ethical Approval required error is displayed below the textbox

  @ethical-approval @positive @session @workflow-session
  Scenario: 100 - Enter the alternative approval panel name for Ethical Approval
    Given the author continues with the workflow session from Scenario 99
    When the author selects "No" for Ethical Approval
    And the author enters "Human Research Ethics Committee (HREC), National Institute of Medical Sciences" in the alternative approval panel textbox

  @ethics-approval @existence @session @workflow-session
  Scenario: 101 - Ethics Approval label is displayed
    Given the author continues with the workflow session from Scenario 100
    Then the Ethics Approval field label "Ethics Approval" should be displayed

  @ethics-approval @existence @session @workflow-session
  Scenario: 102 - Ethics Approval subtext is displayed
    Given the author continues with the workflow session from Scenario 101
    Then the Ethics Approval subtext "Have you explicitly acknowledged this ethics approval in your manuscript, within the methods section?" should be displayed

  @ethics-approval @existence @session @workflow-session
  Scenario: 103 - Ethics Approval Yes and No options are displayed
    Given the author continues with the workflow session from Scenario 102
    Then the Ethics Approval radio options "Yes" and "No" should be displayed
    And both Ethics Approval options should be enabled

  @ethics-approval @negative @session @workflow-session
  Scenario: 104 - N01 - Next with no Ethics Approval option selected
    Given the author continues with the workflow session from Scenario 103
    And neither Ethics Approval option is selected
    When the author clicks the Next button
    Then the Ethics Approval error "Ethics Approval is required" should be displayed below the "No" option
    And the author should remain on the Ethics Approval step

  @ethics-approval @positive @session @workflow-session
  Scenario: 105 - P01 - Select Yes and proceed
    Given the author continues with the workflow session from Scenario 104
    When the author selects "Yes" for Ethics Approval
    Then the "Yes" Ethics Approval option should be selected
    And the "No" Ethics Approval option should not be selected
    And the Ethics Approval explanation field should not be displayed
    When the author clicks the Next button
    Then no Ethics Approval error message should be displayed

  @ethics-approval @positive @session @workflow-session
  Scenario: 106 - P02 - Selecting No displays the explanation field
    Given the author continues with the workflow session from Scenario 105
    When the author selects "No" for Ethics Approval
    Then the "No" Ethics Approval option should be selected
    And the Ethics Approval explanation label "If not, please explain why you have not needed to do so:" should be displayed
    And an empty, enabled Ethics Approval explanation textbox should be displayed

  @ethics-approval @negative @session @workflow-session
  Scenario: 107 - N02 - Require the explanation when No is selected and the textbox is empty
    Given the author continues with the workflow session from Scenario 106
    When the author selects "No" for Ethics Approval
    And the author clicks the Next button
    Then the Ethics Approval error "Ethics Approval is required" should be displayed below the explanation textbox

  @ethics-approval @negative @session @workflow-session
  Scenario: 108 - N03 - Whitespace-only explanation is rejected
    Given the author continues with the workflow session from Scenario 107
    When the author selects "No" for Ethics Approval
    And the author enters test data "TD06" in the Ethics Approval explanation textbox
    And the author clicks the Next button
    Then the Ethics Approval error "Ethics Approval is required" should be displayed below the explanation textbox

  @ethics-approval @negative @session @workflow-session
  Scenario: 109 - N04 - Entered explanation is cleared before Next
    Given the author continues with the workflow session from Scenario 108
    When the author selects "No" for Ethics Approval
    And the author enters test data "TD01" in the Ethics Approval explanation textbox
    And the author clears the Ethics Approval explanation textbox
    And the author clicks the Next button
    Then the Ethics Approval error "Ethics Approval is required" should be displayed below the explanation textbox

  @ethics-approval @positive @session @workflow-session
  Scenario Outline: 110 - P03 - Select No, enter a valid explanation and proceed - <test_data>
    Given the author continues with the workflow session from Scenario 109
    When the author selects "No" for Ethics Approval
    And the author enters test data "<test_data>" in the Ethics Approval explanation textbox
    And the author clicks the Next button
    Then no Ethics Approval error message should be displayed

    Examples:
      | test_data |
      | TD02      |
      | TD03      |
      | TD04      |
      | TD05      |
      | TD09      |
      | TD14      |
      | TD15      |
      | TD01      |

  @confirmations @existence @session @workflow-session
  Scenario: 111 - Confirmations heading is displayed
    Given the author continues with the workflow session from Scenario 110
    Then the Confirmations required heading is displayed

  @confirmations @existence @session @workflow-session
  Scenario: 112 - Blind review confirmation text is displayed with its checkbox
    Given the author continues with the workflow session from Scenario 111
    Then the confirmation text "Confirm you have removed all identifying information from your manuscript for blind review." is displayed with its checkbox

  @confirmations @existence @session @workflow-session
  Scenario: 113 - Ethical guidelines confirmation text is displayed with its checkbox and link
    Given the author continues with the workflow session from Scenario 112
    Then the confirmation text "Confirm that all the research meets the ethical guidelines including adherence to the legal requirements of the study country." is displayed with its checkbox

  @confirmations @existence @session @workflow-session
  Scenario: 114 - Overlapping material confirmation text is displayed with its checkbox
    Given the author continues with the workflow session from Scenario 113
    Then the confirmation text "Please confirm that there is no overlapping material from previous papers in this submission." is displayed with its checkbox

  @confirmations @existence @session @workflow-session
  Scenario: 115 - Exclusive submission confirmation text is displayed with its checkbox
    Given the author continues with the workflow session from Scenario 114
    Then the confirmation text "Confirm this manuscript is only submitted to this journal and not published or under review elsewhere." is displayed with its checkbox
    And no Confirmations checkbox is selected

  @confirmations @negative @session @workflow-session
  Scenario: 116 - N01 - Next without the confirmations shows an error under each checkbox
    Given the author continues with the workflow session from Scenario 115
    And no Confirmations checkbox is selected
    When the author clicks the Next button
    Then the confirmation error "Confirmation is required" is displayed below "Confirm you have removed all identifying information from your manuscript for blind review."
    And the confirmation error "Confirmation is required" is displayed below "Confirm that all the research meets the ethical guidelines including adherence to the legal requirements of the study country."
    And the confirmation error "Confirmation is required" is displayed below "Please confirm that there is no overlapping material from previous papers in this submission."
    And the confirmation error "Confirmation is required" is displayed below "Confirm this manuscript is only submitted to this journal and not published or under review elsewhere."
    And the author should remain on the same page

  @confirmations @positive @session @workflow-session
  Scenario: 117 - P01 - Check, uncheck and recheck each confirmation checkbox
    Given the author continues with the workflow session from Scenario 116
    When the author checks the confirmation checkbox "Confirm you have removed all identifying information from your manuscript for blind review."
    Then the confirmation checkbox "Confirm you have removed all identifying information from your manuscript for blind review." is checked
    When the author unchecks the confirmation checkbox "Confirm you have removed all identifying information from your manuscript for blind review."
    Then the confirmation checkbox "Confirm you have removed all identifying information from your manuscript for blind review." is unchecked
    When the author checks the confirmation checkbox "Confirm that all the research meets the ethical guidelines including adherence to the legal requirements of the study country."
    Then the confirmation checkbox "Confirm that all the research meets the ethical guidelines including adherence to the legal requirements of the study country." is checked
    When the author unchecks the confirmation checkbox "Confirm that all the research meets the ethical guidelines including adherence to the legal requirements of the study country."
    Then the confirmation checkbox "Confirm that all the research meets the ethical guidelines including adherence to the legal requirements of the study country." is unchecked
    When the author checks the confirmation checkbox "Please confirm that there is no overlapping material from previous papers in this submission."
    Then the confirmation checkbox "Please confirm that there is no overlapping material from previous papers in this submission." is checked
    When the author unchecks the confirmation checkbox "Please confirm that there is no overlapping material from previous papers in this submission."
    Then the confirmation checkbox "Please confirm that there is no overlapping material from previous papers in this submission." is unchecked
    When the author checks the confirmation checkbox "Confirm this manuscript is only submitted to this journal and not published or under review elsewhere."
    Then the confirmation checkbox "Confirm this manuscript is only submitted to this journal and not published or under review elsewhere." is checked
    When the author unchecks the confirmation checkbox "Confirm this manuscript is only submitted to this journal and not published or under review elsewhere."
    Then the confirmation checkbox "Confirm this manuscript is only submitted to this journal and not published or under review elsewhere." is unchecked

  @confirmations @positive @session @workflow-session
  Scenario: 118 - P02 - Check all confirmations and move to Step 4
    Given the author continues with the workflow session from Scenario 117
    When the author checks the confirmation checkbox "Confirm you have removed all identifying information from your manuscript for blind review."
    And the author checks the confirmation checkbox "Confirm that all the research meets the ethical guidelines including adherence to the legal requirements of the study country."
    And the author checks the confirmation checkbox "Please confirm that there is no overlapping material from previous papers in this submission."
    And the author checks the confirmation checkbox "Confirm this manuscript is only submitted to this journal and not published or under review elsewhere."
    Then all Confirmations checkboxes are checked
    When the author clicks the Next button
    Then the author should reach Step 4 of 4

  @preview-submission @session @workflow-session
  Scenario: 119 - Review the completed submission on Step 4 without submitting it
    Given the author continues with the workflow session from Scenario 118
    Then the preview displays its heading and review instructions
    And the preview displays the manuscript metadata, keywords and word and table counts
    And the preview displays the submitted files and reporting guidelines consent
    And the preview displays the two figures and composite Figure 2a
    And the preview displays the three authors with their roles, affiliations and contributions
    And the preview displays the recommended and opposed reviewers with their reasons
    And the preview displays the funding sources and grant numbers
    And the preview displays the conflict, AI, preprint, dataset and ethics declarations

  @submit-paper @session @workflow-session
  Scenario: 120 - Submit the previewed manuscript and verify its confirmation
    Given the author continues with the workflow session from Scenario 119
    When the author clicks Submit on the manuscript preview
    Then the submission confirmation displays "Paper Submitted"
    And the confirmation displays an assigned manuscript ID
    And the confirmation displays the submission thank-you message
    And the confirmation offers "Submit Another Paper" and "View in My Submissions"

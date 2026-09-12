import { test, expect } from '@playwright/test';
import * as path from 'path';

import { LoginPage } from '../pages/loginPage';
import { envConfig } from '../config/envConfig';

test('Manuscript submission flow', async ({ page }) => {

    // Increase timeout because upload and extraction may take time
    test.setTimeout(120000);

    const loginPage = new LoginPage(page);

    // =========================================================
    // LOGIN
    // =========================================================

    await loginPage.openLoginPage();

    await loginPage.login(
        envConfig.userEmail,
        envConfig.userPassword
    );

    // Verify successful login using Home active button
    await expect(
        page.locator(
            'a[href="/app/home"][aria-current="page"] button'
        )
    ).toBeVisible({
        timeout: 20000
    });

    console.log('Login successful');


    // =========================================================
    // JOURNAL INDEX
    // =========================================================

    // Click Journal Index
    const journalIndex = page
        .getByText(
            'Journal Index',
            { exact: true }
        )
        .filter({
            visible: true
        });

    await expect(
        journalIndex.first()
    ).toBeVisible({
        timeout: 15000
    });

    await journalIndex.first().click();

    console.log('Journal Index opened');


    // =========================================================
    // SELECT JOURNAL
    // =========================================================

    const journalName = page.getByText(
        'Nordisk sygeplejeforskning (Nordic Nursing Research)',
        {
            exact: true
        }
    ).first();

    await expect(
        journalName
    ).toBeVisible({
        timeout: 15000
    });

    await journalName.click();

    console.log('Journal selected');


    // =========================================================
    // VERIFY START YOUR SUBMISSION PAGE
    // =========================================================

    await expect(
    page.getByText(
        /Start your Submission/i
    )
).toBeVisible({
    timeout: 15000
});

console.log('Start your Submission page opened');


    // =========================================================
    // ARTICLE TYPE
    // =========================================================

    const articleTypeDropdown = page
        .getByRole(
            'combobox',
            {
                name: /Article Type|Manuscript Type/i
            }
        )
        .first();

    await expect(
        articleTypeDropdown
    ).toBeVisible({
        timeout: 15000
    });

    await expect(
        articleTypeDropdown
    ).toBeEnabled();

    await articleTypeDropdown.click();


    // Select Article for Peer Review
    const articleTypeOption = page.getByRole(
        'option',
        {
            name: 'Article for Peer Review',
            exact: true
        }
    );

    await expect(
        articleTypeOption
    ).toBeVisible();

    await articleTypeOption.click();


    // Verify selected value
    await expect(
        articleTypeDropdown
    ).toContainText(
        'Article for Peer Review'
    );

    console.log('Article Type selected');


    // =========================================================
    // ARTICLE LANGUAGE
    // =========================================================

    const articleLanguageDropdown = page
        .getByRole(
            'combobox',
            {
                name: /Article Language/i
            }
        )
        .first();

    await expect(
        articleLanguageDropdown
    ).toBeVisible({
        timeout: 15000
    });

    await expect(
        articleLanguageDropdown
    ).toBeEnabled();

    await articleLanguageDropdown.click();


    // Select English
    const englishOption = page.getByRole(
        'option',
        {
            name: 'English',
            exact: true
        }
    );

    await expect(
        englishOption
    ).toBeVisible();

    await englishOption.click();


    // Verify English selected
    await expect(
        articleLanguageDropdown
    ).toContainText(
        'English'
    );

    console.log('Article Language selected');


    // =========================================================
    // FILE PATHS
    // =========================================================

    const manuscriptFilePath = path.resolve(
        __dirname,
        '..',
        'data',
        'uploads',
        envConfig.manuscriptFileName
    );

    const titlePageFilePath = path.resolve(
        __dirname,
        '..',
        'data',
        'uploads',
        envConfig.titlePageFileName
    );

    console.log(
        'Manuscript File:',
        manuscriptFilePath
    );

    console.log(
        'Title Page File:',
        titlePageFilePath
    );


    // =========================================================
    // UPLOAD MANUSCRIPT
    // =========================================================

    const uploadManuscriptButton = page
        .getByText(
            /Upload Manuscript/i
        )
        .first();

    await expect(
        uploadManuscriptButton
    ).toBeVisible({
        timeout: 15000
    });


    const [manuscriptFileChooser] = await Promise.all([

        page.waitForEvent(
            'filechooser'
        ),

        uploadManuscriptButton.click()

    ]);


    await manuscriptFileChooser.setFiles(
        manuscriptFilePath
    );


    // Verify manuscript filename displayed
    await expect(
        page.getByText(
            envConfig.manuscriptFileName,
            {
                exact: true
            }
        ).first()
    ).toBeVisible({
        timeout: 20000
    });

    console.log('Manuscript uploaded successfully');


    // =========================================================
    // UPLOAD TITLE PAGE
    // =========================================================

    const uploadTitlePageButton = page
        .getByText(
            /Upload Title Page/i
        )
        .first();

    await expect(
        uploadTitlePageButton
    ).toBeVisible({
        timeout: 15000
    });


    const [titlePageFileChooser] = await Promise.all([

        page.waitForEvent(
            'filechooser'
        ),

        uploadTitlePageButton.click()

    ]);


    await titlePageFileChooser.setFiles(
        titlePageFilePath
    );


    // Verify Title Page filename displayed
    await expect(
        page.getByText(
            envConfig.titlePageFileName,
            {
                exact: true
            }
        ).first()
    ).toBeVisible({
        timeout: 20000
    });

    console.log('Title Page uploaded successfully');


    // =========================================================
    // CONTINUE BUTTON
    // =========================================================

    const continueButton = page.getByRole(
        'button',
        {
            name: 'Continue',
            exact: true
        }
    );

    await expect(
        continueButton
    ).toBeVisible({
        timeout: 15000
    });

    await expect(
        continueButton
    ).toBeEnabled();

    await continueButton.click();

    console.log('Continue button clicked');


    // =========================================================
    // EXTRACTION
    // =========================================================

    await expect(
        page.getByText(
            /Extraction/i
        ).first()
    ).toBeVisible({
        timeout: 20000
    });

    console.log('Extraction started');


    // =========================================================
    // WAIT UNTIL EXTRACTION COMPLETES
    // =========================================================

    const nextButton = page.getByRole(
        'button',
        {
            name: 'Next',
            exact: true
        }
    );

    await expect(
        nextButton
    ).toBeVisible({
        timeout: 60000
    });

    await expect(
        nextButton
    ).toBeEnabled({
        timeout: 60000
    });

    console.log('Extraction completed');
    console.log('Next button is enabled');

});
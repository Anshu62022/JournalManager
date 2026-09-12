import { test, expect } from '@playwright/test';

import { LoginPage } from '../pages/loginPage';

import { envConfig } from '../config/envConfig';


test.describe(
    'Journal Manager Login Tests',
    () => {

        let loginPage: LoginPage;


        test.beforeEach(
            async ({ page }) => {

                loginPage =
                    new LoginPage(page);

                await loginPage.openLoginPage();

            }
        );


        test(
            'Successful login using environment variables',
            async ({ page }) => {

                // Login
                await loginPage.login(
                    envConfig.userEmail,
                    envConfig.userPassword
                );


                // Print current URL
                console.log(
                    'URL after login:',
                    page.url()
                );


                // Verify Home button is visible
                await expect(
                    loginPage.homeButton
                ).toBeVisible({
                    timeout: 20000
                });


                // Verify Home is the active page
                await expect(
                    page.locator(
                        'a[href="/app/home"]'
                    )
                ).toHaveAttribute(
                    'aria-current',
                    'page'
                );


                console.log(
                    'Login successful'
                );

            }
        );

    }
);
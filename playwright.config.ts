import { defineConfig } from '@playwright/test';
import { envConfig } from './config/envConfig';

export default defineConfig({

    testDir: './tests',

    timeout: 120000,

    expect: {
        timeout: 15000
    },

    fullyParallel: false,

    workers: 1,

    reporter: 'html',

    use: {

        baseURL: envConfig.baseUrl,

        headless: false,

        viewport: {
            width: 1280,
            height: 720
        },

        screenshot: 'only-on-failure',

        video: 'retain-on-failure',

        trace: 'on-first-retry'
    }
});
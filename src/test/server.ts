import { setupServer } from 'msw/node';

export const server = setupServer();
export const API = '*/api/finance/v1';

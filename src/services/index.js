// Single entry point the UI uses for all data. Choose the provider at
// build time with VITE_DATA_SOURCE (default: mock).
import { mockProvider } from './mockProvider';
import { mcpProvider } from './mcpProvider';

const source = import.meta.env.VITE_DATA_SOURCE === 'mcp' ? mcpProvider : mockProvider;

export const api = source;
export const isLive = source.live;

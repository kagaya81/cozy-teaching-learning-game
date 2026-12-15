import e225 from './e225.js';
import e226 from './e226.js';
import e227 from './e227.js';
import e229 from './e229.js';
import e301 from './e301.js';
import e315 from './e315.js';
import e382 from './e382.js';
import e384 from './e384.js';
import e388 from './e388.js';

export const MODULES = [e225, e226, e227, e229, e301, e315, e382, e384, e388];

export const MODULES_BY_CODE = Object.fromEntries(MODULES.map((m) => [m.code, m]));

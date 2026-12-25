import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

export const paths = {
  clientDist: path.join(root, 'client/dist'),
  clientPublic: path.join(root, 'client/public'),
};

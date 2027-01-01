// The installed app at https://run.local: the production build, with the same headers a static host sends.
import { readFileSync } from 'node:fs';
import { createServer } from 'node:https';
import { join } from 'node:path';
import { staticHandler } from './serve.mjs';

const here = import.meta.dirname;
const HOST = 'run.local';
const ADDRESS = '127.0.0.7';
const files = staticHandler(join(here, 'web'));

createServer(
  { key: readFileSync(join(here, 'key.pem')), cert: readFileSync(join(here, 'cert.pem')) },
  (request, response) => {
    // Only this name is answered, so that no other page can reach the app under another one.
    if (![HOST, `${HOST}:443`].includes(request.headers.host)) response.writeHead(403).end();
    else files(request, response);
  },
).listen(443, ADDRESS);

// Makes npm believe that it runs on a Node.js version that is too old.
Object.defineProperty(process, 'version', { value: 'v20.0.0' });

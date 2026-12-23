import * as c from "./content.mjs";
process.stdout.write(JSON.stringify({ site: c.site, projects: c.projects }));

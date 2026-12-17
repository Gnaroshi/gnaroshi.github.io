// Discover the same public posts as the main site, never a second set of drafts.
import { collections as website } from "../src/content.config";
export const collections = { blog: website.blog };

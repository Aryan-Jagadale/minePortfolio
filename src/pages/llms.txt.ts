import type { APIRoute } from 'astro';
import { profile, links, experience, education } from '../data/site';

// Short plain-text summary for AI assistants. It is an informal convention (no crawler is guaranteed to read it),
// but it costs nothing and is generated from the same data as the page, so it can never go stale on its own.
export const GET: APIRoute = ({ site }) => {
  const home = new URL('/', site!).href;
  const [current, ...earlier] = experience;
  const period = (j: (typeof experience)[number]) =>
    `${j.start.label} to ${j.end === 'present' ? 'present' : j.end.label}`;

  const body = `# ${profile.name}

> Full-stack software engineer (SDE-I) based in ${profile.location}. Currently at ${profile.current.company}, ${profile.current.place}. Works with Node.js, React, TypeScript, Go and AWS.

## About
- Role: ${profile.jobTitle}, ${current!.company}, ${period(current!)}
${earlier.map((j) => `- Previous: ${j.role}, ${j.company}, ${period(j)}`).join('\n')}
- Education: ${education.degree}, ${education.school}, ${education.years.replace('–', 'to')}
- Name is sometimes spelled "${profile.alternateName}"

## Links
- [Portfolio](${home}): experience, skills and contact
- [Resume](${links.resume})
- [LinkedIn](${links.linkedin})
- [GitHub](${links.github})
- [Blog](${links.blog})

## Contact
- Email: ${profile.email}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

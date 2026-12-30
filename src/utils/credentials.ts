export interface CredentialGroup {
  title: string;
  items: string[];
}

export function parseCredentialsFromMarkdown(markdown: string): CredentialGroup[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const startIndex = lines.findIndex((line) => /^##\s+Credentials\s*$/i.test(line));
  if (startIndex === -1) return [];

  let endIndex = lines.length;
  for (let i = startIndex + 1; i < lines.length; i += 1) {
    if (/^##\s+/.test(lines[i])) {
      endIndex = i;
      break;
    }
  }

  const sectionLines = lines.slice(startIndex + 1, endIndex);
  const groups: CredentialGroup[] = [];

  let currentHeading = '';
  let flatItems: string[] = [];
  let activeParentTitle = '';
  let activeParentItems: string[] = [];

  function flushParent() {
    if (activeParentTitle && activeParentItems.length > 0) {
      groups.push({ title: activeParentTitle, items: activeParentItems });
    } else if (activeParentTitle) {
      flatItems.push(activeParentTitle);
    }
    activeParentTitle = '';
    activeParentItems = [];
  }

  function flushHeading() {
    flushParent();
    if (currentHeading && flatItems.length > 0) {
      groups.push({ title: currentHeading, items: flatItems });
    }
    flatItems = [];
  }

  for (const rawLine of sectionLines) {
    const headingMatch = rawLine.match(/^###\s+(.+?)\s*$/);
    if (headingMatch) {
      flushHeading();
      currentHeading = headingMatch[1];
      continue;
    }

    const nestedMatch = rawLine.match(/^\s{2,}-\s+(.+?)\s*$/);
    if (nestedMatch) {
      activeParentItems.push(nestedMatch[1]);
      continue;
    }

    const topBulletMatch = rawLine.match(/^-\s+(.+?)\s*$/);
    if (topBulletMatch) {
      flushParent();
      const rawText = topBulletMatch[1];
      const boldOnlyMatch = rawText.match(/^\*\*(.+?)\*\*$/);
      if (boldOnlyMatch) {
        activeParentTitle = boldOnlyMatch[1];
      } else {
        flatItems.push(rawText);
      }
    }
  }

  flushHeading();
  return groups;
}

export function extractLeadingH1(html: string): {
  title: string | null;
  restHtml: string;
} {
  const match = /^\s*<h1\b[^>]*>([\s\S]*?)<\/h1>\s*/i.exec(html);
  if (!match) {
    return { title: null, restHtml: html };
  }
  const title = match[1].replace(/<[^>]+>/g, '').trim();
  return { title, restHtml: html.slice(match[0].length) };
}

export function splitAboutCompiledHtml(html: string): {
  beforeHtml: string;
  afterHtml: string;
  found: boolean;
} {
  const credentialsHeadingMatch = /<h2\b[^>]*id="credentials"[^>]*>[\s\S]*?<\/h2>/i.exec(html);
  if (!credentialsHeadingMatch || credentialsHeadingMatch.index === undefined) {
    return { beforeHtml: html, afterHtml: '', found: false };
  }

  const beforeHtml = html.slice(0, credentialsHeadingMatch.index);
  const afterHeadingStart = credentialsHeadingMatch.index + credentialsHeadingMatch[0].length;
  const rest = html.slice(afterHeadingStart);
  const nextH2Match = /<h2\b/i.exec(rest);
  const afterHtml = nextH2Match && nextH2Match.index !== undefined ? rest.slice(nextH2Match.index) : '';

  return { beforeHtml, afterHtml, found: true };
}

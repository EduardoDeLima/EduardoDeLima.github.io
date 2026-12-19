export type DataFormat = 'json' | 'yaml';

const ALLOWED_RAW_HOSTS = new Set([
  'raw.githubusercontent.com',
  'github.com',
  'gitlab.com',
  'bitbucket.org',
  'codeberg.org',
]);

function inferFormatFromPath(pathname: string): DataFormat {
  const lower = pathname.toLowerCase();
  if (lower.endsWith('.yaml') || lower.endsWith('.yml')) {
    return 'yaml';
  }
  return 'json';
}

export class GitSourceRef {
  public readonly rawUrl: string;
  public readonly displayLabel: string;
  public readonly format: DataFormat;

  private constructor(rawUrl: string, displayLabel: string, format: DataFormat) {
    this.rawUrl = rawUrl;
    this.displayLabel = displayLabel;
    this.format = format;
  }

  public static fromGitHubCoordinates(
    owner: string,
    repo: string,
    branch = 'main',
    filePath = 'public/cv-data.json',
  ): GitSourceRef {
    const cleanOwner = owner.trim();
    const cleanRepo = repo.trim().replace(/\.git$/, '');
    const cleanBranch = branch.trim() || 'main';
    const cleanPath = filePath.trim().replace(/^\/+/, '');

    if (!/^[A-Za-z0-9_.-]+$/.test(cleanOwner) || !/^[A-Za-z0-9_.-]+$/.test(cleanRepo)) {
      throw new Error('Invalid GitHub owner or repository name.');
    }
    if (!cleanPath || cleanPath.includes('..')) {
      throw new Error('Invalid file path inside repository.');
    }

    const rawUrl = `https://raw.githubusercontent.com/${encodeURIComponent(cleanOwner)}/${encodeURIComponent(cleanRepo)}/${encodeURIComponent(cleanBranch)}/${cleanPath}`;
    return new GitSourceRef(
      rawUrl,
      `${cleanOwner}/${cleanRepo}@${cleanBranch}:${cleanPath}`,
      inferFormatFromPath(cleanPath),
    );
  }

  public static fromUrlOrShorthand(input: string): GitSourceRef {
    const trimmed = input.trim();
    if (!trimmed) {
      throw new Error('Repository source cannot be empty.');
    }

    // Shorthand: owner/repo@branch:path or owner/repo
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      const shorthandMatch = /^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)(?:@([^:]+))?(?::(.+))?$/.exec(trimmed);
      if (!shorthandMatch) {
        throw new Error('Use a public HTTPS Git URL or shorthand "owner/repo@branch:path/to/cv.json".');
      }
      const [, owner, repo, branch = 'main', path = 'public/cv-data.json'] = shorthandMatch;
      return GitSourceRef.fromGitHubCoordinates(owner, repo, branch, path);
    }

    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      throw new Error('Provided Git source is not a valid HTTPS URL.');
    }

    if (parsed.protocol !== 'https:') {
      throw new Error('Only HTTPS public Git URLs are allowed.');
    }

    if (!ALLOWED_RAW_HOSTS.has(parsed.hostname)) {
      throw new Error(
        `Unsupported Git host "${parsed.hostname}". Supported hosts: GitHub, GitLab, Bitbucket, Codeberg.`,
      );
    }

    // Convert standard GitHub blob URL -> raw.githubusercontent.com
    if (parsed.hostname === 'github.com') {
      const blobMatch = /^\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+)$/.exec(parsed.pathname);
      if (blobMatch) {
        const [, owner, repo, branch, filePath] = blobMatch;
        return GitSourceRef.fromGitHubCoordinates(owner, repo, branch, filePath);
      }
      throw new Error(
        'GitHub URLs must point to a specific file (e.g., github.com/user/repo/blob/main/public/cv-data.json).',
      );
    }

    // Convert GitLab blob URL -> raw URL
    if (parsed.hostname === 'gitlab.com' && parsed.pathname.includes('/-/blob/')) {
      const rawPath = parsed.pathname.replace('/-/blob/', '/-/raw/');
      if (rawPath.includes('..') || decodeURIComponent(rawPath).includes('..')) {
        throw new Error('Invalid file path inside repository.');
      }
      const rawUrl = `https://gitlab.com${rawPath}`;
      return new GitSourceRef(rawUrl, `gitlab:${rawPath.replace(/^\//, '')}`, inferFormatFromPath(rawPath));
    }

    return new GitSourceRef(
      parsed.toString(),
      `${parsed.hostname}${parsed.pathname}`,
      inferFormatFromPath(parsed.pathname),
    );
  }
}

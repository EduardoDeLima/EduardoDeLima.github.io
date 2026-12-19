import type { GitSourceRef } from '../../domain/value-objects/GitSourceRef';
import type {
  CurriculumRepositoryPort,
  LoadedRawDocument,
} from '../../application/ports/Ports';

export class GitHubRawRepositoryAdapter implements CurriculumRepositoryPort {
  constructor(private readonly defaultAssetPath = './cv-data.json') {}

  public async fetchDefault(): Promise<LoadedRawDocument> {
    const response = await fetch(this.defaultAssetPath, {
      cache: 'no-store',
      headers: { Accept: 'application/json, text/plain' },
    });

    if (!response.ok) {
      throw new Error(
        `Failed to load repository default dataset (${response.status} ${response.statusText}).`,
      );
    }

    const content = await response.text();
    return {
      content,
      format: 'json',
      sourceLabel: 'Repository Default (public/cv-data.json)',
    };
  }

  public async fetchFromGit(ref: GitSourceRef): Promise<LoadedRawDocument> {
    const response = await fetch(ref.rawUrl, {
      method: 'GET',
      mode: 'cors',
      cache: 'no-store',
      headers: { Accept: 'text/plain, application/json, application/x-yaml' },
    });

    if (!response.ok) {
      throw new Error(
        `Could not read public Git file (${response.status} ${response.statusText}). Verify the repository is public and the branch/path exist.`,
      );
    }

    const content = await response.text();
    return {
      content,
      format: ref.format,
      sourceLabel: ref.displayLabel,
    };
  }
}

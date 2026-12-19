import type { Curriculum } from '../../domain/entities/Curriculum';
import { GitSourceRef } from '../../domain/value-objects/GitSourceRef';
import type { CurriculumParserPort, CurriculumRepositoryPort } from '../ports/Ports';

export interface LoadCurriculumResult {
  readonly curriculum: Curriculum;
  readonly sourceLabel: string;
  readonly format: 'json' | 'yaml';
}

export class LoadCurriculumUseCase {
  constructor(
    private readonly repository: CurriculumRepositoryPort,
    private readonly parser: CurriculumParserPort,
  ) {}

  public async executeDefault(): Promise<LoadCurriculumResult> {
    const rawDoc = await this.repository.fetchDefault();
    const curriculum = this.parser.parse(rawDoc.content, rawDoc.format);
    return {
      curriculum,
      sourceLabel: rawDoc.sourceLabel,
      format: rawDoc.format,
    };
  }

  public async executeFromGitInput(input: string): Promise<LoadCurriculumResult> {
    const ref = GitSourceRef.fromUrlOrShorthand(input);
    const rawDoc = await this.repository.fetchFromGit(ref);
    const curriculum = this.parser.parse(rawDoc.content, rawDoc.format);
    return {
      curriculum,
      sourceLabel: rawDoc.sourceLabel,
      format: rawDoc.format,
    };
  }
}

import type { Curriculum } from '../../domain/entities/Curriculum';
import { CurriculumFilterService } from '../../domain/services/CurriculumFilterService';
import type { DataFormat } from '../../domain/value-objects/GitSourceRef';
import type { LocaleCode } from '../../domain/value-objects/LocaleCode';
import type { SelectionSpec } from '../../domain/value-objects/SelectionSpec';
import type {
  CurriculumParserPort,
  PdfExporterPort,
  PdfTemplateId,
} from '../ports/Ports';

export class ExportCurriculumPdfUseCase {
  constructor(private readonly pdfExporter: PdfExporterPort) {}

  public execute(params: {
    readonly curriculum: Curriculum;
    readonly selection: SelectionSpec;
    readonly locale: LocaleCode;
    readonly template: PdfTemplateId;
    readonly sectionLabels: Readonly<Record<string, string>>;
  }): void {
    const projection = CurriculumFilterService.project(params.curriculum, params.selection);
    const activeAreaNames = params.selection.activeAreaIds
      .map((id) => params.curriculum.getWorkAreaById(id)?.name.resolve(params.locale))
      .filter((name): name is string => Boolean(name));

    this.pdfExporter.export({
      curriculum: projection.filtered,
      locale: params.locale,
      template: params.template,
      activeAreaNames,
      contactVisibility: params.selection.contactVisibility,
      sectionLabels: params.sectionLabels,
    });
  }
}

export class SerializeCurriculumUseCase {
  constructor(private readonly parser: CurriculumParserPort) {}

  public execute(curriculum: Curriculum, format: DataFormat): string {
    return this.parser.serialize(curriculum, format);
  }
}

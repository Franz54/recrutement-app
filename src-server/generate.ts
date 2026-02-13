import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ISO Week calculation helper
function getISOWeek(date: Date) {
    const d = new Date(date.getTime());
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
    const week1 = new Date(d.getFullYear(), 0, 4);
    return 1 + Math.round(((d.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
}

export interface GenerationConfig {
    trigramme: string;
    recruteur: string;
    poste: string;
    date: string;
    notes: string;
}

export async function generateCandidateFolder(config: GenerationConfig) {
    const { trigramme, recruteur, poste, date, notes } = config;
    const d = new Date(date);

    // Legacy paths and config
    const legacyRoot = path.resolve(__dirname, '../../CreateArbo/Recrutement');
    const modelDir = path.join(legacyRoot, 'Fichiers - modeles');

    // Target base path (replicate Python logic)
    // Path(__file__).parent.parent -> /CreateArbo/Recrutement
    const basePath = legacyRoot;

    const isoYear = d.getFullYear();
    const isoWeek = getISOWeek(d);

    const folderYear = d.getFullYear().toString();
    const folderMonthRef = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-R`;
    const folderWeek = `${isoYear}-S${isoWeek.toString().padStart(2, '0')}`;
    const folderDetail = `${d.getDate().toString().padStart(2, '0')}-${(d.getMonth() + 1).toString().padStart(2, '0')}_${trigramme} - ${poste}`;

    const fullPath = path.join(basePath, folderYear, folderMonthRef, folderWeek, recruteur, folderDetail);

    if (fs.existsSync(fullPath)) {
        throw new Error(`Le dossier existe déjà : ${fullPath}`);
    }

    // Create directories
    fs.mkdirSync(fullPath, { recursive: true });

    const dateStr = `${d.getDate().toString().padStart(2, '0')}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getFullYear()}`;

    const templates = {
        "notes": "Notes E2 XXX .md",
        "cr_e1": "CR E1 {trigramme}.md",
        "prep_e2": "Prep E2 {trigramme}.md",
        "ts_e2": "TS E2 {trigramme} {date}.md",
        "cr_e2": "CR E2 {trigramme} {date}.md"
    };

    const placeholders: Record<string, string> = {
        "{{TRIGRAMME}}": trigramme,
        "{{DATE}}": dateStr,
        "{{RECRUTEUR}}": recruteur,
        "{{POSTE}}": poste
    };

    for (const [key, templateName] of Object.entries(templates)) {
        const filename = templateName
            .replace("{trigramme}", trigramme)
            .replace("{date}", dateStr);

        const dstFile = path.join(fullPath, filename);
        const srcFile = path.join(modelDir, templateName.replace("{trigramme}", "XXX").replace("{date}", ""));

        if (fs.existsSync(srcFile) && fs.statSync(srcFile).isFile()) {
            let content = fs.readFileSync(srcFile, 'utf-8');

            // Inject context
            for (const [placeholder, value] of Object.entries(placeholders)) {
                content = content.replace(new RegExp(placeholder, 'g'), value);
            }

            // Special handling for notes
            if (key === 'notes' && notes) {
                content = notes;
            }

            fs.writeFileSync(dstFile, content);
        } else {
            // Create empty file if template missing
            fs.writeFileSync(dstFile, key === 'notes' ? notes : '');
        }
    }

    return { path: fullPath };
}

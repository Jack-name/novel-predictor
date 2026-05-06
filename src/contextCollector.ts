import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

export interface WritingContext {
    previousText: string;
    outline: string;
    plotPoint: string;
    characters: string;
    worldSetting: string;
    keywords: string[];
    style: string;
}

export class ContextCollector {
    private workspaceRoot: string | undefined;

    constructor() {
        this.workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
    }

    async collect(
        document: vscode.TextDocument,
        position: vscode.Position
    ): Promise<WritingContext> {
        const text = document.getText();
        const lines = text.split('\n');

        const previousText = this.extractPreviousText(lines, position);

        const keywords = this.extractKeywords(previousText);

        const outline = await this.getCurrentOutline();

        const worldSetting = await this.getWorldSetting();

        const characters = await this.getCharacterSettings();

        const style = this.analyzeWritingStyle(previousText);

        return {
            previousText,
            outline,
            plotPoint: '',
            characters,
            worldSetting,
            keywords,
            style
        };
    }

    private extractPreviousText(lines: string[], position: vscode.Position): string {
        const maxChars = 1000;
        let result = '';
        let charCount = 0;

        for (let i = position.line; i >= 0 && charCount < maxChars; i--) {
            const lineText = i === position.line
                ? lines[i].substring(0, position.character)
                : lines[i];

            if (lineText.trim()) {
                result = lineText + '\n' + result;
                charCount += lineText.length;
            }
        }

        if (result.length > maxChars) {
            result = '...' + result.substring(result.length - maxChars);
        }

        return result;
    }

    private extractKeywords(text: string): string[] {
        const keywords: string[] = [];
        const namePattern = /[\u4e00-\u9fa5]{2,3}(?=说|道|问|答)/g;
        const matches = text.match(namePattern);
        if (matches) {
            keywords.push(...matches.slice(0, 5));
        }
        return keywords;
    }

    private async getCurrentOutline(): Promise<string> {
        if (!this.workspaceRoot) return '';

        const outlinePaths = [
            path.join(this.workspaceRoot, '大纲', '大纲.md'),
            path.join(this.workspaceRoot, '大纲.md')
        ];

        for (const outlinePath of outlinePaths) {
            if (fs.existsSync(outlinePath)) {
                const content = fs.readFileSync(outlinePath, 'utf-8');
                return content.substring(0, 500);
            }
        }
        return '';
    }

    private async getWorldSetting(): Promise<string> {
        if (!this.workspaceRoot) return '';

        const worldPaths = [
            path.join(this.workspaceRoot, '世界观', '世界观.md'),
            path.join(this.workspaceRoot, '世界观.md')
        ];

        for (const worldPath of worldPaths) {
            if (fs.existsSync(worldPath)) {
                const content = fs.readFileSync(worldPath, 'utf-8');
                return content.substring(0, 500);
            }
        }
        return '';
    }

    private async getCharacterSettings(): Promise<string> {
        if (!this.workspaceRoot) return '';

        const charPath = path.join(this.workspaceRoot, '设定集', '人物分类.md');
        if (fs.existsSync(charPath)) {
            const content = fs.readFileSync(charPath, 'utf-8');
            return content.substring(0, 500);
        }
        return '';
    }

    private analyzeWritingStyle(text: string): string {
        const hasDialogue = /「|"|'/.test(text);
        const sentenceCount = text.split(/[。！？]/).length;
        const avgLength = text.length / Math.max(1, sentenceCount);

        if (hasDialogue && avgLength < 20) {
            return '对话驱动型';
        } else if (avgLength > 30) {
            return '描写细腻型';
        } else {
            return '平衡型';
        }
    }
}

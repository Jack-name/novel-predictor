"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContextCollector = void 0;
const vscode = __importStar(require("vscode"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
class ContextCollector {
    constructor() {
        this.workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
    }
    async collect(document, position) {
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
    extractPreviousText(lines, position) {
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
    extractKeywords(text) {
        const keywords = [];
        const namePattern = /[\u4e00-\u9fa5]{2,3}(?=说|道|问|答)/g;
        const matches = text.match(namePattern);
        if (matches) {
            keywords.push(...matches.slice(0, 5));
        }
        return keywords;
    }
    async getCurrentOutline() {
        if (!this.workspaceRoot)
            return '';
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
    async getWorldSetting() {
        if (!this.workspaceRoot)
            return '';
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
    async getCharacterSettings() {
        if (!this.workspaceRoot)
            return '';
        const charPath = path.join(this.workspaceRoot, '设定集', '人物分类.md');
        if (fs.existsSync(charPath)) {
            const content = fs.readFileSync(charPath, 'utf-8');
            return content.substring(0, 500);
        }
        return '';
    }
    analyzeWritingStyle(text) {
        const hasDialogue = /「|"|'/.test(text);
        const sentenceCount = text.split(/[。！？]/).length;
        const avgLength = text.length / Math.max(1, sentenceCount);
        if (hasDialogue && avgLength < 20) {
            return '对话驱动型';
        }
        else if (avgLength > 30) {
            return '描写细腻型';
        }
        else {
            return '平衡型';
        }
    }
}
exports.ContextCollector = ContextCollector;
//# sourceMappingURL=contextCollector.js.map
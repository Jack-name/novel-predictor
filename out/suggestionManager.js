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
exports.SuggestionManager = void 0;
const vscode = __importStar(require("vscode"));
class SuggestionManager {
    constructor(context) {
        this.context = context;
        this.suggestions = [];
        this.currentIndex = 0;
        this.decoration = vscode.window.createTextEditorDecorationType({
            backgroundColor: 'rgba(100, 100, 100, 0.2)',
            fontStyle: 'italic',
            color: '#888888'
        });
        this.statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
        this.statusBarItem.command = 'novel-predictor.nextSuggestion';
        this.statusBarItem.show();
        this.currentEditor = vscode.window.activeTextEditor;
        context.subscriptions.push(vscode.window.onDidChangeActiveTextEditor(editor => {
            this.currentEditor = editor;
            this.hidePreview();
        }));
    }
    setSuggestions(suggestions) {
        this.suggestions = suggestions;
        this.currentIndex = 0;
        this.showCurrentSuggestion();
        this.updateStatusBar();
    }
    getCurrentSuggestion() {
        if (this.suggestions.length === 0)
            return undefined;
        return this.suggestions[this.currentIndex]?.text;
    }
    nextSuggestion() {
        if (this.suggestions.length === 0)
            return;
        this.currentIndex = (this.currentIndex + 1) % this.suggestions.length;
        this.showCurrentSuggestion();
        this.updateStatusBar();
        const current = this.suggestions[this.currentIndex];
        vscode.window.showInformationMessage(`版本 ${this.currentIndex + 1}/${this.suggestions.length}：${current.style}`, { modal: false });
    }
    previousSuggestion() {
        if (this.suggestions.length === 0)
            return;
        this.currentIndex = (this.currentIndex - 1 + this.suggestions.length) % this.suggestions.length;
        this.showCurrentSuggestion();
        this.updateStatusBar();
        const current = this.suggestions[this.currentIndex];
        vscode.window.showInformationMessage(`版本 ${this.currentIndex + 1}/${this.suggestions.length}：${current.style}`, { modal: false });
    }
    acceptCurrentSuggestion() {
        if (!this.currentEditor || this.suggestions.length === 0)
            return;
        const suggestion = this.suggestions[this.currentIndex];
        if (!suggestion)
            return;
        this.currentEditor.edit(editBuilder => {
            editBuilder.insert(this.currentEditor.selection.active, suggestion.text);
        });
        this.hidePreview();
        this.clearSuggestions();
        vscode.window.showInformationMessage('已插入预测内容');
    }
    regenerate() {
        if (!this.currentEditor)
            return;
        this.clearSuggestions();
        vscode.commands.executeCommand('editor.action.triggerSuggest');
    }
    clearSuggestions() {
        this.suggestions = [];
        this.currentIndex = 0;
        this.hidePreview();
        this.statusBarItem.hide();
    }
    showCurrentSuggestion() {
        if (!this.currentEditor || this.suggestions.length === 0)
            return;
        const suggestion = this.suggestions[this.currentIndex];
        const position = this.currentEditor.selection.active;
        const decoration = {
            range: new vscode.Range(position, position),
            renderOptions: {
                after: {
                    contentText: suggestion.text,
                    color: '#888888',
                    fontStyle: 'italic'
                }
            }
        };
        this.currentEditor.setDecorations(this.decoration, [decoration]);
    }
    hidePreview() {
        this.currentEditor?.setDecorations(this.decoration, []);
    }
    updateStatusBar() {
        if (this.suggestions.length === 0) {
            this.statusBarItem.hide();
            return;
        }
        const current = this.suggestions[this.currentIndex];
        this.statusBarItem.text = `$(comment) ${current.style} | ${this.currentIndex + 1}/${this.suggestions.length}`;
        this.statusBarItem.show();
    }
    dispose() {
        this.decoration.dispose();
        this.statusBarItem.dispose();
    }
}
exports.SuggestionManager = SuggestionManager;
//# sourceMappingURL=suggestionManager.js.map
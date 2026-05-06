import * as vscode from 'vscode';
import { PredictionResult } from './aiService';

export class SuggestionManager {
    private suggestions: PredictionResult[] = [];
    private currentIndex: number = 0;
    private currentEditor: vscode.TextEditor | undefined;
    private decoration: vscode.TextEditorDecorationType;
    private statusBarItem: vscode.StatusBarItem;

    constructor(private context: vscode.ExtensionContext) {
        this.decoration = vscode.window.createTextEditorDecorationType({
            backgroundColor: 'rgba(100, 100, 100, 0.2)',
            fontStyle: 'italic',
            color: '#888888'
        });

        this.statusBarItem = vscode.window.createStatusBarItem(
            vscode.StatusBarAlignment.Right,
            100
        );
        this.statusBarItem.command = 'novel-predictor.nextSuggestion';
        this.statusBarItem.show();

        this.currentEditor = vscode.window.activeTextEditor;

        context.subscriptions.push(
            vscode.window.onDidChangeActiveTextEditor(editor => {
                this.currentEditor = editor;
                this.hidePreview();
            })
        );
    }

    setSuggestions(suggestions: PredictionResult[]) {
        this.suggestions = suggestions;
        this.currentIndex = 0;
        this.showCurrentSuggestion();
        this.updateStatusBar();
    }

    getCurrentSuggestion(): string | undefined {
        if (this.suggestions.length === 0) return undefined;
        return this.suggestions[this.currentIndex]?.text;
    }

    nextSuggestion() {
        if (this.suggestions.length === 0) return;
        this.currentIndex = (this.currentIndex + 1) % this.suggestions.length;
        this.showCurrentSuggestion();
        this.updateStatusBar();

        const current = this.suggestions[this.currentIndex];
        vscode.window.showInformationMessage(
            `版本 ${this.currentIndex + 1}/${this.suggestions.length}：${current.style}`,
            { modal: false }
        );
    }

    previousSuggestion() {
        if (this.suggestions.length === 0) return;
        this.currentIndex = (this.currentIndex - 1 + this.suggestions.length) % this.suggestions.length;
        this.showCurrentSuggestion();
        this.updateStatusBar();

        const current = this.suggestions[this.currentIndex];
        vscode.window.showInformationMessage(
            `版本 ${this.currentIndex + 1}/${this.suggestions.length}：${current.style}`,
            { modal: false }
        );
    }

    acceptCurrentSuggestion() {
        if (!this.currentEditor || this.suggestions.length === 0) return;

        const suggestion = this.suggestions[this.currentIndex];
        if (!suggestion) return;

        this.currentEditor.edit(editBuilder => {
            editBuilder.insert(this.currentEditor!.selection.active, suggestion.text);
        });

        this.hidePreview();
        this.clearSuggestions();
        vscode.window.showInformationMessage('已插入预测内容');
    }

    regenerate() {
        if (!this.currentEditor) return;
        this.clearSuggestions();
        vscode.commands.executeCommand('editor.action.triggerSuggest');
    }

    clearSuggestions() {
        this.suggestions = [];
        this.currentIndex = 0;
        this.hidePreview();
        this.statusBarItem.hide();
    }

    private showCurrentSuggestion() {
        if (!this.currentEditor || this.suggestions.length === 0) return;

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

    private hidePreview() {
        this.currentEditor?.setDecorations(this.decoration, []);
    }

    private updateStatusBar() {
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

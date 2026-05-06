import * as vscode from 'vscode';
import { NovelCompletionProvider } from './completionProvider';
import { SuggestionManager } from './suggestionManager';
import { StatusBarManager } from './statusBar';

let suggestionManager: SuggestionManager;
let statusBar: StatusBarManager;

export function activate(context: vscode.ExtensionContext) {
    console.log('小说智能预测助手已激活');

    statusBar = new StatusBarManager();
    statusBar.updateStatus('ready');

    suggestionManager = new SuggestionManager(context);

    const completionProvider = new NovelCompletionProvider(suggestionManager, statusBar);
    const providerDisposable = vscode.languages.registerInlineCompletionItemProvider(
        [
            { pattern: '**/*.md', scheme: 'file' },
            { pattern: '**/*.txt', scheme: 'file' }
        ],
        completionProvider
    );

    const commands = [
        vscode.commands.registerCommand('novel-predictor.nextSuggestion', () => {
            suggestionManager.nextSuggestion();
        }),
        vscode.commands.registerCommand('novel-predictor.previousSuggestion', () => {
            suggestionManager.previousSuggestion();
        }),
        vscode.commands.registerCommand('novel-predictor.acceptSuggestion', () => {
            suggestionManager.acceptCurrentSuggestion();
        }),
        vscode.commands.registerCommand('novel-predictor.regenerate', () => {
            suggestionManager.regenerate();
        })
    ];

    context.subscriptions.push(
        providerDisposable,
        ...commands,
        statusBar
    );

    vscode.window.onDidChangeActiveTextEditor(() => {
        suggestionManager.clearSuggestions();
    });
}

export function deactivate() {
    console.log('小说智能预测助手已停用');
    suggestionManager?.dispose();
}

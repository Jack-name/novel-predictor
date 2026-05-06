import * as vscode from 'vscode';
import { ContextCollector } from './contextCollector';
import { AIService } from './aiService';
import { SuggestionManager } from './suggestionManager';
import { StatusBarManager } from './statusBar';
import { getConfig } from './config';

export class NovelCompletionProvider implements vscode.InlineCompletionItemProvider {
    private contextCollector: ContextCollector;
    private aiService: AIService;
    private debounceTimer: NodeJS.Timeout | undefined;
    private lastPosition: vscode.Position | undefined;
    private isGenerating: boolean = false;

    constructor(
        private suggestionManager: SuggestionManager,
        private statusBar: StatusBarManager
    ) {
        this.contextCollector = new ContextCollector();
        this.aiService = new AIService();
    }

    async provideInlineCompletionItems(
        document: vscode.TextDocument,
        position: vscode.Position,
        context: vscode.InlineCompletionContext,
        token: vscode.CancellationToken
    ): Promise<vscode.InlineCompletionItem[] | undefined> {

        if (this.isGenerating) {
            return undefined;
        }

        const debounceDelay = getConfig<number>('debounceDelay', 800);

        return new Promise((resolve) => {
            if (this.debounceTimer) {
                clearTimeout(this.debounceTimer);
            }

            this.debounceTimer = setTimeout(async () => {
                if (this.lastPosition && this.lastPosition.isEqual(position)) {
                    const currentSuggestion = this.suggestionManager.getCurrentSuggestion();
                    if (currentSuggestion) {
                        resolve([this.createInlineItem(currentSuggestion, position)]);
                        return;
                    }
                }

                this.lastPosition = position;
                await this.generateSuggestions(document, position, token);

                const currentSuggestion = this.suggestionManager.getCurrentSuggestion();
                if (currentSuggestion && !token.isCancellationRequested) {
                    resolve([this.createInlineItem(currentSuggestion, position)]);
                } else {
                    resolve(undefined);
                }

                this.debounceTimer = undefined;
            }, debounceDelay);
        });
    }

    private async generateSuggestions(
        document: vscode.TextDocument,
        position: vscode.Position,
        token: vscode.CancellationToken
    ) {
        this.isGenerating = true;
        this.statusBar.updateStatus('generating');

        try {
            const context = await this.contextCollector.collect(document, position);

            if (token.isCancellationRequested) return;

            const suggestionsCount = getConfig<number>('suggestions.count', 3);
            const suggestions = await this.aiService.generateMultiplePredictions(
                context,
                suggestionsCount,
                token
            );

            if (!token.isCancellationRequested && suggestions.length > 0) {
                this.suggestionManager.setSuggestions(suggestions);
                this.statusBar.updateStatus('ready');
            }
        } catch (error) {
            console.error('生成预测失败:', error);
            this.statusBar.updateStatus('error');
            vscode.window.showErrorMessage(`预测生成失败: ${error}`);
        } finally {
            this.isGenerating = false;
        }
    }

    private createInlineItem(
        text: string,
        position: vscode.Position
    ): vscode.InlineCompletionItem {
        const item = new vscode.InlineCompletionItem(
            text,
            new vscode.Range(position, position)
        );

        item.command = {
            command: 'novel-predictor.nextSuggestion',
            title: 'Next Suggestion'
        };

        return item;
    }
}

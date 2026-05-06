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
exports.NovelCompletionProvider = void 0;
const vscode = __importStar(require("vscode"));
const contextCollector_1 = require("./contextCollector");
const aiService_1 = require("./aiService");
const config_1 = require("./config");
class NovelCompletionProvider {
    constructor(suggestionManager, statusBar) {
        this.suggestionManager = suggestionManager;
        this.statusBar = statusBar;
        this.isGenerating = false;
        this.contextCollector = new contextCollector_1.ContextCollector();
        this.aiService = new aiService_1.AIService();
    }
    async provideInlineCompletionItems(document, position, context, token) {
        if (this.isGenerating) {
            return undefined;
        }
        const debounceDelay = (0, config_1.getConfig)('debounceDelay', 800);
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
                }
                else {
                    resolve(undefined);
                }
                this.debounceTimer = undefined;
            }, debounceDelay);
        });
    }
    async generateSuggestions(document, position, token) {
        this.isGenerating = true;
        this.statusBar.updateStatus('generating');
        try {
            const context = await this.contextCollector.collect(document, position);
            if (token.isCancellationRequested)
                return;
            const suggestionsCount = (0, config_1.getConfig)('suggestions.count', 3);
            const suggestions = await this.aiService.generateMultiplePredictions(context, suggestionsCount, token);
            if (!token.isCancellationRequested && suggestions.length > 0) {
                this.suggestionManager.setSuggestions(suggestions);
                this.statusBar.updateStatus('ready');
            }
        }
        catch (error) {
            console.error('生成预测失败:', error);
            this.statusBar.updateStatus('error');
            vscode.window.showErrorMessage(`预测生成失败: ${error}`);
        }
        finally {
            this.isGenerating = false;
        }
    }
    createInlineItem(text, position) {
        const item = new vscode.InlineCompletionItem(text, new vscode.Range(position, position));
        item.command = {
            command: 'novel-predictor.nextSuggestion',
            title: 'Next Suggestion'
        };
        return item;
    }
}
exports.NovelCompletionProvider = NovelCompletionProvider;
//# sourceMappingURL=completionProvider.js.map
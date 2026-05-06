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
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const completionProvider_1 = require("./completionProvider");
const suggestionManager_1 = require("./suggestionManager");
const statusBar_1 = require("./statusBar");
let suggestionManager;
let statusBar;
function activate(context) {
    console.log('小说智能预测助手已激活');
    statusBar = new statusBar_1.StatusBarManager();
    statusBar.updateStatus('ready');
    suggestionManager = new suggestionManager_1.SuggestionManager(context);
    const completionProvider = new completionProvider_1.NovelCompletionProvider(suggestionManager, statusBar);
    const providerDisposable = vscode.languages.registerInlineCompletionItemProvider([
        { pattern: '**/*.md', scheme: 'file' },
        { pattern: '**/*.txt', scheme: 'file' }
    ], completionProvider);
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
    context.subscriptions.push(providerDisposable, ...commands, statusBar);
    vscode.window.onDidChangeActiveTextEditor(() => {
        suggestionManager.clearSuggestions();
    });
}
function deactivate() {
    console.log('小说智能预测助手已停用');
    suggestionManager?.dispose();
}
//# sourceMappingURL=extension.js.map
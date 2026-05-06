import * as vscode from 'vscode';

export class StatusBarManager implements vscode.Disposable {
    private statusBarItem: vscode.StatusBarItem;

    constructor() {
        this.statusBarItem = vscode.window.createStatusBarItem(
            vscode.StatusBarAlignment.Left,
            10
        );
        this.statusBarItem.show();
    }

    updateStatus(status: 'ready' | 'generating' | 'error') {
        switch (status) {
            case 'ready':
                this.statusBarItem.text = '$(sync~spin) 小说预测';
                this.statusBarItem.tooltip = '小说智能预测助手已就绪';
                break;
            case 'generating':
                this.statusBarItem.text = '$(sync~spin) 生成预测中...';
                this.statusBarItem.tooltip = 'AI 正在生成预测内容';
                break;
            case 'error':
                this.statusBarItem.text = '$(error) 预测失败';
                this.statusBarItem.tooltip = '请检查 API 配置';
                break;
        }
    }

    dispose() {
        this.statusBarItem.dispose();
    }
}

import * as vscode from 'vscode';

export function getConfig<T>(key: string, defaultValue: T): T {
    const config = vscode.workspace.getConfiguration('novelPredictor');
    return config.get<T>(key, defaultValue);
}

export async function updateConfig(key: string, value: any) {
    const config = vscode.workspace.getConfiguration('novelPredictor');
    await config.update(key, value, vscode.ConfigurationTarget.Global);
}

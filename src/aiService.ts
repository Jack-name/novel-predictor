import * as vscode from 'vscode';
import axios from 'axios';
import { WritingContext } from './contextCollector';
import { getConfig } from './config';

export interface PredictionResult {
    text: string;
    confidence: number;
    style: string;
}

export class AIService {
    private readonly PROMPT_TEMPLATES = {
        system: `你是一位专业的网络小说作家，擅长根据前文和设定续写故事。
要求：
1. 保持人物性格一致性
2. 延续当前的写作风格
3. 情节发展合理自然
4. 语言流畅，符合中文网文风格`,

        version1: `【生成要求】
- 最合理的剧情发展
- 保持当前叙事节奏
- 字数控制在 {length} 字左右`,

        version2: `【生成要求】
- 加入一个出人意料的转折
- 保持逻辑合理性
- 字数控制在 {length} 字左右`,

        version3: `【生成要求】
- 着重描写人物心理活动
- 增加细节和氛围渲染
- 字数控制在 {length} 字左右`
    };

    async generateMultiplePredictions(
        context: WritingContext,
        count: number,
        token: vscode.CancellationToken
    ): Promise<PredictionResult[]> {
        const predictions: PredictionResult[] = [];
        const predictLength = getConfig<number>('predict.length', 150);

        const basePrompt = this.buildBasePrompt(context, predictLength);

        const promises = [];
        for (let i = 1; i <= count; i++) {
            const versionKey = `version${i}` as keyof typeof this.PROMPT_TEMPLATES;
            const versionPrompt = this.PROMPT_TEMPLATES[versionKey] || this.PROMPT_TEMPLATES.version1;
            const fullPrompt = basePrompt + versionPrompt.replace('{length}', predictLength.toString());

            promises.push(
                this.callAI(fullPrompt, token, i)
                    .then(text => ({
                        text,
                        confidence: 0.8 - (i - 1) * 0.1,
                        style: this.getStyleName(i)
                    }))
                    .catch(error => {
                        console.error(`版本 ${i} 生成失败:`, error);
                        return null;
                    })
            );
        }

        const results = await Promise.all(promises);
        for (const result of results) {
            if (result) {
                predictions.push(result);
            }
        }

        return predictions;
    }

    private buildBasePrompt(context: WritingContext, predictLength: number): string {
        return `
【前文内容】
${context.previousText}

【大纲要求】
${context.outline || '无特定大纲要求'}

【世界观】
${context.worldSetting || '现代都市世界观'}

【人物设定】
${context.characters || '无特定人物设定'}

【写作风格】
${context.style}

【关键词提示】
${context.keywords.join('、') || '无特定关键词'}

【要求】
请根据以上信息，续写接下来的内容。
`;
    }

    private async callAI(
        prompt: string,
        token: vscode.CancellationToken,
        version: number
    ): Promise<string> {
        const provider = getConfig<string>('ai.provider', 'deepseek');
        const apiKey = getConfig<string>('ai.apiKey', '');
        const model = getConfig<string>('ai.model', 'deepseek-chat');
        const baseUrl = getConfig<string>('ai.baseUrl', 'https://api.deepseek.com');

        if (!apiKey) {
            throw new Error('请先在设置中配置 API Key');
        }

        const messages = [
            { role: 'system', content: this.PROMPT_TEMPLATES.system },
            { role: 'user', content: prompt }
        ];

        const response = await axios.post(
            `${baseUrl}/v1/chat/completions`,
            {
                model: model,
                messages: messages,
                temperature: 0.7 + (version - 1) * 0.1,
                max_tokens: 300
            },
            {
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 15000
            }
        );

        if (token.isCancellationRequested) {
            throw new Error('Cancelled');
        }

        let result = response.data.choices[0].message.content;
        result = result.replace(/^["']|["']$/g, '').split('\n')[0];

        if (!/[。！？"']$/.test(result)) {
            result += '。';
        }

        return result;
    }

    private getStyleName(version: number): string {
        const styles = ['合理发展', '意外转折', '心理描写'];
        return styles[version - 1] || '默认风格';
    }
}

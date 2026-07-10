import { Inject, Injectable } from '@nestjs/common';
import type { Runnable } from '@langchain/core/runnables';
import { PromptTemplate } from '@langchain/core/prompts';
import { ChatOpenAI } from '@langchain/openai';
import { StringOutputParser } from '@langchain/core/output_parsers';

@Injectable()
export class AiService {
  private readonly chain: Runnable<{ query: string }, string>;

  constructor(@Inject('CHAT_MODEL') model: ChatOpenAI) {
    const propmt = PromptTemplate.fromTemplate('请回答以下问题 \n\n{query}');
    // const model = new ChatOpenAI({
    //   modelName: this.config.get<string>('MODEL_NAME'),
    //   temperature: 0,
    //   apiKey: this.config.get<string>('OPENAI_API_KEY'),
    //   configuration: {
    //     baseURL: this.config.get<string>('OPENAI_BASE_URL'),
    //   },
    // });

    this.chain = propmt.pipe(model).pipe(new StringOutputParser());
  }

  async runChain(query: string): Promise<string> {
    return this.chain.invoke({ query });
  }

  async *streamChain(query: string): AsyncGenerator {
    const stream = await this.chain.stream({ query });
    for await (const chunk of stream) {
      console.log(chunk);
      yield chunk;
    }
  }
}

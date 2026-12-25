import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AI_PROVIDER, AiProvider } from './ai-provider.js';
import { MockAiProvider } from './mock-ai.provider.js';

@Module({
  providers: [
    {
      // Pour ajouter un fournisseur : une classe de plus et un cas de plus ici
      provide: AI_PROVIDER,
      inject: [ConfigService],
      useFactory: (config: ConfigService): AiProvider => {
        const name = config.getOrThrow<string>('AI_PROVIDER');
        if (name === 'mock') return new MockAiProvider();
        throw new Error(`Fournisseur IA inconnu : ${name}`);
      },
    },
  ],
})
export class AiModule {}

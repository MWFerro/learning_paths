import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LearningController } from './controllers/learning.controller';
import { LearningService } from './services/learning.service';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5455,
      username: 'postgres',
      password: 'password',
      database: 'learning_path_db',
      autoLoadEntities: true,
      synchronize: true, // Note: Use false in production
    }),
  ],
  controllers: [LearningController],
  providers: [LearningService],
})
export class AppModule {}

import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { altairExpress } from 'altair-express-middleware';
import express, { NextFunction, Request, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: true,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
    }),
  );

  // Mount Altair GraphQL Client for interactive API exploration
  app.use(
    '/altair',
    altairExpress({
      endpointURL: '/graphql',
    }),
  );

  // In production, serve built frontend static assets if present
  const frontendDistCandidates = [
    path.resolve(process.cwd(), 'frontend/dist'),
    path.resolve(process.cwd(), '../frontend/dist'),
  ];
  const frontendDist = frontendDistCandidates.find((dir) =>
    fs.existsSync(path.join(dir, 'index.html')),
  );

  if (frontendDist) {
    const httpAdapter = app.getHttpAdapter().getInstance();
    httpAdapter.use(express.static(frontendDist));
    httpAdapter.use((req: Request, res: Response, next: NextFunction) => {
      if (
        req.method === 'GET' &&
        !req.path.startsWith('/graphql') &&
        !req.path.startsWith('/altair')
      ) {
        return res.sendFile(path.join(frontendDist, 'index.html'));
      }
      return next();
    });
  }

  const port = process.env.PORT ? Number(process.env.PORT) : 4000;
  await app.listen(port, '0.0.0.0');
  console.log(`PulseOps running at http://localhost:${port}`);
  console.log(`GraphQL API: http://localhost:${port}/graphql`);
  console.log(`Altair Client: http://localhost:${port}/altair`);
}

bootstrap();

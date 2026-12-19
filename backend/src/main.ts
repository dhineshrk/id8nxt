import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { altairExpress } from 'altair-express-middleware';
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

  const port = process.env.PORT ? Number(process.env.PORT) : 4000;
  await app.listen(port);
  console.log(`PulseOps GraphQL API running at http://localhost:${port}/graphql`);
  console.log(`Altair GraphQL Client available at http://localhost:${port}/altair`);
}

bootstrap();
